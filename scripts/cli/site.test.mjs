import test from "node:test"
import assert from "node:assert/strict"
import { existsSync, mkdirSync, readFileSync, symlinkSync, writeFileSync } from "node:fs"
import { join } from "node:path"
import { cli, temp } from "./helpers.mjs"
import { coreBundle, digest, coreName } from "../../lib/builder/export/site-core.ts"

const vendor = "vendor/gooseui-core"
function fixture(t) {
  const dir = temp(t)
  const file = (name) => join(dir, name)
  const read = name => readFileSync(file(name), "utf8")
  const write = (name, value) => writeFileSync(file(name), value)
  const pkg = { scripts: { build: "next build", "check:ui":"existing" }, dependencies: { next: "16" } }
  write("package.json", JSON.stringify(pkg))
  mkdirSync(file("src/app"), {recursive:true})
  const css = "src/app/globals.css"
  write(css, '@import "tailwindcss";\nbody { color: red }\n')
  return {dir, file, read, write, css}
}

test("app creation and export share the pinned public Core dependency", t => {
  const dir = join(temp(t),"demo")
  const preview = cli(0,"create",dir,"--app","--dry-run","--install")
  assert(!existsSync(dir))
  const created = cli(0,"create",dir,"--app")
  assert.deepEqual(created.data.files,preview.data.files)
  assert(!created.data.files.some(name=>name.startsWith("vendor/")))
  assert(created.data.files.includes("components.json"))
  assert(created.data.files.includes("gooseui.project.json"))
  const pkg = JSON.parse(readFileSync(join(dir,"package.json")))
  assert.equal(pkg.dependencies[coreName],coreBundle().version)
  assert.deepEqual(pkg.gooseui,{schema:1})
  assert.match(pkg.scripts["check:ui"],/playwright/)
  assert.equal(cli(0,"update",dir,"--dry-run").data.files.length,0)
  cli(3,"create",dir,"--app")
  cli(2,"create",dir,"--install")
})

test("init previews, preserves site config, rejects stale plans and is idempotent", t => {
  const {dir,file,css,read,write} = fixture(t)
  write("components.json", JSON.stringify({ registries: { "@custom": "custom" } }))
  const plan = cli(0,"init",dir,"--dry-run")
  assert(!existsSync(file(vendor)))
  assert(!read(css).includes("@gooseui"))
  write(css,read(css)+"/* client edit */")
  cli(3,"init",dir,"--if-revision",plan.data.revision)
  assert(!existsSync(file(vendor)))
  assert(cli(0,"init",dir).changed)
  const manifest = JSON.parse(read("package.json"))
  assert.equal(manifest.scripts["check:ui"],"existing")
  assert.equal(manifest.dependencies[coreName],coreBundle().version)
  const { registries } = JSON.parse(read("components.json"))
  assert.equal(registries["@custom"],"custom")
  assert(registries["@gooseui"])
  assert(read(css).endsWith("/* client edit */"))
  assert.equal(cli(0,"init",dir).changed,false)
  assert.equal(read(css).split("@goose-labs/core/base.css").length,2)
  assert(cli(1,"doctor",dir).issues.some(i=>i.code === "missing_playwright"))
  cli(2,"add","../bad","--site",dir)
})

