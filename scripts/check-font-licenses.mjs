import { createHash } from "node:crypto"
import { existsSync, readdirSync, readFileSync } from "node:fs"
import { join } from "node:path"

const approved = new Map(
  readFileSync("docs/release-fonts.sha256", "utf8")
    .trim()
    .split("\n")
    .map((line) => line.split("  ").reverse()),
)
const errors = []

function checkFonts(directory) {
  for (const entry of readdirSync(directory, { withFileTypes: true })) {
    const path = join(directory, entry.name)
    if (entry.isDirectory()) {
      checkFonts(path)
    } else if (/\.(woff2?|otf|ttf|eot|ttc|otc)$/i.test(path)) {
      const digest = createHash("sha256").update(readFileSync(path)).digest("hex")
      if (approved.get(path) !== digest) errors.push(`Unverified font: ${path}`)
      approved.delete(path)
    }
  }
}

checkFonts("public")
checkFonts("lib/fonts")
for (const path of approved.keys()) errors.push(`Missing audited font: ${path}`)
for (const path of [
  "public/fonts/OFL.txt",
  ...["Geist", "GeistMono", "Jost", "Outfit"].map(
    (family) => `lib/fonts/files/licenses/${family}-OFL.txt`,
  ),
]) {
  if (!existsSync(path)) errors.push(`Missing font license: ${path}`)
}

if (errors.length) {
  console.error(errors.join("\n"))
  process.exitCode = 1
} else {
  console.log("Release fonts match the license register.")
}
