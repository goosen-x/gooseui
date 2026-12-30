import assert from "node:assert/strict"
import { existsSync, readFileSync } from "node:fs"
import { createRequire } from "node:module"
import test from "node:test"
import { analyzeComposition } from "../../lib/blocks/composition/index.ts"
import { listVariants } from "../../lib/builder/catalog.ts"
import { applyChange } from "../../lib/builder/operations.ts"

// On Node 20/22 tsx can load two copies of ProjectError across ESM and CJS.
// Keep the parser and its error constructor in one module cache for instanceof.
const require = createRequire(import.meta.url)
const { ProjectError, serializeProject } = require("../../lib/builder/document.ts")
const { parseProject, validateSite } = require("../../lib/builder/validate.ts")

const file = readFileSync(
  new URL("../../examples/presets/houses.gooseui.json", import.meta.url),
  "utf8",
)
const load = () => parseProject(JSON.parse(file))
const ids = (doc) => doc.pages[0].sections.map((section) => section.id)
function broken(edit) {
  const doc = JSON.parse(file)
  edit(doc)
  try {
    parseProject(doc)
  } catch (error) {
    assert.ok(error instanceof ProjectError, String(error))
    return error.issues.map((issue) => issue.code + " " + issue.path)
  }
  return []
}
function change(doc, step) {
  const before = structuredClone(doc)
  const result = applyChange(doc, step)
  assert.deepEqual(doc, before)
  if (result.ok) assert.deepEqual(validateSite(result.value), [])
  else assert.equal(result.value, doc)
  return result
}

test("the sample opens and survives a round trip byte for byte", () => {
  assert.equal(serializeProject(load()), file)
  const { projects } = load().content
  for (const { image } of projects.items)
    assert.ok(existsSync(new URL("../../public" + image.src, import.meta.url)))
})

test("the format from the specification opens with a footer added", () => {
  const doc = parseProject({
    schemaVersion: 1,
    locale: "ru",
    theme: "default",
    pages: [
      {
        path: "/",
        sections: [
          { id: "top", variant: "header-14", version: 1, contentId: "mainNav" },
          { id: "care", variant: "composition-01", version: 1, contentId: "list" },
          { id: "bottom", variant: "footer-01", version: 1, contentId: "end" },
        ],
      },
    ],
    content: {
      mainNav: {
        brand: { name: "Улыбка", href: "/" },
        links: [
          { id: "care-link", label: "Услуги", target: { sectionId: "care" } },
        ],
        cta: { label: "Позвонить", target: { href: "tel:+70000000000" } },
      },
      list: {
        version: 1,
        id: "list",
        intent: "parallel",
        items: [{ id: "consult", title: "Консультация" }],
      },
      end: { note: "Демо" },
    },
  })
  assert.equal(doc.pages[0].sections.length, 3)
})

test("each mistake has a code and a path to the field", () => {
  for (const [edit, issue] of [
    [(d) => (d.schemaVersion = 2), "unsupported_version schemaVersion"],
    [
      (d) => (d.pages[0].sections[2].version = 9),
      "unsupported_version pages.0.sections.2.version",
    ],
    [
      (d) => (d.pages[0].sections[2].variant = "missing-01"),
      "unknown_variant pages.0.sections.2.variant",
    ],
    [
      (d) => (d.pages[0].sections[2].id = "steps"),
      "duplicate_id pages.0.sections.5.id",
    ],
    [
      (d) => delete d.content.faq,
      "missing_content pages.0.sections.6.contentId",
    ],
    [
      (d) => (d.content.top.links[0].target.sectionId = "gone"),
      "missing_section content.top.links.0.target.sectionId",
    ],
    [
      (d) => (d.content.projects.items[1].action.sectionId = "gone"),
      "missing_section content.projects.items.1.action.sectionId",
    ],
    [
      (d) => (d.content.start.action.target = { href: "javascript:alert(1)" }),
      "invalid_field content.start.action.target",
    ],
    [(d) => (d.content.contacts.delivery = "email"), "invalid_field content.contacts.delivery"],
    [(d) => d.pages[0].sections.pop(), "section_count pages.0.sections"],
    [
      (d) => d.pages[0].sections.reverse(),
      "section_order pages.0.sections",
    ],
  ])
    assert.ok(broken(edit).includes(issue), issue + " / " + broken(edit))
  assert.ok(broken((d) => (d.script = "x")).length)
  assert.throws(() => parseProject(null), ProjectError)
})

