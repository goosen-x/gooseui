import assert from "node:assert/strict"
import { existsSync, readFileSync } from "node:fs"
import { createRequire } from "node:module"
import test from "node:test"
import { listVariants } from "../../lib/builder/catalog.ts"
import { applyChange } from "../../lib/builder/operations.ts"

// On Node 20/22 tsx can load two copies of ProjectError across ESM and CJS.
// Keep the parser and its error constructor in one module cache for instanceof.
const require = createRequire(import.meta.url)
const { ProjectError, serializeProject } = require("../../lib/builder/document.ts")
const { parseProject } = require("../../lib/builder/validate.ts")
const {
  formatDays,
  openStatus,
} = require("../../registry/gooseui/blocks/contacts/opening-hours.tsx")
const root = new URL("../../", import.meta.url)
const read = (name) =>
  readFileSync(new URL(`examples/presets/${name}.gooseui.json`, root), "utf8")

function issues(name, edit) {
  const doc = JSON.parse(read(name))
  edit(doc.content)
  try {
    parseProject(doc)
  } catch (error) {
    assert.ok(error instanceof ProjectError, String(error))
    return error.issues.map((issue) => issue.code + " " + issue.path)
  }
  return []
}

test("every sample opens, survives a round trip and has its pictures", () => {
  for (const name of ["houses", "clinic", "coffee", "app", "cleaning", "pottery"]) {
    const file = read(name)
    assert.equal(serializeProject(parseProject(JSON.parse(file))), file)
    for (const [, src] of file.matchAll(/"src": "([^"]+)"/g))
      assert.ok(existsSync(new URL("public" + src, root)), src)
  }
})

test("sections reject wrong data with a path to it", () => {
  for (const [name, edit, issue] of [
    ["coffee", (c) => (c.start.images = []), "missing_image content.start.images"],
    ["clinic", (c) => (c.start.secondary = c.start.action), "unsupported_field content.start.secondary"],
    ["coffee", (c) => (c.menu.groups[0].items[1].id = "cappuccino"), "duplicate_id content.menu.groups.0.items.1.id"],
    ["coffee", (c) => (c.places.places[0].timeZone = "Moscow"), "invalid_field content.places.places.0.timeZone"],
    ["coffee", (c) => (c.places.places[0].hours[0].open = "25:00"), "invalid_field content.places.places.0.hours.0.open"],
    ["coffee", (c) => (c.inside.photos[0].alt = ""), "invalid_field content.inside.photos.0.alt"],
    ["clinic", (c) => (c.doctors.people[0].action.target.sectionId = "gone"), "missing_section content.doctors.people.0.action.target.sectionId"],
    ["app", (c) => (c.features.items.length = 2), "too_few_items content.features.items"],
    ["app", (c) => (c.features.items[0].icon = "time"), "unsupported_field content.features.items.0.icon"],
    ["app", (c) => delete c.contacts.email, "missing_contact content.contacts.email"],
    ["app", (c) => (c.contacts.delivery = { endpoint: "http://example.com" }), "invalid_field content.contacts.delivery.endpoint"],
    ["app", (c) => (c.formats.items[1].id = "pdf"), "duplicate_id content.formats.items.1.id"],
    ["app", (c) => c.start.images.push(c.start.images[0]), "too_many_images content.start.images"],
    ["cleaning", (c) => (c.why.items[0].icon = "rocket"), "invalid_field content.why.items.0.icon"],
    ["cleaning", (c) => c.plans.items.push({ ...c.plans.items[0], id: "a" }, { ...c.plans.items[0], id: "b" }), "invalid_field content.plans.items"],
    ["pottery", (c) => (c.numbers.items.length = 1), "too_few_items content.numbers.items"],
    ["pottery", (c) => (c.prices.items[0].action.target.sectionId = "gone"), "missing_section content.prices.items.0.action.target.sectionId"],
  ])
    assert.ok(issues(name, edit).includes(issue), issue + " / " + issues(name, edit))
})

test("a review needs a link to the original", () => {
  const doc = parseProject(JSON.parse(read("coffee")))
  const review = { id: "a", author: "Имя", text: "Текст", rating: 5 }
  const add = (source) =>
    applyChange(doc, {
      type: "add",
      id: "reviews",
      variant: "reviews-01",
      content: { title: "Отзывы", reviews: [{ ...review, ...source }] },
    }).ok
  assert.equal(add({}), false)
  assert.equal(add({ source: { label: "Сайт", href: "/reviews" } }), false)
  assert.equal(add({ source: { label: "Карты", href: "https://example.com/1" } }), true)
})

