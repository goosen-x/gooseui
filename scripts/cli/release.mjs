import { pack } from "./package-npm.mjs"
import { mkdirSync, readFileSync, writeFileSync } from "node:fs"
import { join, resolve } from "node:path"
import { createHash } from "node:crypto"
import { createCore, localCatalog } from "../../lib/builder/core.ts"
import { buildExport, buildZip } from "../../lib/builder/export/generate.server.ts"


const dir = resolve(".local-pages/release")
mkdirSync(dir, {recursive:true})
const { version } = JSON.parse(readFileSync("scripts/cli/version.json","utf8"))
const app = createCore(localCatalog).createProject("local-business","ru")
const zip = "gooseui-starter-"+version+".zip"
writeFileSync(join(dir,zip),buildZip(buildExport(app,"local")))
const artifacts = [zip, ...pack(dir)]
const sums = artifacts.map(file=>createHash("sha256").update(readFileSync(join(dir,file))).digest("hex")+"  "+file)
writeFileSync(join(dir,"SHA256SUMS"),sums.join("\n")+"\n")
console.log(sums.join("\n"))
