import assert from "node:assert/strict"
import test from "node:test"
import { readFileSync, writeFileSync } from "node:fs"
import { join } from "node:path"
import { cli, temp } from "./helpers.mjs"
test("company and auto respect dry runs, revisions and release errors", (t) => {
  const dir = temp(t),
    file = join(dir, "site.json"),
    source = join(dir, "contacts.json")
  const orig = readFileSync("examples/presets/clinic.gooseui.json", "utf8")
  writeFileSync(file, orig)
  writeFileSync(source, JSON.stringify({ name: "Лето", phone: "+74951234567" }))
  const args = ["company", "--project", file, "--content", source]
  const preview = cli(0, ...args, "--dry-run")
  assert(!JSON.stringify(preview).includes("74951234567"))
  assert.equal(readFileSync(file, "utf8"), orig)
  cli(0, ...args, "--if-revision", preview.data.revision)
  cli(3, ...args, "--if-revision", preview.data.revision)
  const next = JSON.parse(readFileSync(file))
  assert.equal(next.content.top.brand.name, "Лето")
  const run = ["auto", "--project", file, "--width", "390"]
  const layouts = cli(0, ...run, "--dry-run")
  assert(layouts.data.layouts.some((l) => l.variant !== l.from))
  cli(0, ...run, "--if-revision", layouts.data.revision)
  assert.deepEqual(JSON.parse(readFileSync(file)).content, next.content)
  assert(!cli(0, ...run).changed)
  cli(2, "auto", "--project", file, "--width", "0")
  assert(
    cli(1, "check", "--release", "--project", file).issues.some(
      (i) => i.code === "demo_form",
    ),
  )
})
