import { createHash } from "node:crypto"
import { name as coreName, version } from "../../../packages/core/package.json"
import type { ExportFile } from "./manifest"
import { sourceBytes } from "./sources"

export { coreName }
export const checkScript =
  "pnpm build && playwright test --config node_modules/@goose-labs/core/playwright.config.cjs"
export const cssImport = '@import "@goose-labs/core/base.css";'
export const playwrightVersion = "^1.56.0"

export function digest(contents: string[]) {
  return createHash("sha256").update(JSON.stringify(contents)).digest("hex")
}

export function coreBundle() {
  return { version }
}

export function projectDefaults(bundle: ReturnType<typeof coreBundle>) {
  return {
    scripts: { "check:ui": checkScript },
    dependencies: { [coreName]: bundle.version },
    devDependencies: { "@playwright/test": playwrightVersion },
    gooseui: { schema: 1 },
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
