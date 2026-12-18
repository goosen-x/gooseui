import assert from "node:assert/strict"
import test from "node:test"
import { mkdtempSync, rmSync } from "node:fs"
import { tmpdir } from "node:os"
import { join } from "node:path"

const state = await import("./state.mjs").catch(() => ({}))

test("an incomplete CLI receipt requires the exact account, library, component and published code", () => {
  const entry = { slug: "timeline", remoteSlug: "gooseui-timeline", componentRef: "component:29162" }
  const component = { id: 29162, ref: "component:29162", slug: "gooseui-timeline", status: "published",
    scope: { slug: "goosen-x" }, library: { slug: "gooseui" } }
  assert.equal(state.verifyPublishedIdentity(component, entry, "new code", "new code").component_id, 29162)
  for (const changed of [{ id: 1, ref: "component:1" }, { slug: "another" },
    { library: { slug: "another" } }, { scope: { slug: "another" } }, { status: "draft" }]) {
    assert.throws(() => state.verifyPublishedIdentity({ ...component, ...changed }, entry, "new code", "new code"))
  }
  assert.throws(() => state.verifyPublishedIdentity(component, entry, "old code", "new code"))
})

test("new source cannot inherit visual approval from the previous revision", () => {
  assert.equal(typeof state.preparingState, "function", "publication state safety is missing")
  const previous = { sourceHash: "old", visualApproved: true, approvedSourceHash: "old", draftRef: "draft:same" }
  const next = state.preparingState(previous, { sourceHash: "new" })
  assert.equal(next.draftRef, "draft:same")
  assert.equal(next.visualApproved, false)
  assert.equal(next.approvedSourceHash, null)
  assert.equal(state.canPublish(next, { sourceHash: "new" }), false)
})

test("only an approval bound to the exact staged source permits publication", () => {
  assert.equal(typeof state.canPublish, "function", "publication state safety is missing")
  const approved = { sourceHash: "same", visualApproved: true, approvedSourceHash: "same", draftRef: "draft:same" }
  assert.equal(state.canPublish(approved, { sourceHash: "same" }), true)
  assert.equal(state.canPublish({ ...approved, approvedSourceHash: "different" }, { sourceHash: "same" }), false)
  assert.equal(state.canPublish({ ...approved, draftRef: null }, { sourceHash: "same" }), false)
  assert.equal(state.canPublish({ ...approved, phase: "blocked_external" }, { sourceHash: "same" }), false)
})

test("a second publication runner cannot overwrite the active runner's ledger", () => {
  assert.equal(typeof state.acquirePublicationLock, "function", "exclusive runner locking is missing")
  const dir = mkdtempSync(join(tmpdir(), "goose-publication-lock-"))
  try {
    const file = join(dir, "runner.lock")
    const release = state.acquirePublicationLock(file)
    assert.throws(() => state.acquirePublicationLock(file), /already running/)
    release()
    const releaseAgain = state.acquirePublicationLock(file)
    releaseAgain()
  } finally { rmSync(dir, { recursive: true, force: true }) }
})
