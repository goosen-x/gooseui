import { execFileSync } from "node:child_process"
import { mkdirSync, readFileSync } from "node:fs"
import { join, resolve } from "node:path"

export function pack(out) {
  mkdirSync(out, { recursive: true })
  return ["packages/core", ".local-pages/cli"].map((cwd, index) => {
    const { name, version } = JSON.parse(readFileSync(join(cwd, "package.json"), "utf8"))
    if (name !== (index ? "@goose-labs/gooseui" : "@goose-labs/core")) throw Error("Unexpected package")
    const filename = execFileSync("npm", ["pack", "--silent", "--ignore-scripts", "--pack-destination", out], {
      cwd, encoding: "utf8",
    }).trim()
    if (filename !== name.slice(1).replace("/", "-") + "-" + version + ".tgz") throw Error("Unexpected archive")
    return filename
  })
}
if (import.meta.main) console.log(pack(resolve(".local-pages/npm")).join("\n"))
