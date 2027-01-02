import { readdirSync, readFileSync } from "node:fs"
import { join, relative } from "node:path"

// Check both imports that contact Google during a build and browser requests.
const remote = /(?:next\/font\/google|@next\/font\/google|(?:fonts\.(?:googleapis|gstatic)\.com|fonts\.bunny\.net|use\.typekit\.net)\b|(?:https?:)?\/\/[^\s"'`()]+\.(?:woff2?|otf|ttf|eot)(?:[?#\s"'`)]|$))/i
const skip = new Set([".next", ".git", "node_modules", ".turbo", "dist", "build", "coverage", "test-results", "playwright-report", "out"])
const source = /\.(?:[cm]?[jt]sx?|css|scss|less|html?|vue|svelte|astro|mdx)$/i
const root = process.cwd()
let errors = 0
function check(dir) {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const file = join(dir, entry.name)
    if (entry.isDirectory() && !skip.has(entry.name)) check(file)
    if (!entry.isFile() || !source.test(entry.name) || entry.name === "check-local-fonts.mjs") continue
    const text = readFileSync(file, "utf8")
    const match = remote.exec(text)
    if (match) {
      console.error(relative(root, file) + ":" + text.slice(0, match.index).split("\n").length + " — use a local font with a license")
      errors++
    }
  }
}
check(root)
if (errors) process.exitCode = 1
else console.log("No remote font imports detected.")
