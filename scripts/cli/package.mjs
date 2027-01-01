import { build } from "esbuild"
import { chmodSync, copyFileSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs"
import { dirname, join, relative } from "node:path"
import { listVariants } from "../../lib/builder/catalog.ts"
import { assets } from "../../lib/builder/export/manifest.ts"
import { coreBundle } from "../../lib/builder/export/site-core.ts"
import { sources } from "../../lib/builder/export/sources.ts"

// Ship only renderer dependencies and the same approved assets the exporter can read.
const out = ".local-pages/cli"
const bin = "lib/builder/export/gooseui.mjs"
const core = coreBundle()
const pkg = JSON.parse(readFileSync("package.json","utf8"))
rmSync(out, { recursive:true, force:true })
const include = path => {
  const dst = join(out,path)
  mkdirSync(dirname(dst),{recursive:true})
  copyFileSync(path,dst)
}
// Import pruning depends on the selected header, so collect every header path.
const variants = listVariants()
for(const header of variants.filter(v=>v.category==="header")){
  const selected = variants.filter(v=>v.category!=="header" || v===header)
  for(const {path} of sources(new Set(selected.map(v=>v.id))).files) include(path)
}
for(const file of core.files) include("packages/core/"+relative("vendor/gooseui-core",file.path))
for(const file of ["app/fonts.css","app/globals.css","components.json","LICENSE","public/fonts/OFL.txt"]) include(file)
for(const [,url] of readFileSync("app/fonts.css","utf8").matchAll(/url\("(\/fonts\/[\w-]+\.woff2)"\)/g)) include("public"+url)
for(const url of assets) include("public"+url)
for(const dir of ["clinic","pottery","coffee","cleaning","team"]) include("public/blocks/presets/"+dir+"/CREDITS.md")
const result = await build({
  entryPoints:["scripts/cli/npm.ts"], outfile:join(out,bin), platform:"node", target:"node22",
  bundle:true, format:"esm", banner:{js:"#!/usr/bin/env node"}, packages:"external",
  metafile:true, define:{"process.env.NEXT_RUNTIME":"undefined"},
})
chmodSync(join(out,bin),0o755)
const dependencies={shadcn:pkg.devDependencies.shadcn || pkg.dependencies.shadcn}
for (const {imports} of Object.values(result.metafile.outputs)) {
  for(const {path} of imports){
    if(path.startsWith("node:")) continue
    const name=path.split("/").slice(0,path.startsWith("@") ? 2:1).join("/")
    const spec=pkg.dependencies[name] || pkg.devDependencies[name]
    if(!spec) throw Error("Unknown import "+path)
    dependencies[name]=spec
  }
}
writeFileSync(join(out,"package.json"),JSON.stringify({
  name:"gooseui",version:core.version,description:"Create, update and verify Next.js sites with GooseUI",
  license:"MIT",type:"module",bin:{gooseui:bin},engines:{node:">=22.21.0"},
  repository:"github:gooselabs-x/gooseui",publishConfig:{access:"public"},dependencies,
},null,2)+"\n")
copyFileSync("scripts/cli/npm.md",join(out,"README.md"))
