import assert from "node:assert/strict"
import test from "node:test"
import { createCore, localCatalog } from "../../lib/builder/core.ts"
import { readDocument } from "../../lib/builder/migrations.ts"
import { nextRecord, restore, Conflict } from "../../lib/builder/storage.ts"
const project = createCore(localCatalog).createProject("local-business", "ru")
test("read only supported versions and never modify the input", () => {
  const parsed = readDocument(project)
  parsed.content.start.title = "changed"
  assert.notEqual(parsed.content.start.title, project.content.start.title)
  for (const schemaVersion of [0, 2, 100, "1"]) {
    const value = { ...project, schemaVersion }
    const initial = structuredClone(value)
    assert.throws(() => readDocument(value), /unsupported_version/)
    assert.deepEqual(value, initial)
  }
  const old = structuredClone(project)
  old.pages[0].sections[1].version = 2
  assert.throws(() => readDocument(old), /unsupported_version/)
})
test("reject broken links and invalid targets before replacing the project", () => {
  for (const target of [
    { sectionId: "gone" },
    { href: "javascript:alert(1)" },
  ]) {
    const corrupted = structuredClone(project)
    corrupted.content.start.action.target = target
    assert.throws(() => readDocument(corrupted))
    assert.throws(() => nextRecord(undefined, 0, corrupted))
  }
})
test("save by revision, preserve the last good record and reject stale writes", () => {
  const first = nextRecord(undefined, 0, project)
  const second = nextRecord(first, 1, { ...project, theme: "forest" })
  assert.equal(second.revision, 2)
  assert.deepEqual(second.previous, project)
  assert.equal(restore(second).doc.theme, "forest")
  assert.throws(() => nextRecord(second, 1, project), Conflict)
  assert.throws(() => nextRecord(undefined, 2, project), Conflict)
  const broken = { ...second, current: { ...second.current, schemaVersion: 4 } }
  assert.deepEqual(restore(broken).doc, project)
  assert.deepEqual(restore(broken).original, broken.current)
  assert.equal(restore({ ...broken, previous: null }).doc, undefined)
  assert.throws(() => nextRecord(broken, 2, project))
})
