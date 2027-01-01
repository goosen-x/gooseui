import { spawnSync } from "node:child_process"
import { randomUUID } from "node:crypto"
import { existsSync } from "node:fs"
import { mkdir, readFile, rename, unlink, writeFile } from "node:fs/promises"
import { createRequire } from "node:module"
import { dirname, join, resolve } from "node:path"
import {
  coreBundle,
  coreName,
  cssImport,
  digest,
  projectDefaults,
  registryConfig,
  source,
  vendor,
} from "../builder/export/site-core"
import { CliError, fail } from "./output"
import { checkPath, parseJson, readText } from "./project-file"

export type SiteOptions = {
  "dry-run"?: boolean
  "if-revision"?: string
  install?: boolean
  json?: boolean
}

type Manifest = {
  scripts?: Record<string, string>
  dependencies?: Record<string, string>
  devDependencies?: Record<string, string>
  gooseui?: { core?: string; integrity?: string }
}

type FileChange = { path: string; before: string | null; after: string }

async function read(dir: string, name: string) {
  const file = join(dir, name)
  await checkPath(file)
  return existsSync(file) ? readText(file) : null
}

// Stage replacements next to their targets. Compare all inputs again under
// the lock and roll back completed writes if a later rename fails.
async function commit(dir: string, changes: FileChange[]) {
  const lock = join(dir, ".gooseui-init.lock")
  await writeFile(lock, "", { flag: "wx" })
  const applied: FileChange[] = []
  try {
    for (const change of changes) {
      const { path, before, after } = change
      if ((await read(dir, path)) !== before) fail(3, "project_changed", path)
      const dest = join(dir, path)
      await mkdir(dirname(dest), { recursive: true })
      if (before === null) {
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
  const bundle = coreBundle()
  const defaults = projectDefaults(bundle)
  const manager =
    existsSync(join(dir, "package-lock.json")) &&
    !existsSync(join(dir, "pnpm-lock.yaml"))
      ? "npm"
      : "pnpm"
  if (manager === "npm")
    defaults.scripts["check:ui"] = defaults.scripts["check:ui"].replace(
      "pnpm build",
      "npm run build",
    )
  const managed = pkg.gooseui?.core
  const dep = pkg.dependencies?.[coreName] ?? pkg.devDependencies?.[coreName]
  if (dep && dep !== source) fail(1, "existing_core_dependency", "package.json")
  if (!managed && command !== "init") fail(1, "run_init_first", "package.json")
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
  const current: string[] = []
  for (const { path, content } of bundle.files) {
    const before = await read(dir, path)
    if (!managed && before !== null) fail(1, "file_exists", path)
    if (before !== null) current.push(before)
    if (before !== content) changes.push({ path, before, after: content })
  }
  if (managed) {
    if (digest(current) !== pkg.gooseui?.integrity)
      fail(1, "modified_core_files", vendor)
    if (managed.localeCompare(bundle.version, "en", { numeric: true }) > 0)
      fail(1, "newer_core_installed", vendor)
    if (managed === bundle.version && changes.length)
      fail(1, "core_version_conflict", vendor)
    if (managed !== bundle.version && command === "init")
      fail(1, "run_update", vendor)
  }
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
  if (!/^\s*@import\s+["']@gooseui\/core\/base\.css["']\s*;/m.test(style)) {
    const tailwind = /^\s*@import\s+["']tailwindcss["'][^;]*;/m.exec(style)
    const insert = tailwind
      ? tailwind.index + tailwind[0].length
      : (style.match(/^@charset\s+[^;]+;/i)?.[0].length ?? 0)
    const after =
      style.slice(0, insert) +
      (insert ? "\n" : "") +
      cssImport +
      (insert ? "" : "\n") +
      style.slice(insert)
    changes.push({ path: css, before: style, after })
  }
  const next = {
    ...pkg,
    scripts: {
      ...pkg.scripts,
      ...(pkg.scripts?.["check:ui"] ? {} : defaults.scripts),
    },
    dependencies: { ...pkg.dependencies, ...defaults.dependencies },
    devDependencies: {
      ...pkg.devDependencies,
      ...(pkg.dependencies?.["@playwright/test"] ||
      pkg.devDependencies?.["@playwright/test"]
        ? {}
        : defaults.devDependencies),
    },
    gooseui: { ...pkg.gooseui, ...defaults.gooseui },
  }
  if (JSON.stringify(pkg) !== JSON.stringify(next)) {
    const indent = raw.match(/\n([ \t]+)"/)?.[1] ?? "  "
    changes.push({
      path: "package.json",
      before: raw,
      after: JSON.stringify(next, null, indent) + "\n",
    })
  }
  const revision = digest([raw, style, config ?? "", JSON.stringify(changes)])
  const data = {
    directory: dir,
    version: bundle.version,
    previous: managed,
    revision,
    files: changes.map((c) => c.path),
  }
  if (command === "doctor" || command === "check") {
    const issues = changes.map((c) => ({ code: "needs_update", path: c.path }))
    for (const file of bundle.files) {
      const path = file.path.replace(vendor, "node_modules/" + coreName)
      const bytes = await readFile(join(dir, path), "utf8").catch(() => null)
      if (bytes !== file.content) {
        issues.push({ code: "install_dependencies", path })
        break
      }
    }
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
  if (!dryRun && changes.length) await commit(dir, changes)
  if (!dryRun && options.install) install(dir, options.json, manager)
  return {
    changed: !dryRun && !!changes.length,
    data: { ...data, dryRun, install: !!options.install && !dryRun },
  }
}
