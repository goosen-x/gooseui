import assert from "node:assert/strict"
import { readFileSync, readdirSync } from "node:fs"
import test from "node:test"
import { createCore, localCatalog } from "../../lib/builder/core.ts"
const core = createCore(localCatalog)
const sample = (name) =>
  core.parseProject(
    JSON.parse(
      readFileSync("examples/presets/" + name + ".gooseui.json", "utf8"),
    ),
  )
const fresh = () => core.createProject("local-business", "ru")
const phone = "+7 (495) 123-45-67"
const href = "tel:+74951234567"
test("company edits cover header, calls, footer and address, preserving prose", () => {
  const doc = sample("clinic")
  const old = core.company(doc)
  const link = {
    label: "Позвонить",
    target: { href: doc.content.top.phone.href },
  }
  doc.content.start.action = link
  doc.content.bottom.phone = structuredClone(doc.content.top.phone)
  const result = core.applyChange(doc, {
    type: "company",
    values: { name: "Лето", phone, address: "Улица Лета, 3" },
  })
  assert(result.ok)
  const { top, start, bottom, place } = result.value.content
  assert.equal(top.brand.name, "Лето")
  assert.equal(result.value.pages[0].title, "Лето — стоматология в Москве")
  assert.deepEqual(top.phone, { label: phone, href })
  assert.deepEqual(bottom.phone, top.phone)
  assert.deepEqual(place.places[0].phone, top.phone)
  assert.equal(place.places[0].address, "Улица Лета, 3")
  assert.equal(bottom.address, place.places[0].address)
  assert.equal(start.action.label, "Позвонить")
  assert.equal(start.action.target.href, href)
  assert.equal(core.company(doc).name, old.name)
  assert.equal(
    core.company(core.parseProject(JSON.parse(JSON.stringify(result.value))))
      .phone,
    phone,
  )
  assert.equal(
    core.applyChange(result.value, {
      type: "company",
      values: core.company(result.value),
    }).changed,
    false,
  )
})
test("independent branches, email links and atomic failures", () => {
  const doc = sample("coffee")
  const branch = doc.content.places.places[1]
  branch.phone = { label: "Другой филиал", href: "tel:+78121111111" }
  const result = core.applyChange(doc, { type: "company", values: { phone } })
  assert(result.ok)
  assert.deepEqual(result.value.content.places.places[1], branch)
  assert.equal(result.value.content.bottom.phone.href, href)
  assert.equal(core.company(doc).address, undefined)
  const cleaning = sample("cleaning")
  const ok = core.applyChange(cleaning, {
    type: "company",
    values: { phone, email: "info@gooseui.pro" },
  })
  assert(ok.ok)
  assert.equal(ok.value.content.contacts.details[0].href, href)
  assert.equal(
    ok.value.content.contacts.details[1].href,
    "mailto:info@gooseui.pro",
  )
  for (const values of [
    { phone: "x", name: "Проверка" },
    { email: "bad" },
    { href: "/" },
  ]) {
    const bad = core.applyChange(doc, { type: "company", values })
    assert(!bad.ok)
    assert.equal(bad.value, doc)
  }
})
test("compatible, stable and reversible recommendations for the whole catalog", () => {
  for (const file of readdirSync("examples/presets")) {
    const doc = sample(file.split(".")[0])
    const before = structuredClone(doc)
    const layouts = core.recommend(doc, 390)
    assert.equal(layouts.length, doc.pages[0].sections.length)
    const changed = core.applyChange(doc, { type: "auto", width: 390 })
    assert(changed.ok)
    assert.deepEqual(doc, before)
    assert.deepEqual(changed.value.content, doc.content)
    assert.deepEqual(
      changed.value.pages[0].sections.map((s) => s.variant),
      layouts.map((l) => l.variant),
    )
    assert.equal(
      core.applyChange(changed.value, { type: "auto", width: 390 }).changed,
      false,
    )
    assert.deepEqual(core.validateSite(changed.value), [])
  }
})
test("recommendations use the width, copy length, images and allowed catalog", () => {
  const doc = fresh()
  const pick = (width) =>
    core.recommend(doc, width).find((s) => s.id === "services")
  assert.notEqual(pick(390).variant, pick(1280).variant)
  doc.content.services.items[0].description = "Длинное описание ".repeat(20)
  assert.notEqual(pick(1280).variant, "benefits-01")
  doc.content.services.image = { src: "/image.jpg", alt: "" }
  doc.pages[0].sections[2].variant = "benefits-04"
  assert.equal(pick(390).variant, "benefits-04")
  const restricted = createCore({
    ...localCatalog,
    variants: localCatalog.variants.filter((v) => v.id !== "benefits-03"),
  })
  assert(
    !restricted
      .recommend(fresh(), 390)
      .some((s) => s.variant === "benefits-03"),
  )
  assert(
    !restricted.applyChange(fresh(), {
      type: "auto",
      id: "missing",
      width: 390,
    }).ok,
  )
})
test("release audit locates broken destinations, missing integrations, orphan data and conflicting phone labels", () => {
  const doc = sample("clinic")
  doc.content.start.action.target = { href: "/#gone" }
  doc.content.top.phone.label = phone
  doc.content.top.signIn = { label: "Вход", href: "/login" }
  doc.content.orphan = { title: "private" }
  const issues = core.audit(doc)
  for (const [code, path] of [
    ["missing_section", "content.start.action.target.href"],
    ["unresolved_page", "content.top.signIn.href"],
    ["phone_mismatch", "content.top.phone.label"],
    ["demo_form", "content.contacts.delivery"],
    ["unused_content", "content.orphan"],
  ])
    assert(
      issues.some((i) => i.code === code && i.path === path),
      code,
    )
  assert(!JSON.stringify(issues).includes("private"))
  assert(
    core
      .audit({ ...doc, schemaVersion: 9 })
      .some((i) => i.code === "unsupported_version"),
  )
  const valid = fresh()
  valid.content.top.brand.name =
    valid.pages[0].title =
    valid.content.bottom.note =
      "Лето"
  valid.content.start.action.target = { href }
  assert.deepEqual(core.audit(valid), [])
})

test("new company details fit a minimal site and keep both labels and destinations in sync", () => {
  const input = fresh()
  const values = {
    name: "Лето",
    phone,
    address: "Новая, 12",
    email: "contact@gooseui.pro",
  }
  const first = core.applyChange(input, { type: "company", values })
  assert(first.ok)
  assert.deepEqual(core.company(first.value), values)
  assert.equal(first.value.pages[0].sections.at(-1).variant, "footer-04")
  assert.deepEqual(core.audit(first.value), [])
  const changed = core.applyChange(first.value, {
    type: "company",
    values: { email: "hello@gooseui.pro" },
  })
  assert.equal(changed.value.content.bottom.legal[0].label, "hello@gooseui.pro")
  assert.equal(
    changed.value.content.bottom.legal[0].target.href,
    "mailto:hello@gooseui.pro",
  )
  const limited = createCore({
    ...localCatalog,
    variants: localCatalog.variants.filter((v) => v.id !== "footer-04"),
  })
  const refused = limited.applyChange(input, { type: "company", values })
  assert(!refused.ok)
  assert.equal(refused.value, input)
})
