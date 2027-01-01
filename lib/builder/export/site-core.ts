import { createHash } from "node:crypto"
import type { ExportFile } from "./manifest"
import { sourceBytes } from "./sources"

export const coreName = "@gooseui/core"
export const vendor = "vendor/gooseui-core"
export const source = "file:" + vendor
export const checkScript =
  "pnpm build && playwright test --config " + vendor + "/playwright.config.cjs"
export const cssImport = '@import "@gooseui/core/base.css";'
export const playwrightVersion = "^1.56.0"

export function digest(contents: string[]) {
  return createHash("sha256").update(JSON.stringify(contents)).digest("hex")
}

// Only package-owned files are distributed. No paths come from the project JSON.
export function coreBundle() {
  const pkg = sourceBytes("packages/core/package.json").toString("utf8")
  const metadata = JSON.parse(pkg) as {
    name: string
    version: string
    files: string[]
  }
  if (metadata.name !== coreName) throw Error("invalid_core_package")
  const files = ["package.json", "LICENSE", "README.md", ...metadata.files].map(
    (name) => ({
      path: vendor + "/" + name,
      content: sourceBytes("packages/core/" + name).toString("utf8"),
    }),
  )
  return {
    files,
    version: metadata.version,
    integrity: digest(files.map((f) => f.content)),
  }
}

export function projectDefaults(bundle: ReturnType<typeof coreBundle>) {
  return {
    scripts: { "check:ui": checkScript },
    dependencies: { [coreName]: source },
    devDependencies: { "@playwright/test": playwrightVersion },
    gooseui: { core: bundle.version, integrity: bundle.integrity },
  }
}

export function registryConfig(css: string): ExportFile {
  const config = JSON.parse(sourceBytes("components.json").toString("utf8"))
  config.tailwind.css = css
  config.registries = { "@gooseui": config.registries["@gooseui"] }
  return {
    path: "components.json",
    content: JSON.stringify(config, null, 2) + "\n",
  }
}
