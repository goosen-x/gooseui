import { existsSync } from "node:fs"
import { readdir, readFile } from "node:fs/promises"
import { basename, join } from "node:path"
import { parse } from "yaml"
import { version as cli } from "../../scripts/cli/version.json"
import { coreBundle, coreName } from "../builder/export/site-core"
import { fail } from "./output"
import { checkPath, parseJson, readText } from "./project-file"

export const legacyName = "@gooseui/core"
export const legacyPath = "vendor/gooseui-core"
export const exact = /^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)$/
export function compare(a: string, b: string) {
  const x = a.split(".").map(Number),
    y = b.split(".").map(Number)
  return x[0] - y[0] || x[1] - y[1] || x[2] - y[2]
}
export function breaking(from: string, to: string) {
  const [a, b] = from.split("."),
    [c, d] = to.split(".")
  return a !== c || (a === "0" && b !== d)
}

export async function installed(dir: string) {
  const path = join(dir, "node_modules", coreName, "package.json")
  if (!existsSync(path)) return null
  const p = JSON.parse(await readFile(path, "utf8"))
  return p.name === coreName && typeof p.version === "string"
    ? (p.version as string)
    : null
}

export function locked(name: string, text: string) {
  if (name === "pnpm-lock.yaml") {
    const p = parse(text)
    const dep = p?.importers?.["."]?.dependencies?.[coreName]
    const version = dep?.version?.split("(")[0]
    return dep?.specifier === version &&
      p?.packages?.[coreName + "@" + version]?.resolution?.integrity
      ? (version as string)
      : null
  }
  const packages = JSON.parse(text).packages
  const entry = packages?.["node_modules/" + coreName]
  return entry?.integrity &&
    packages[""]?.dependencies?.[coreName] === entry.version
    ? (entry.version as string)
    : null
}
export async function lockfiles(dir: string) {
  const locks: Record<string, string> = {}
  for (const name of ["pnpm-lock.yaml", "package-lock.json"]) {
    const path = join(dir, name)
    await checkPath(path)
    if (existsSync(path)) locks[name] = await readText(path)
  }
  return locks
}

async function latest(name: string) {
  const response = await fetch(
    "https://registry.npmjs.org/" + name + "/latest",
    { signal: AbortSignal.timeout(10000) },
  ).catch(() => null)
  if (!response?.ok) fail(1, "registry_unavailable", name)
  const data = await response.json()
  if (data.name !== name || !exact.test(data.version))
    fail(1, "invalid_release", name)
  return data.version as string
}

export async function versions(
  root: string,
  options: { all?: boolean; offline?: boolean },
) {
  const [latestCore, latestCli] = options.offline
    ? [null, null]
    : await Promise.all([latest(coreName), latest("@goose-labs/gooseui")])
  const tested = coreBundle().version
  const dirs = options.all
    ? (await readdir(root, { withFileTypes: true }))
        .filter(
          (d) =>
            d.isDirectory() &&
            !d.name.startsWith(".") &&
            d.name !== "node_modules",
        )
        .map((d) => join(root, d.name))
        .sort()
    : [root]
  const projects = []
  for (const dir of dirs) {
    const file = join(dir, "package.json")
    if (!existsSync(file)) continue
    await checkPath(file)
    const p = parseJson(await readText(file)) as {
      dependencies?: Record<string, string>
      gooseui?: { core?: string }
    }
    const legacy = !!p.dependencies?.[legacyName]
    const declared = p.dependencies?.[coreName] ?? p.gooseui?.core
    if (!declared && !legacy) continue
    const actual = await installed(dir)
    const locks = Object.entries(await lockfiles(dir)).map(([name, text]) =>
      locked(name, text),
    )
    const target = latestCore ?? tested
    const status = legacy
      ? "migrate"
      : !declared || !exact.test(declared)
        ? "pin"
        : !locks.length || locks.some((v) => v !== declared)
          ? "lock_mismatch"
          : actual !== declared
            ? "install"
            : declared === target
              ? "ok"
              : compare(declared, target) > 0
                ? "ahead"
                : breaking(declared, target)
                  ? "breaking"
                  : "update"
    projects.push({
      directory: dir,
      declared,
      locked: locks,
      installed: actual,
      status,
    })
  }
  if (!projects.length) fail(1, "no_core_projects", root)
  const summary = [
    "CLI " +
      cli +
      " / latest " +
      (latestCli ?? "offline") +
      " · tested Core " +
      tested +
      " / latest " +
      (latestCore ?? "offline"),
    "Project · declared · locked · installed · status",
    ...projects.map((p) =>
      [
        basename(p.directory),
        p.declared,
        p.locked.join("/") || "-",
        p.installed ?? "-",
        p.status,
      ].join(" · "),
    ),
  ].join("\n")
  return { data: { cli, latestCli, tested, latestCore, projects, summary } }
}
