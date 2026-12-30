import assert from "node:assert/strict"
import test from "node:test"
import { createCore, localCatalog } from "../../lib/builder/core.ts"
const core = createCore(localCatalog)
test("independent localized projects and no silent migration", () => {
  const a = core.createProject("local-business", "ru")
  const b = core.createProject("local-business", "ru")
  a.content.top.brand.name = "changed"
  assert.notEqual(b.content.top.brand.name, "changed")
  assert.equal(core.createProject("local-business", "en").locale, "en")
  assert.throws(
    () => core.parseProject({ ...b, schemaVersion: 2 }),
    /unsupported_version/,
  )
  assert.throws(() => core.createProject("toString", "ru"), /unknown_preset/)
})
test("a failed replacement preserves the input and only suggests allowed variants", () => {
  const doc = core.createProject("local-business", "ru")
  const before = structuredClone(doc)
  const restricted = createCore({
    ...localCatalog,
    variants: localCatalog.variants.filter((v) => v.id !== "header-14"),
  })
  assert.equal(
    restricted.listVariants("header").some((v) => v.id === "header-14"),
    false,
  )
  const result = restricted.applyChange(doc, {
    type: "replace",
    id: "top",
    variant: "footer-02",
  })
  assert.equal(result.ok, false)
  assert.deepEqual(doc, before)
  assert.equal(result.value, doc)
  assert(!result.alternatives.includes("header-14"))
  assert.throws(
    () =>
      restricted.parseProject(
        core.applyChange(doc, {
          type: "replace",
          id: "top",
          variant: "header-14",
        }).value,
      ),
    /unavailable_variant/,
  )
  assert.equal(
    core.checkVariant("hero-15", doc.content.start)[0].code,
    "missing_image",
  )
})
test("an edit never silently migrates an unsupported document", () => {
  const doc = core.createProject("local-business", "ru")
  doc.pages[0].sections[0].version = 2
  const result = core.applyChange(doc, {
    type: "replace",
    id: "top",
    variant: "header-16",
  })
  assert.equal(result.ok, false)
  assert.equal(result.issues[0].code, "unsupported_version")
})
test("the snapshot determines suggestions and links have independent targets", () => {
  const doc = core.createProject("local-business", "ru")
  assert.notEqual(
    doc.content.top.links[0].target,
    doc.content.start.action.target,
  )
  const result = core.applyChange(doc, {
    type: "replace",
    id: "top",
    variant: "footer-01",
  })
  assert(result.alternatives.includes("header-20"))
  const add = core.applyChange(doc, {
    type: "add",
    id: "new",
    variant: "benefits-04",
    content: doc.content.services,
  })
  assert(add.alternatives.includes("benefits-01"))
})

test("editor settings update the project without changing its section graph", () => {
  const doc = core.createProject("local-business", "en")
  const res = core.applyChange(doc, {
    type: "settings",
    theme: "forest",
    title: "Orchard",
  })
  assert.equal(res.value.theme, "forest")
  assert.equal(res.value.pages[0].title, "Orchard")
  assert.deepEqual(res.value.content, doc.content)
  assert.equal(
    core.applyChange(doc, { type: "settings", theme: "other" }).ok,
    false,
  )
})
