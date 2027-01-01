import { execFileSync } from "node:child_process"
import { createHash } from "node:crypto"
import { readFileSync } from "node:fs"
import { join } from "node:path"

const { version } = JSON.parse(readFileSync("packages/core/package.json", "utf8"))
for (const name of ["core", "gooseui"]) {
  const pkg = "@goose-labs/" + name
  const path = join(".local-pages/npm", "goose-labs-" + name + "-" + version + ".tgz")
  const expected = "sha512-" + createHash("sha512").update(readFileSync(path)).digest("base64")
  const metadata = JSON.parse(execFileSync("npm", [
    "view", pkg + "@latest", "version", "dist.integrity", "--json", "--prefer-online",
    "--registry=https://registry.npmjs.org/",
  ], { encoding: "utf8" }))
  if (metadata.version !== version) {
    throw Error(pkg + " latest is " + metadata.version + ", expected " + version)
  }
  if (metadata["dist.integrity"] !== expected) {
    throw Error(pkg + " registry integrity differs from " + path)
  }
  console.log(pkg + "@" + version + " verified")
}
