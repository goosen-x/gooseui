import { execFileSync } from "node:child_process"
import { mkdirSync, readFileSync, writeFileSync } from "node:fs"
import { join, resolve } from "node:path"
import { createHash } from "node:crypto"
import { createCore, localCatalog } from "../../lib/builder/core.ts"
import { buildExport, buildZip } from "../../lib/builder/export/generate.server.ts"
import { coreBundle } from "../../lib/builder/export/site-core.ts"

const dir = resolve(".local-pages/release")
mkdirSync(dir, {recursive:true})
const { version } = coreBundle()
const app = createCore(localCatalog).createProject("local-business","ru")
const zip = "gooseui-starter-"+version+".zip"
writeFileSync(join(dir,zip),buildZip(buildExport(app,"local")))
const artifacts = [zip]
for (const path of ["./packages/core","./.local-pages/cli"]) {
  const packed = execFileSync("npm",["pack",path,"--silent","--pack-destination",dir],{encoding:"utf8"}).trim()
  if(!["gooseui-core-"+version+".tgz","gooseui-"+version+".tgz"].includes(packed)) throw Error("Unexpected tarball name")
  artifacts.push(packed)
}
const sums = artifacts.map(file=>createHash("sha256").update(readFileSync(join(dir,file))).digest("hex")+"  "+file)
writeFileSync(join(dir,"SHA256SUMS"),sums.join("\n")+"\n")
console.log(sums.join("\n"))
