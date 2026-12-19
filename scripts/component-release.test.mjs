import assert from "node:assert/strict"
import test from "node:test"
import { createRequire } from "node:module"
import { checkCatalog, loadCatalog } from "./check-component-release.mjs"
import { verifiedPen } from "./codepen.mjs"

const require = createRequire(import.meta.url)
const { codePenPayload } = require("../components/docs/html-snippet.ts")
const catalog = loadCatalog()

test("release finds an omitted component even without navigation or exports", () => {
  const missing = { name: "test-incomplete", type: "registry:ui", files: [] }
  const issues = checkCatalog({ ...catalog, registry: [...catalog.registry, missing] })
  for (const reason of [
    "navigation",
    "test-incomplete-css:",
    "standalone HTML",
    "owner acceptance",
    "MCP",
    "catalog card",
    "EN/RU docs",
  ])
    assert(
      issues.some((issue) => issue.startsWith(missing.name) && issue.includes(reason)),
      reason,
    )
})

test("a draft with both variants needs no public Pen until promotion", () => {
  const names = new Set(["button", "button-css"])
  const pending = {
    ...catalog,
    registry: catalog.registry.filter((item) => !names.has(item.name)),
    drafts: catalog.registry.filter((item) => names.has(item.name)),
    pens: { ...catalog.pens },
  }
  delete pending.pens.button
  const issues = checkCatalog(pending)
  assert(!issues.some((s) => s.startsWith("button: missing public GooseLabs Pen")))
  assert(issues.includes("button-css: draft leaked into production"))
})

test("incomplete or unapproved published variants are rejected", () => {
  const issues = checkCatalog({
    ...catalog,
    registry: catalog.registry.filter((item) => item.name !== "button-css"),
    decisions: { ...catalog.decisions, "button-css": { status: "rejected" } },
  })
  assert(issues.includes("button-css: missing owner acceptance"))
  assert(issues.some((issue) => issue.startsWith("button-css: expected one")))
})

test("CodePen must be unique, verified, in the right profile and current", () => {
  const pens = { ...catalog.pens }
  delete pens.button
  pens.badge = pens.avatar
  pens.card = { ...pens.card, url: "https://codepen.io/other/pen/abc" }
  const snippets = { ...catalog.snippets }
  for (const [slug, field] of [
    ["input", "html"],
    ["alert", "css"],
    ["hint", "js"],
  ])
    snippets[slug] = { ...snippets[slug], [field]: snippets[slug][field] + "changed" }
  const issues = checkCatalog({ ...catalog, pens, snippets })
  assert(issues.some((m) => m.includes("duplicate Pen")))
  for (const slug of ["button", "card"])
    assert(issues.some((m) => m.startsWith(slug + ": missing public GooseLabs Pen")))
  for (const slug of ["input", "alert", "hint"])
    assert(issues.some((m) => m.startsWith(slug + ": CodePen out of date")))
})

test("recording a saved Pen requires the actual three matching editor panels", () => {
  const slug = "hint"
  const saved = { ...codePenPayload(slug, catalog.snippets[slug], false), url: catalog.pens[slug].url }
  assert.deepEqual(verifiedPen(slug, saved, catalog.pens), catalog.pens[slug])
  for (const field of ["html", "css", "js"])
    assert.throws(() => verifiedPen(slug, { ...saved, [field]: "wrong" }, catalog.pens), /differs/)
  assert.throws(
    () => verifiedPen(slug, { ...saved, url: catalog.pens.card.url }, catalog.pens),
    /Already used/,
  )
  assert.throws(
    () => verifiedPen(slug, { ...saved, url: "https://codepen.io/pen/define" }, catalog.pens),
    /Expected/,
  )
})
