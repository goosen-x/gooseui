import { spawnSync } from "node:child_process"
import { randomUUID } from "node:crypto"
import { existsSync } from "node:fs"
import {
  mkdir,
  readdir,
  rename,
  rmdir,
  unlink,
  writeFile,
} from "node:fs/promises"
import { createRequire } from "node:module"
import { dirname, join, resolve } from "node:path"
import {
  coreBundle,
  coreName,
  cssImport,
  digest,
  projectDefaults,
  registryConfig,
} from "../builder/export/site-core"
import { CliError, fail } from "./output"
import { checkPath, parseJson, readText } from "./project-file"
import {
  breaking,
  compare,
  exact,
  installed,
  legacyName,
  legacyPath,
  locked,
  lockfiles,
} from "./versions"

export type SiteOptions = {
  "dry-run"?: boolean
  "if-revision"?: string
  to?: string
  breaking?: boolean
  install?: boolean
  json?: boolean
}

type Manifest = {
  scripts?: Record<string, string>
  dependencies?: Record<string, string>
  devDependencies?: Record<string, string>
  gooseui?: { core?: string; integrity?: string; schema?: number }
}

type FileChange = { path: string; before: string | null; after: string | null }

async function read(dir: string, name: string) {
  const file = join(dir, name)
  await checkPath(file)
  return existsSync(file) ? readText(file) : null
}

// Stage replacements next to their targets. Compare all inputs again under
// the lock and roll back completed writes if a later rename fails.
async function commit(
  dir: string,
  changes: FileChange[],
  locks: Record<string, string>,
  apply?: () => void,
) {
  const lock = join(dir, ".gooseui-init.lock")
  await writeFile(lock, "", { flag: "wx" })
  const applied: FileChange[] = []
  try {
    if (JSON.stringify(locks) !== JSON.stringify(await lockfiles(dir)))
      fail(3, "project_changed", "lockfile")
    for (const change of changes) {
      const { path, before, after } = change
      if ((await read(dir, path)) !== before) fail(3, "project_changed", path)
      const dest = join(dir, path)
      await mkdir(dirname(dest), { recursive: true })
      if (after === null) await unlink(dest)
      else if (before === null) {
        await writeFile(dest, after, { flag: "wx" })
      } else {
        const tmp = dest + "." + randomUUID() + ".tmp"
        await writeFile(tmp, after, { flag: "wx" })
        try {
          await rename(tmp, dest)
        } catch (error) {
          await unlink(tmp)
          throw error
        }
      }
      applied.push(change)
    }
    if (apply) {
      try {
        apply()
      } catch (error) {
        for (const name of ["pnpm-lock.yaml", "package-lock.json"]) {
          const current = await read(dir, name)
          if (locks[name] !== undefined && current !== locks[name])
            await writeFile(join(dir, name), locks[name])
          if (locks[name] === undefined && current !== null)
            await unlink(join(dir, name))
        }
        throw error
      }
    }
  } catch (error) {
    for (const { path, before, after } of applied.reverse()) {
      if ((await read(dir, path)) !== after) continue
      if (before === null) await unlink(join(dir, path))
      else await writeFile(join(dir, path), before)
    }
    throw error
  } finally {
    await unlink(lock)
  }
}

function runTool(dir: string, tool: string, args: string[], json?: boolean) {
  const result = spawnSync(tool, args, {
    cwd: dir,
    stdio: json ? ["ignore", "pipe", "pipe"] : "inherit",
    encoding: "utf8",
    maxBuffer: 8 * 1024 * 1024,
  })
  if (result.error) throw result.error
  if (result.status !== 0) fail(1, "command_failed", args.join(" "))
  return json
    ? [result.stdout, result.stderr].filter(Boolean).join("\n")
    : undefined
}

export function install(dir: string, json?: boolean, manager = "pnpm") {
  runTool(dir, manager, ["install", "--ignore-scripts"], json)
}

export async function addComponent(
  dir: string,
  name: string,
  options: SiteOptions,
) {
  if (!/^[a-z0-9][a-z0-9-]*$/.test(name)) fail(2, "invalid_component", "name")
  const config = await read(dir, "components.json")
  if (
    !config ||
    !(parseJson(config) as { registries?: Record<string, string> })
      .registries?.["@gooseui"]
  )
    fail(1, "missing_registry", "components.json")
  const tool = createRequire(import.meta.url).resolve("shadcn")
  const dry = !!options["dry-run"]
  const output = runTool(
    dir,
    process.execPath,
    [tool, "add", "@gooseui/" + name, ...(dry ? ["--dry-run"] : ["--yes"])],
    options.json,
  )
  return {
    changed: !dry,
    data: { directory: dir, component: name, dryRun: dry, output },
  }
}