function legacy(t) {
  const f=fixture(t)
  const {read,write,file,css}=f
  mkdirSync(file(vendor),{recursive:true})
  const contents=["package.json","LICENSE","README.md","base.css","playwright.cjs","playwright.d.cts","playwright.config.cjs","defaults.pw.cjs"]
  for(const name of contents)write(vendor+"/"+name, name==='package.json'?'{"name":"@gooseui/core","version":"0.2.1"}':name)
  const pkg=JSON.parse(read("package.json"))
  pkg.dependencies["@gooseui/core"]="file:"+vendor
  pkg.gooseui={core:"0.2.1",integrity:digest(contents.map(n=>read(vendor+"/"+n))),pages:["/about"]}
  write("package.json",JSON.stringify(pkg))
  write(css,read(css)+"@import '@gooseui/core/base.css';\n")
  write("Dockerfile","FROM node\nCOPY vendor/gooseui-core ./vendor/gooseui-core\nCOPY package.json ./\n")
  return f
}
test("migrate 0.2.1 without overwriting user files, CSS, custom scripts or routes", t => {
  const {dir,file,css,read,write}=legacy(t)
  const plan=cli(0,"update",dir,"--dry-run","--breaking")
  assert.equal(plan.data.migration,true)
  const source=vendor+"/base.css"
  write(source,"custom")
  assert.equal(cli(1,"update",dir,"--breaking").issues[0].code,"modified_core_files")
  assert.equal(read(source),"custom")
  write(source,"base.css")
  cli(0,"update",dir,"--breaking","--if-revision",plan.data.revision)
  assert(!existsSync(file(vendor)))
  assert.equal(read("Dockerfile"),"FROM node\nCOPY package.json ./\n")
  const pkg=JSON.parse(read("package.json"))
  assert.equal(pkg.dependencies[coreName],coreBundle().version)
  assert(!pkg.dependencies["@gooseui/core"])
  assert.equal(pkg.scripts["check:ui"],"existing")
  assert.deepEqual(pkg.gooseui,{schema:1,pages:["/about"]})
  assert.equal(read(css).split("@goose-labs/core/base.css").length,2)
  assert.deepEqual(cli(0,"update",dir,"--dry-run","--breaking").data.files,[])
})
test("exact pins, stale lockfile, unsupported schemas and breaking changes", t=>{
  const {dir,write,read}=fixture(t)
  cli(0,"init",dir)
  const old=JSON.parse(read("package.json"))
  old.dependencies[coreName]="0.2.1"
  write("package.json",JSON.stringify(old))
  const plan=cli(0,"update",dir,"--to","0.2.10","--dry-run")
  write("package-lock.json","{}")
  cli(3,"update",dir,"--to","0.2.10","--if-revision",plan.data.revision)
  cli(1,"update",dir,"--to","latest")
  cli(1,"update",dir,"--to","0.0.0")
  cli(1,"update",dir,"--to","0.3.0")
  cli(0,"update",dir,"--to","0.3.0","--breaking","--dry-run")
  assert.equal(cli(0,"versions",dir,"--offline").data.projects[0].status,"lock_mismatch")
  const pkg=JSON.parse(read("package.json"))
  pkg.gooseui.schema=500
  write("package.json",JSON.stringify(pkg))
  cli(1,"update",dir)
})
test("failed package manager restores both project files and old Core", t=>{
  const {dir,read,write,css}=legacy(t)
  write("package-lock.json",'{"packages":{"vendor/gooseui-core":{"name":"@gooseui/core"}}}')
  const files=["package.json","package-lock.json",css,"Dockerfile",vendor+"/base.css"]
  const before=files.map(read)
  const old=process.env.npm_config_offline
  // Force npm install to fail without reaching the registry.
  process.env.npm_config_offline="true"
  try {
    const pkg=JSON.parse(read("package.json"))
    pkg.dependencies["never-resolve-gooseui-fixture"]="99.99.99"
    before[0]=JSON.stringify(pkg)
    write("package.json",before[0])
    assert.equal(cli(1,"update",dir,"--breaking","--install").issues[0].code,"command_failed")
    assert.deepEqual(files.map(read),before)
  } finally {if(old===undefined)delete process.env.npm_config_offline; else process.env.npm_config_offline=old}
})

test("no clobbering unknown files or following links",t=>{
  const {dir,file} = fixture(t)
  const other = temp(t)
  symlinkSync(other,file("vendor"))
  cli(3,"init",dir)
  assert(!existsSync(join(other,"gooseui-core")))
  const second=fixture(t)
  mkdirSync(second.file(vendor),{recursive:true})
  second.write(vendor+"/base.css","mine")
  cli(1,"init",second.dir)
  assert.equal(second.read(vendor+"/base.css"),"mine")
  assert(!existsSync(second.file("components.json")))
})

test("npm projects and configured CSS files keep their own setup", t => {
  const { dir, read, write } = fixture(t)
  write("package-lock.json","{}")
  write("components.json",JSON.stringify({tailwind:{css:"src/app/globals.css"}}))
  cli(0,"init",dir)
  assert.equal(JSON.parse(read("package.json")).scripts["check:ui"],"existing")
  const pkg=JSON.parse(read("package.json"))
  delete pkg.scripts["check:ui"]
  write("package.json",JSON.stringify(pkg))
  cli(0,"init",dir)
  assert.match(JSON.parse(read("package.json")).scripts["check:ui"],/^npm run build/)
  assert.equal(cli(0,"init",dir,"--dry-run").changed,false)
})

test("version inventory distinguishes locks, installed packages and changes across years", async t=>{
  const {breaking,compare,locked}=await import("../../lib/cli/versions.ts")
  assert.equal(breaking("1.0.1","1.12.0"),false)
  assert.equal(breaking("1.0.1","2.0.0"),true)
  assert.equal(breaking("0.2.1","0.3.0"),true)
  assert(compare("1.10.1","1.9.9")>0)
  assert.equal(locked("package-lock.json",JSON.stringify({packages:{"":{dependencies:{[coreName]:"0.2.1"}},["node_modules/"+coreName]:{version:"0.2.1",integrity:"sha512-abc"}}})),"0.2.1")
  const dir=temp(t)
  for(const name of ["first","second"]){
    const root=join(dir,name)
    mkdirSync(root)
    writeFileSync(join(root,"package.json"),JSON.stringify({dependencies:{[coreName]:"0.2.1"}}))
  }
  writeFileSync(join(dir,"first","pnpm-lock.yaml"),"importers:\n  .:\n    dependencies:\n      '@goose-labs/core': {specifier: 0.2.1, version: 0.2.1(peer)}\npackages:\n  '@goose-labs/core@0.2.1': {resolution: {integrity: sha512-abc}}\n")
  assert.deepEqual(cli(0,"versions",dir,"--all","--offline").data.projects.map(p=>p.status),["install","lock_mismatch"])
})
