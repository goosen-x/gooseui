import assert from "node:assert/strict"
import { createRequire } from "node:module"
import { readFile } from "node:fs/promises"
import { dirname, join } from "node:path"
import test from "node:test"

const require = createRequire(import.meta.url)
const esbuild = createRequire(join(dirname(require.resolve("tsx/package.json")), "index.js"))("esbuild")
const source = await readFile(new URL("../../lib/baseline.ts", import.meta.url), "utf8")
const { code } = await esbuild.transform(source, { loader: "ts", format: "esm" })
const { getBaselineStatus } = await import(`data:text/javascript;base64,${Buffer.from(code).toString("base64")}`)

test("baseline requests deduplicate while successful results expire and bypass a second stale cache", async t => {
  const originalFetch = globalThis.fetch
  const originalNow = Date.now
  t.after(() => { globalThis.fetch = originalFetch; Date.now = originalNow })
  let now = 100000
  Date.now = () => now
  const options = []
  globalThis.fetch = async (_url, init) => {
    options.push(init)
    return { ok: true, json: async () => ({ name: "Example", baseline: options.length === 1 ? { status: "limited" } : { status: "newly", low_date: "2026-12-08" } }) }
  }
  const first = getBaselineStatus("expiry-test")
  assert.equal(first, getBaselineStatus("expiry-test"))
  assert.equal((await first).status, "limited")
  assert.equal((await getBaselineStatus("expiry-test")).status, "limited")
  assert.equal(options.length, 1)
  now += 60 * 60 * 1000 + 1
  const fresh = await getBaselineStatus("expiry-test")
  assert.equal(fresh.status, "newly", "A long-running dev server must refresh successful feature results")
  assert.equal(fresh.year, 2026)
  assert.equal(options.length, 2)
  assert.ok(options.every(option => option.cache === "no-store"), "The memory TTL must not sit in front of another stale persistent fetch cache")
})

test("missing baseline data is retried rather than cached as a permanent status", async t => {
  const originalFetch = globalThis.fetch
  t.after(() => { globalThis.fetch = originalFetch })
  let calls = 0
  globalThis.fetch = async () => ({ ok: true, json: async () => ({ name: "Example", baseline: ++calls === 1 ? null : { status: "newly", low_date: "2026-12-08" } }) })
  assert.equal((await getBaselineStatus("retry-test")).status, "no_data")
  assert.equal((await getBaselineStatus("retry-test")).status, "newly")
  assert.equal(calls, 2)
})

test("a timed-out Baseline request returns no data without a console error", async t => {
  t.mock.method(globalThis, "fetch", async () => {
    throw new DOMException("The operation was aborted due to timeout", "TimeoutError")
  })
  const error = t.mock.method(console, "error", () => {})
  const warn = t.mock.method(console, "warn", () => {})

  assert.equal((await getBaselineStatus("timeout-test")).status, "no_data")
  assert.equal(error.mock.callCount(), 0)
  assert.equal(warn.mock.callCount(), 0)
})