// Only remove the eight files owned by the legacy package, after checking
// the complete original byte sequence. Local changes require manual review.
async function migrate(dir: string, pkg: Manifest, changes: FileChange[]) {
  const names = [
    "package.json",
    "LICENSE",
    "README.md",
    "base.css",
    "playwright.cjs",
    "playwright.d.cts",
    "playwright.config.cjs",
    "defaults.pw.cjs",
  ]
  const contents: string[] = []
  for (const name of names) {
    const path = legacyPath + "/" + name
    const before = await read(dir, path)
    if (before === null) fail(1, "modified_core_files", path)
    contents.push(before)
    changes.push({ path, before, after: null })
  }
  if (
    (await readdir(join(dir, legacyPath))).length !== names.length ||
    !pkg.gooseui?.integrity ||
    digest(contents) !== pkg.gooseui.integrity
  )
    fail(1, "modified_core_files", legacyPath)
  for (const path of [
    "Dockerfile",
    "e2e/pages.spec.ts",
    "scripts/core-tests.mjs",
  ]) {
    const before = await read(dir, path)
    if (!before) continue
    const after =
      path === "Dockerfile"
        ? before.replace(
            /^COPY vendor\/gooseui-core \.\/vendor\/gooseui-core\r?\n/gm,
            "",
          )
        : before
            .replaceAll(
              "@gooseui/core/playwright",
              "@goose-labs/core/playwright",
            )
            .replaceAll("vendor/gooseui-core", "node_modules/@goose-labs/core")
    if (after !== before) changes.push({ path, before, after })
  }
}

