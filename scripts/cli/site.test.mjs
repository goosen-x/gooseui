import test from "node:test"
import assert from "node:assert/strict"
import { existsSync, mkdirSync, readFileSync, symlinkSync, writeFileSync } from "node:fs"
import { join } from "node:path"
import { cli, temp } from "./helpers.mjs"
import { coreBundle, digest, vendor } from "../../lib/builder/export/site-core.ts"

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

test("app creation and export share the autonomous Core package", t => {
  const dir = join(temp(t),"demo")
  const preview = cli(0,"create",dir,"--app","--dry-run","--install")
  assert(!existsSync(dir))
  const created = cli(0,"create",dir,"--app")
  assert.deepEqual(created.data.files,preview.data.files)
  assert(created.data.files.includes(vendor + "/base.css"))
  assert(created.data.files.includes("components.json"))
  assert(created.data.files.includes("gooseui.project.json"))
  const pkg = JSON.parse(readFileSync(join(dir,"package.json")))
  assert.equal(pkg.gooseui.integrity,coreBundle().integrity)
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
  assert.equal(manifest.dependencies["@gooseui/core"],"file:" + vendor)
  const { registries } = JSON.parse(read("components.json"))
  assert.equal(registries["@custom"],"custom")
  assert(registries["@gooseui"])
  assert(read(css).endsWith("/* client edit */"))
  assert.equal(cli(0,"init",dir).changed,false)
  assert.equal(read(css).split("@gooseui/core/base.css").length,2)
  assert(cli(1,"doctor",dir).issues.some(i=>i.code === "missing_playwright"))
  cli(2,"add","../bad","--site",dir)
})

test("upgrade only managed sources and stop on local changes", t => {
  const {dir,css,read,write} = fixture(t)
  cli(0,"init",dir)
  const file = vendor + "/base.css"
  const style = read(css)
  const current = read(file)
  const pkg = JSON.parse(read("package.json"))
  const core = JSON.parse(read(vendor+"/package.json"))
  core.version = pkg.gooseui.core = "0.0.1"
  write(vendor+"/package.json",JSON.stringify(core))
  write(file, "/* previous version */")
  pkg.gooseui.integrity = digest(coreBundle().files.map(f=>read(f.path)))
  write("package.json",JSON.stringify(pkg))
  const plan = cli(0,"update",dir,"--dry-run")
  assert(plan.data.files.includes(file))
  assert(cli(0,"update",dir,"--if-revision",plan.data.revision).changed)
  assert.equal(read(css),style)
  assert.equal(read(file),current)
  write(file,"/* user change */")
  assert.equal(cli(1,"update",dir).issues[0].code,"modified_core_files")
  assert.equal(read(file),"/* user change */")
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
