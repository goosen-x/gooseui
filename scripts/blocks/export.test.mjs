import assert from "node:assert/strict"
import { readFileSync } from "node:fs"
import test from "node:test"
import { unzipSync } from "fflate"
import { POST } from "../../app/api/builder/export/route.ts"
import { createCore, localCatalog } from "../../lib/builder/core.ts"
import {
  buildExport,
  buildZip,
} from "../../lib/builder/export/generate.server.ts"
import {
  checkFiles,
  exportNotes,
  maxInput,
} from "../../lib/builder/export/manifest.ts"

const core = createCore(localCatalog)
const example = () => core.createProject("local-business", "ru")
const coffee = () =>
  JSON.parse(readFileSync("examples/presets/coffee.gooseui.json"))
const names = (files) => files.map((f) => f.path)
test("export requires a known, available layout and version", () => {
  for (const variant of ["header-13", "../../.env", "unknown"]) {
    const doc = example()
    doc.pages[0].sections[0].variant = variant
    assert.throws(() => buildExport(doc, "local"), /variant/)
  }
  const old = example()
  old.pages[0].sections[1].version = 3
  assert.throws(() => buildExport(old, "local"), /unsupported_version/)
  assert.throws(() => buildExport(example(), "public"), /unavailable_variant/)
  assert.throws(() => buildExport({ ...example(), scope: "local" }, "public"))
  assert.throws(
    () => buildExport({ ...example(), schemaVersion: 10 }, "local"),
    /unsupported_version/,
  )
  assert.throws(
    () =>
      buildExport(
        {
          ...example(),
          content: { ...example().content, orphan: { key: "private" } },
        },
        "local",
      ),
    /unused_content/,
  )
})
test("rejects unsafe paths, incomplete graphs and excessive inputs", () => {
  for (const path of [
    "../foo",
    "package.json/..",
    "a\\b",
    "/absolute",
    "a//b",
    "C:/tmp",
    "a/./b",
    "public/.env",
    "../.git/config",
  ]) {
    assert.throws(() => checkFiles([{ path, content: "bad" }]), /unsafe_path/)
  }
  assert.throws(
    () =>
      checkFiles([
        { path: "a", content: "" },
        { path: "A", content: "" },
      ]),
    /duplicate_path/,
  )
  const files = buildExport(example(), "local")
  assert.throws(
    () => buildZip(files.filter((f) => f.path !== "lib/utils.ts")),
    /missing_dependency/,
  )
  const huge = example()
  huge.content.start.title = "a".repeat(maxInput + 1)
  assert.throws(() => buildExport(huge, "local"), /too_large/)
})
test("untrusted text stays data and only required source files ship", () => {
  const doc = example()
  const value = '<b title="текст">$' + "{1+1}</b></script>"
  doc.content.start.title = value
  const files = buildExport(doc, "local")
  const zip = unzipSync(buildZip(files))
  const read = (name) => new TextDecoder().decode(zip[name])
  assert.deepEqual(JSON.parse(read("gooseui.project.json")), doc)
  for (const f of files)
    if (f.path !== "gooseui.project.json")
      assert(!String(f.content).includes(value), f.path)
  assert(
    !names(files).some((p) =>
      /\.env|header-floating|header-two-tier|editor\.tsx|api\/|inspector|presets\/clinic|feature-bento|catalog-admin/.test(
        p,
      ),
    ),
  )
  assert(names(files).includes("registry/gooseui/blocks/hero/hero-split.css"))
  assert(
    names(files).includes(
      "registry/gooseui/blocks/headers/header-centered.tsx",
    ),
  )
  assert.equal(
    JSON.parse(read("package.json")).dependencies.next,
    JSON.parse(readFileSync("package.json")).dependencies.next,
  )
  assert.deepEqual(Object.keys(zip), names(files))
})
test("preset credits and assets are allowlisted, user URLs never become file reads", () => {
  const doc = coffee()
  const paths = names(buildExport(doc, "local"))
  assert(paths.includes("public/blocks/presets/coffee/cover.webp"))
  assert(paths.includes("public/blocks/presets/coffee/CREDITS.md"))
  assert(!paths.includes("public/blocks/presets/coffee/room.webp"))
  assert(!paths.includes("registry/gooseui/blocks/hero/hero-split.tsx"))
  doc.content.start.images[0].src = "/../private.txt"
  assert.throws(() => buildExport(doc, "local"), /unsafe_path/)
  doc.content.start.images[0].src =
    "https://images.example.org/cover.webp?private=token"
  assert(exportNotes(doc).external.includes("images.example.org"))
  assert(!JSON.stringify(exportNotes(doc)).includes("token"))
  doc.content.start.images[0].src = "/brand/cover.webp"
  assert(exportNotes(doc).missing.includes("/brand/cover.webp"))
  assert(!names(buildExport(doc, "local")).includes("public/brand/cover.webp"))
})
test("bounded POST, no client scope, no storing, no personal fields echoed", async () => {
  const send = (body, type = "application/json") =>
    POST(
      new Request("http://localhost/api/builder/export", {
        method: "POST",
        headers: { "content-type": type },
        body,
      }),
    )
  assert.equal((await send("x".repeat(maxInput + 1))).status, 413)
  assert.equal((await send("not json")).status, 400)
  assert.equal((await send("{}", "text/plain")).status, 415)
  const attack = await send(
    JSON.stringify({ ...example(), scope: "local", token: "sensitive-data" }),
  )
  assert.equal(attack.status, 422)
  assert(!(await attack.text()).includes("sensitive-data"))
  const res = await send(JSON.stringify(example()))
  assert.equal(res.status, 200)
  assert.equal(res.headers.get("content-type"), "application/zip")
  assert.match(res.headers.get("cache-control"), /no-store/)
  assert.deepEqual(
    new Uint8Array(await res.arrayBuffer()),
    buildZip(buildExport(example(), "local")),
  )
})

test("all preset headers, including grouped switch labels, keep their actual renderer", () => {
  for (const [name, header] of Object.entries({
    houses: "ClassicHeader",
    app: "HeaderFloating",
    clinic: "HeaderCentered",
    coffee: "HeaderFloating",
    cleaning: "HeaderCentered",
    pottery: "HeaderFloating",
    cli: "HeaderTwoTier",
  })) {
    const sample = JSON.parse(
      readFileSync(
        name === "cli"
          ? "scripts/cli/fixtures/clinic.ru.json"
          : "examples/presets/" + name + ".gooseui.json",
      ),
    )
    const files = buildExport(sample, "local")
    const content = files.find(
      (f) => f.path === "components/blocks/header-renderer.tsx",
    ).content
    assert(content.includes("<" + header), name + " must render " + header)
    assert(!content.includes("<HeaderDocs"))
    assert.deepEqual(exportNotes(sample).missing, [])
    if (name === "houses")
      assert(!files.some((f) => f.path.includes("morphing-header")))
  }
})

test("preview flags integrations and project paths without fetching URLs", () => {
  const doc = JSON.parse(readFileSync("examples/presets/clinic.gooseui.json"))
  const notes = exportNotes(doc)
  assert(notes.demo > 0)
  doc.content.contacts.delivery = {
    endpoint: "https://forms.example.org/receive",
  }
  assert(exportNotes(doc).external.includes("forms.example.org"))
  assert.equal(exportNotes(doc).connected, 1)
  const files = buildExport(doc, "local")
  assert.deepEqual(
    JSON.parse(files.find((f) => f.path === "gooseui.project.json").content),
    doc,
  )
  doc.pages[0].path = "/../../oops"
  assert.throws(() => buildExport(doc, "local"), /unsupported_path/)
})
