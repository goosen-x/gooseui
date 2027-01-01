import { execFileSync } from "node:child_process"
import { createHash } from "node:crypto"
import { readFileSync } from "node:fs"
import { join } from "node:path"

for (const name of ["core", "gooseui"]) {
  if(process.argv[2] && process.argv[2]!==name)continue
  const {version}=JSON.parse(readFileSync(name==="core"?"packages/core/package.json":"scripts/cli/version.json","utf8"))
  const pkg = "@goose-labs/" + name
  const path = join(process.env.RELEASE_DIR || ".local-pages/npm", "goose-labs-" + name + "-" + version + ".tgz")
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