test("a hero is replaced only when the photo and buttons fit", () => {
  const coffee = parseProject(JSON.parse(read("coffee")))
  const result = applyChange(coffee, { type: "replace", id: "start", variant: "hero-02" })
  assert.deepEqual(result.issues.map((i) => i.path), ["content.start.secondary"])
  const clinic = parseProject(JSON.parse(read("clinic")))
  assert.equal(applyChange(clinic, { type: "replace", id: "start", variant: "hero-15" }).ok, true)
  assert.deepEqual(listVariants("hero").map((v) => v.id), ["hero-01", "hero-02", "hero-15", "hero-16", "hero-17", "hero-18"])
})

test("opening hours follow the time zone of the place", () => {
  const hours = [
    { days: [1, 2, 3, 4, 7], open: "09:00", close: "23:00" },
    { days: [5, 6], open: "09:00", close: "02:00" },
  ]
  const at = (utc, list = hours, zone = "Europe/Moscow") =>
    openStatus(list, zone, new Date(utc))
  // Moscow is UTC+3. 23 December 2026 is a Wednesday.
  assert.deepEqual(at("2026-12-23T06:00:00Z"), { open: true, until: "23:00", allDay: false })
  assert.deepEqual(at("2026-12-23T05:59:00Z"), { open: false, weekday: 3, time: "09:00" })
  assert.deepEqual(at("2026-12-23T20:00:00Z"), { open: false, weekday: 4, time: "09:00" })
  // Friday night goes on after midnight, Sunday morning too.
  assert.equal(at("2026-12-25T22:30:00Z").until, "02:00")
  assert.equal(at("2026-12-26T22:59:00Z").open, true)
  assert.deepEqual(at("2026-12-26T23:00:00Z"), { open: false, weekday: 7, time: "09:00" })
  // Sunday to Monday across the end of the week.
  const late = [{ days: [7], open: "20:00", close: "03:00" }]
  assert.equal(at("2026-12-27T23:30:00Z", late).open, true)
  assert.deepEqual(at("2026-12-28T00:00:00Z", late), { open: false, weekday: 7, time: "20:00" })
  assert.equal(at("2026-12-23T06:00:00Z", hours, "America/New_York").open, false)
  assert.equal(at("2026-12-23T00:00:00Z", [{ days: [3], open: "00:00", close: "00:00" }]).allDay, true)
  assert.deepEqual(at("2026-12-23T00:00:00Z", []), { open: false, weekday: undefined, time: undefined })
  const ru = ["пн", "вт", "ср", "чт", "пт", "сб", "вс"]
  assert.equal(formatDays([5, 1, 2, 3, 4], ru), "пн–пт")
  assert.equal(formatDays([6, 7], ru), "сб, вс")
  assert.equal(formatDays([1, 2, 3, 4, 7], ru), "пн–чт, вс")
})

test("the background of a section is set and removed", () => {
  const doc = parseProject(JSON.parse(read("app")))
  const tone = (d, id) => d.pages[0].sections.find((item) => item.id === id).tone
  const on = applyChange(doc, { type: "tone", id: "plans", tone: "muted" })
  assert.equal(tone(on.value, "plans"), "muted")
  assert.equal(tone(doc, "plans"), undefined)
  const off = applyChange(on.value, { type: "tone", id: "plans" })
  assert.deepEqual(off.value, doc)
  assert.equal(applyChange(doc, { type: "tone", id: "plans", tone: "red" }).ok, false)
})

test("layouts of one category swap only when the content fits", () => {
  const app = parseProject(JSON.parse(read("app")))
  const wrong = applyChange(app, { type: "replace", id: "features", variant: "benefits-01" })
  assert.equal(wrong.ok, false)
  assert.equal(wrong.issues[0].path, "content.features.items.0.image")
  assert.equal(applyChange(app, { type: "replace", id: "faq", variant: "faq-01" }).ok, false)
  const pottery = parseProject(JSON.parse(read("pottery")))
  assert.equal(applyChange(pottery, { type: "replace", id: "faq", variant: "faq-01" }).ok, true)
  assert.equal(applyChange(pottery, { type: "replace", id: "start", variant: "hero-16" }).ok, true)
})
