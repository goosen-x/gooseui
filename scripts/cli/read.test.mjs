import assert from "node:assert/strict"
import test from "node:test"
import { writeFileSync } from "node:fs"
import { join } from "node:path"
import { cli, temp } from "./helpers.mjs"
test("read-only commands and strict flags", () => {
  assert(cli(0, "--help").data.help.includes("check"))
  assert(cli(0, "--version").data.version)
  assert(
    cli(0, "list", "--category", "headers").data.variants.some(
      (v) => v.id === "header-20",
    ),
  )
  cli(2, "list", "--typo")
  cli(2, "list", "--category", "bogus")
  cli(2, "check", "--project", "one", "--project", "two")
})
test("check separates IO errors from invalid documents and protects contents", (t) => {
  const p = join(temp(t), "a.json")
  cli(3, "check", "--project", p)
  writeFileSync(p, "{private")
  assert(!JSON.stringify(cli(1, "check", "--project", p)).includes("private"))
  writeFileSync(p, '{"schemaVersion":5}')
  assert.equal(
    cli(1, "check", "--project", p).issues[0].code,
    "unsupported_version",
  )
  const sample = "examples/presets/clinic.gooseui.json"
  assert.equal(cli(0, "check", "--project", sample).data.sections, 10)
  cli(1, "check", "--release", "--project", sample)
})
