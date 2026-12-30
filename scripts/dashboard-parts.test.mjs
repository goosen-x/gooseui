// Server markup of Status Headline, Attention List, Stat Card and Sparkline in both React
// variants, with the values that real data brings.
import assert from "node:assert/strict"
import { createRequire } from "node:module"
import test from "node:test"

const require = createRequire(import.meta.url)
// A class of a CSS Module is its own name here
require.extensions[".css"] = (module) => {
  module.exports = { __esModule: true, default: new Proxy({}, { get: (_, name) => name }) }
}
const { createElement: h, Fragment } = require("react")
const { renderToStaticMarkup: html } = require("react-dom/server")

const text = (node) => html(node).replace(/<[^>]+>/g, "")
const variants = {
  Tailwind: (slug) => require(`../registry/gooseui/ui/${slug}.tsx`),
  "CSS Modules": (slug) => require(`../registry/gooseui/css/${slug}/${slug}.tsx`),
}

for (const [name, load] of Object.entries(variants)) {
  const { AttentionItem, AttentionList } = load("attention-list")
  const { Sparkline } = load("sparkline")
  const { StatCard } = load("stat-card")
  const { StatusHeadline } = load("status-headline")
  const card = (props) => text(h(StatCard, { label: "Orders", ...props }))

  test(`${name}: limit counts the rows of a fragment`, () => {
    const rows = h(Fragment, null, ...["One", "Two", "Three"].map((title) => h(AttentionItem, { title })))
    assert.match(text(h(AttentionList, { limit: 1 }, rows)), /One.*Show 2 more.*Two.*Three/)
    for (const limit of [undefined, -1, Number.NaN, 3])
      assert.doesNotMatch(text(h(AttentionList, { limit }, rows)), /more/)
    assert.equal(html(h(AttentionList, null, [], null, h(Fragment))), "")
  })

  test(`${name}: the word of the tone belongs to the link`, () => {
    const link = (props, child) => {
      const row = html(h(AttentionItem, { tone: "danger", ...props }, child))
      return /<a[^>]*>(.*?)<\/a>/.exec(row)[1].replace(/<[^>]+>/g, "")
    }
    assert.equal(link({ title: "Late", href: "#" }), "Urgent: Late")
    assert.equal(link({ asChild: true }, h("a", { href: "#" }, "Late")), "Urgent: Late")
    const NavLink = ({ children, ...props }) => h("a", props, children({ isActive: true }))
    assert.equal(link({ asChild: true }, h(NavLink, { href: "#" }, ({ isActive }) => `Late ${isActive}`)), "Late true")
    assert.equal(text(h(AttentionItem, { title: "Late", toneLabel: "" })), "Late")
    assert.equal(text(h(StatusHeadline, { tone: "success", title: "Fine", toneLabel: "" })), "Fine")
  })

  test(`${name}: an empty value is not a zero`, () => {
    for (const value of [undefined, null, "", false, Number.NaN, 1 / 0])
      assert.equal(card({ value }), "OrdersNo data")
    assert.equal(card({ value: 0, chart: 0 }), "Orders0")
    assert.equal(card({ value: -1284 }), "Orders−1,284")
  })

  test(`${name}: a change shows where the number went`, () => {
    // Before the sign Hebrew has an invisible mark
    const hebrew = new Intl.NumberFormat("he", { signDisplay: "exceptZero" }).format(3)
    for (const change of [3, "+3 orders", hebrew])
      assert.match(html(h(StatCard, { label: "Orders", value: 5, change })), /[" ]-rotate-45|data-step="1"/)
    for (const change of ["", "–", "-", Number.NaN, 1 / 0]) assert.equal(card({ value: 5, change }), "Orders5")
  })

  test(`${name}: a number that is not finite is a gap of the line`, () => {
    const points = (...values) => values.map((value, i) => ({ label: `d${i}`, value }))
    const line = html(h(Sparkline, { label: "Share", points: points(3, Number.NaN, 4, 1 / 0, 5, -6) }))
    assert.doesNotMatch(line, /NaN|Infinity/)
    assert.equal(/ d="([^"]*)"/.exec(line)[1].match(/M/g).length, 3)
    assert.match(line, /Share: first 3 \(d0\), last −6 \(d5\)/)
    assert.equal(text(h(Sparkline, { label: "Share", points: points(Number.NaN) })), "Share: No data")
  })
}
