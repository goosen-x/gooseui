import assert from "node:assert/strict"
import test from "node:test"
import { createRequire } from "node:module"

const require = createRequire(import.meta.url)
const React = require("react")
const { renderToReadableStream } = require("react-dom/server")
const { Slot } = require("../lib/slot.tsx")

const h = React.createElement
const link = h("a", { href: "/docs", className: "own" }, "Docs")
// The shape a Client Component receives for an element rendered by a Server Component
const lazy = (payload) => ({ $$typeof: Symbol.for("react.lazy"), _payload: payload, _init: () => {} })

async function html(node) {
  const stream = await renderToReadableStream(node)
  await stream.allReady
  return new Response(stream).text()
}

test("Slot renders a child that arrives as a lazy reference", async () => {
  const expected = '<a class="btn own" href="/docs">Docs</a>'
  const later = new Promise((resolve) => setTimeout(() => resolve(link), 10))
  for (const child of [link, lazy(Promise.resolve(link)), lazy(later)]) {
    const out = await html(h(React.Suspense, null, h(Slot, { className: "btn" }, child)))
    assert(out.replace(/ href="\/docs" class="btn own"/, ' class="btn own" href="/docs"').includes(expected), out)
  }
})

test("Slot still renders nothing without an element", async () => {
  assert.equal(await html(h(Slot, null, null)), "")
  assert.equal(await html(h(Slot, null, "text")), "")
})