export async function site(
  command: string,
  directory: string,
  options: SiteOptions,
) {
  const dir = resolve(directory)
  const raw = await read(dir, "package.json")
  if (!raw) fail(1, "missing_package", "package.json")
  const pkg = parseJson(raw) as Manifest
  if (!pkg?.dependencies?.next && !pkg?.devDependencies?.next)
    fail(1, "expected_next_project", "package.json")
  const locks = await lockfiles(dir)
  const manager =
    locks["package-lock.json"] !== undefined &&
    locks["pnpm-lock.yaml"] === undefined
      ? "npm"
      : "pnpm"
  const legacy = pkg.dependencies?.[legacyName]
  const dep = pkg.dependencies?.[coreName]
  const previous = dep ?? pkg.gooseui?.core
  const inspect = command === "doctor" || command === "check"
  if (pkg.gooseui?.schema !== undefined && pkg.gooseui.schema !== 1)
    fail(1, "unsupported_schema", "package.json")
  if (
    pkg.devDependencies?.[coreName] ||
    pkg.devDependencies?.[legacyName] ||
    (legacy && (dep || legacy !== "file:" + legacyPath))
  )
    fail(1, "existing_core_dependency", "package.json")
  if (legacy && command !== "update") fail(1, "run_update", legacyPath)
  if (!previous && command !== "init") fail(1, "run_init_first", "package.json")
  const version =
    options.to ?? (dep && command !== "update" ? dep : coreBundle().version)
  if (!exact.test(version) || (previous && !exact.test(previous)))
    fail(1, "expected_exact_version", "package.json")
  if (previous && compare(previous, version) > 0)
    fail(1, "newer_core_installed", "package.json")
  if (previous && breaking(previous, version) && !options.breaking)
    fail(1, "breaking_update_requires_flag", "--breaking")
  const defaults = projectDefaults({ version })
  if (manager === "npm")
    defaults.scripts["check:ui"] = defaults.scripts["check:ui"].replace(
      "pnpm build",
      "npm run build",
    )
  const config = await read(dir, "components.json")
  const configured =
    config &&
    (parseJson(config) as { tailwind?: { css?: string } }).tailwind?.css
  let css = "src/app/globals.css"
  for (const candidate of [
    "app/globals.css",
    "src/app/globals.css",
    "src/styles/globals.css",
    configured,
  ]) {
    if (
      typeof candidate !== "string" ||
      !/^(?:[a-zA-Z0-9_-]+\/)*[a-zA-Z0-9_-]+\.css$/.test(candidate)
    )
      continue
    if ((await read(dir, candidate)) !== null) {
      css = candidate
      break
    }
  }
  const style = await read(dir, css)
  if (style === null) fail(1, "missing_global_css", css)
  const changes: FileChange[] = []
  if (legacy) {
    await migrate(dir, pkg, changes)
    const before = locks["package-lock.json"]
    if (before) {
      const lock = JSON.parse(before)
      if (lock.packages?.[legacyPath]?.name === legacyName) {
        delete lock.packages[legacyPath]
        const indent = before.match(/\n([ \t]+)"/)?.[1] ?? "  "
        changes.push({
          path: "package-lock.json",
          before,
          after: JSON.stringify(lock, null, indent) + "\n",
        })
      }
    }
  } else if ((await read(dir, legacyPath + "/base.css")) !== null)
    fail(1, "file_exists", legacyPath)
  if (config === null) {
    changes.push({
      path: "components.json",
      before: null,
      after: String(registryConfig(css).content),
    })
  } else {
    const registry = parseJson(config) as {
      registries?: Record<string, unknown>
    }
    const tw = (registry as { tailwind?: { css?: string } }).tailwind
    const fixPath =
      !!tw && tw.css !== css && !existsSync(join(dir, tw.css ?? ""))
    if (tw && fixPath) tw.css = css
    if (!registry.registries?.["@gooseui"] || fixPath) {
      registry.registries = {
        ...registry.registries,
        "@gooseui":
          registry.registries?.["@gooseui"] ??
          JSON.parse(String(registryConfig(css).content)).registries[
            "@gooseui"
          ],
      }
      changes.push({
        path: "components.json",
        before: config,
        after:
          JSON.stringify(
            registry,
            null,
            config.match(/\n([ \t]+)"/)?.[1] ?? "  ",
          ) + "\n",
      })
    }
  }
  let after = style.replaceAll(
    "@gooseui/core/base.css",
    "@goose-labs/core/base.css",
  )
  if (!/^\s*@import\s+["']@goose-labs\/core\/base\.css["']\s*;/m.test(after)) {
    const tailwind = /^\s*@import\s+["']tailwindcss["'][^;]*;/m.exec(after)
    const insert = tailwind
      ? tailwind.index + tailwind[0].length
      : (after.match(/^@charset\s+[^;]+;/i)?.[0].length ?? 0)
    after =
      after.slice(0, insert) +
      (insert ? "\n" : "") +
      cssImport +
      (insert ? "" : "\n") +
      after.slice(insert)
  }
  if (after !== style) changes.push({ path: css, before: style, after })
  const dependencies: Record<string, string> = {
    ...pkg.dependencies,
    ...defaults.dependencies,
  }
  const gooseui = { ...pkg.gooseui, ...defaults.gooseui }
  if (legacy) {
    delete dependencies[legacyName]
    delete gooseui.core
    delete gooseui.integrity
  }
  const script = pkg.scripts?.["check:ui"] || defaults.scripts["check:ui"]
  const next = {
    ...pkg,
    scripts: {
      ...pkg.scripts,
      "check:ui": script.replaceAll(
        "vendor/gooseui-core/playwright.config.cjs",
        "node_modules/@goose-labs/core/playwright.config.cjs",
      ),
    },
    dependencies,
    devDependencies: {
      ...pkg.devDependencies,
      ...(pkg.dependencies?.["@playwright/test"] ||
      pkg.devDependencies?.["@playwright/test"]
        ? {}
        : defaults.devDependencies),
    },
    gooseui,
  }
  if (JSON.stringify(pkg) !== JSON.stringify(next)) {
    const indent = raw.match(/\n([ \t]+)"/)?.[1] ?? "  "
    changes.push({
      path: "package.json",
      before: raw,
      after: JSON.stringify(next, null, indent) + "\n",
    })
  }
  const revision = digest([
    raw,
    style,
    config ?? "",
    JSON.stringify(locks),
    JSON.stringify(changes),
  ])
  const data = {
    directory: dir,
    version,
    previous,
    manager,
    migration: !!legacy,
    revision,
    files: changes.map((c) => c.path),
  }
  if (inspect) {
    const issues = changes.map((c) => ({ code: "needs_update", path: c.path }))
    if ((await installed(dir)) !== version)
      issues.push({ code: "install_dependencies", path: coreName })
    if (!Object.keys(locks).length)
      issues.push({ code: "missing_lockfile", path: "package.json" })
    for (const [name, text] of Object.entries(locks))
      if (locked(name, text) !== version)
        issues.push({ code: "lock_mismatch", path: name })
    for (const file of [
      "base.css",
      "playwright.cjs",
      "playwright.config.cjs",
      "defaults.pw.cjs",
    ])
      if (!existsSync(join(dir, "node_modules", coreName, file)))
        issues.push({ code: "missing_core_file", path: file })
    if (!existsSync(join(dir, "node_modules/@playwright/test/package.json")))
      issues.push({ code: "missing_playwright", path: "@playwright/test" })
    if (issues.length) throw new CliError(1, issues, data)
    if (command === "check")
      runTool(dir, manager, ["run", "check:ui"], options.json)
    return { data }
  }
  if (options["if-revision"] && options["if-revision"] !== revision)
    fail(3, "project_changed", "revision")
  const dryRun = !!options["dry-run"]
  if (!dryRun && (changes.length || options.install)) {
    await commit(
      dir,
      changes,
      locks,
      options.install
        ? () => {
            if (manager === "pnpm" && locks["package-lock.json"] !== undefined)
              runTool(
                dir,
                "npm",
                [
                  "install",
                  "--package-lock-only",
                  "--ignore-scripts",
                  "--no-audit",
                  "--no-fund",
                ],
                options.json,
              )
            install(dir, options.json, manager)
          }
        : undefined,
    )
    if (legacy) {
      await rmdir(join(dir, legacyPath)).catch(() => {})
      await rmdir(join(dir, "vendor")).catch(() => {})
    }
  }
  return {
    changed: !dryRun && !!changes.length,
    data: { ...data, dryRun, install: !!options.install && !dryRun },
  }
}
