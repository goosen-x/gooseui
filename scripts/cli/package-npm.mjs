import { execFileSync } from "node:child_process"
import { cpSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs"
import { join, resolve } from "node:path"

// Preserve the embedded Core manifest and its checksums in existing projects.
const out = resolve(".local-pages/npm")
mkdirSync(out, { recursive: true })
for (const [source, name] of [[".local-pages/cli", "gooseui"], ["packages/core", "core"]]) {
  const stage = mkdtempSync(join(out, "stage-"))
  try {
    cpSync(source, stage, { recursive: true })
    const manifest = join(stage, "package.json")
    const pkg = JSON.parse(readFileSync(manifest, "utf8"))
    pkg.name = "@goose-labs/" + name
    writeFileSync(manifest, JSON.stringify(pkg, null, 2) + "\n")
    if (name === "core") {
      const readme = join(stage, "README.md")
      const text = readFileSync(readme, "utf8").replaceAll("@gooseui/core", pkg.name)
      writeFileSync(readme, text.replace("\n\n", "\n\n`npm install @goose-labs/core`\n\n").replace(
        /Папка vendor .*?\n/,
        "В проектах, созданных через GooseUI CLI, уже есть локальная копия Core под именем `@gooseui/core`. Используйте `gooseui update --dry-run` для проверки обновлений.\n",
      ))
    }
    const filename = execFileSync("npm", ["pack", "--silent", "--ignore-scripts", "--pack-destination", out], {
      cwd: stage, encoding: "utf8",
    }).trim()
    console.log(join(out, filename))
  } finally {
    rmSync(stage, { recursive: true, force: true })
  }
}
