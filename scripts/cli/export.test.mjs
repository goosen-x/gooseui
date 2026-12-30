import assert from "node:assert/strict"
import {
  existsSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  symlinkSync,
  writeFileSync,
} from "node:fs"
import { join } from "node:path"
import { test } from "node:test"
import { cli, temp } from "./helpers.mjs"

test("export dry run, clean destination, no overwrites or symlinks", (t) => {
  const dir = temp(t),
    file = join(dir, "gooseui.project.json"),
    out = join(dir, "site")
  cli(0, "create", dir)
  const bytes = readFileSync(file)
  const run = (status, target, ...args) =>
    cli(status, "export", "--project", file, "--out", target, ...args)
  cli(2, "export", "--project", file)
  run(3, dir)
  const preview = run(0, out, "--dry-run")
  assert.equal(preview.changed, false)
  assert(!existsSync(out))
  assert(preview.data.files.includes("app/page.tsx"))
  mkdirSync(out)
  const linked = join(dir, "link")
  symlinkSync(out, linked)
  run(3, linked)
  assert.deepEqual(readdirSync(out), [])
  const saved = run(0, out)
  assert.equal(saved.changed, true)
  assert.deepEqual(saved.data.files, preview.data.files)
  assert.deepEqual(readFileSync(join(out, "gooseui.project.json")), bytes)
  writeFileSync(join(out, "keep.txt"), "mine")
  run(3, out)
  assert.equal(readFileSync(join(out, "keep.txt"), "utf8"), "mine")
  assert.deepEqual(readFileSync(file), bytes)
  const invalid = JSON.parse(bytes)
  invalid.pages[0].sections[0].variant = "header-13"
  writeFileSync(file, JSON.stringify(invalid))
  run(1, join(dir, "blocked"))
  assert(!existsSync(join(dir, "blocked")))
})

test("manifest validation and failed writes cannot leave a partial site", async (t) => {
  const { writeExport } = await import("../../lib/cli/export.ts")
  const dir = temp(t),
    out = join(dir, "site")
  const manifest = {
    path: "gooseui.manifest.json",
    content: JSON.stringify({ files: ["a", "b"] }),
  }
  await assert.rejects(
    writeExport(out, [manifest, { path: "../escape", content: "no" }]),
    /unsafe_path/,
  )
  await assert.rejects(
    writeExport(out, [manifest, { path: "a", content: "one" }]),
    /missing_dependency/,
  )
  // A broken second file fails after the first one has been staged.
  await assert.rejects(
    writeExport(out, [
      manifest,
      { path: "a", content: "one" },
      { path: "b", content: { length: 1 } },
    ]),
    { code: "ERR_INVALID_ARG_TYPE" },
  )
  assert.deepEqual(readdirSync(dir), [])
})