test("sections are added, moved, copied and removed without touching the input", () => {
  const doc = load()
  const extra = {
    title: "Ещё вопросы",
    items: [{ id: "one", question: "Где офис?", answer: "В Москве." }],
  }
  const add = { type: "add", id: "more", variant: "faq-01", content: extra }
  const added = change(doc, add)
  assert.equal(added.ok, true)
  assert.deepEqual(ids(added.value).slice(-2), ["more", "bottom"])
  assert.equal(change(added.value, add).issues[0].code, "duplicate_id")
  const moved = change(added.value, {
    type: "move",
    id: "more",
    before: "projects",
  })
  assert.equal(ids(moved.value)[2], "more")
  assert.equal(
    change(doc, { type: "move", id: "bottom", before: "top" }).issues[0].code,
    "section_order",
  )
  const twin = change(doc, { type: "duplicate", id: "faq", newId: "faq2" })
  twin.value.content.faq2.title = "Другой"
  assert.equal(twin.value.content.faq.title, "Вопросы")
  const removed = change(moved.value, { type: "remove", id: "more" })
  assert.deepEqual(removed.value, doc)
})

test("a section with links to it cannot be removed", () => {
  const result = change(load(), { type: "remove", id: "contacts" })
  assert.equal(result.ok, false)
  assert.equal(result.issues.length, 8)
  assert.ok(result.issues.every((issue) => issue.code === "missing_section"))
})

test("replacing a layout keeps content, a repeat changes nothing", () => {
  let doc = load()
  for (const [id, variants] of [
    ["top", ["header-16", "header-14", "header-01"]],
    ["bottom", ["footer-02", "footer-01"]],
  ])
    for (const variant of variants) {
      const step = { type: "replace", id, variant }
      const next = change(doc, step)
      assert.equal(next.ok, true)
      assert.equal(next.changed, true)
      assert.equal(change(next.value, step).changed, false)
      doc = next.value
    }
  assert.deepEqual(doc, load())
  assert.equal(
    change(doc, { type: "replace", id: "top", variant: "footer-01" }).issues[0]
      .code,
    "other_category",
  )
})

test("an incompatible hero names the fields and leaves the document alone", () => {
  const doc = load()
  const step = { type: "replace", id: "start", variant: "hero-01" }
  const result = change(doc, step)
  assert.deepEqual(
    result.issues.map((issue) => issue.path),
    ["content.start.images", "content.start.facts"],
  )
  assert.deepEqual(result.alternatives, [])
  const { facts, images, ...hero } = doc.content.start
  const simple = change(doc, {
    type: "content",
    id: "start",
    content: { ...hero, images: images.slice(0, 1) },
  })
  assert.equal(change(simple.value, step).ok, true)
  assert.equal(facts.length, 3)
})

test("a catalog of five or more houses is shown as cards", () => {
  const { projects } = load().content
  const view = (count, width) => {
    const items = Array.from({ length: count }, (_, i) => ({
      ...projects.items[i % 6],
      id: "h" + i,
      action: undefined,
    }))
    const result = analyzeComposition({ ...projects, items }, { width })
    assert.equal(result.ok, true)
    const { layout, presentation, columns } = result.candidates[0]
    return [layout, presentation, columns].join(" ")
  }
  assert.equal(view(4, 1152), "cards grid 4")
  for (const count of [5, 6, 12])
    assert.equal(view(count, 1152), "cards grid 3")
  assert.equal(view(6, 350), "cards stack 1")
  assert.equal(view(13, 1152), "list stack ")
})

test("yes, no and links work the same way in every section", () => {
  const item = { id: "a", title: "А" }
  const doc = (values, action) => ({
    version: 1,
    id: "x",
    intent: "comparison",
    attributes: [{ id: "roof", label: "Кровля" }],
    items: [
      { ...item, action, values: { roof: { state: values[0] } } },
      { ...item, id: "b", values: { roof: { state: values[1] } } },
    ],
  })
  const facts = (...states) => analyzeComposition(doc(states)).facts
  assert.deepEqual(facts("yes", "yes").shared, ["roof"])
  assert.deepEqual(facts("yes", "no").differences, ["roof"])
  const ok = (action) => analyzeComposition(doc(["yes", "no"], action)).ok
  const go = { id: "go", label: "Далее" }
  for (const href of ["tel:+70000000000", "mailto:a@example.com", "/x", "https://example.com"])
    assert.equal(ok({ ...go, href }), true, href)
  assert.equal(ok({ ...go, sectionId: "contacts" }), true)
  assert.equal(ok(go), false)
  assert.equal(ok({ ...go, href: "/x", sectionId: "contacts" }), false)
})

test("the picker offers current layouts of one category", () => {
  assert.deepEqual(
    listVariants("header")
      .map((variant) => variant.id)
      .sort(),
    ["header-01", "header-14", "header-16"],
  )
  assert.ok(listVariants().length > 8)
})
