import assert from "node:assert/strict"
import test from "node:test"
import { runQueue } from "./queue.mjs"

test("bounded publication work runs every entry once and settles before returning", async () => {
  let active = 0, maximum = 0
  const seen = []
  await runQueue([1, 2, 3, 4, 5], async (item) => {
    active++; maximum = Math.max(maximum, active)
    await new Promise((resolve) => setTimeout(resolve, 5))
    seen.push(item); active--
  }, { concurrency: 3 })
  assert.equal(maximum, 3)
  assert.equal(active, 0)
  assert.deepEqual(seen.sort(), [1, 2, 3, 4, 5])
})

test("a quota stop prevents scheduling more work while active entries finish", async () => {
  let stopped = false
  const seen = []
  await runQueue([1, 2, 3], async (item) => { seen.push(item); stopped = true },
    { concurrency: 1, shouldStop: () => stopped })
  assert.deepEqual(seen, [1])
})

test("an operation failure waits for active work before releasing the runner", async () => {
  const finished = []
  await assert.rejects(runQueue([1, 2, 3], async (item) => {
    if (item === 1) throw new Error("Receipt verification failed")
    await new Promise((resolve) => setTimeout(resolve, 5)); finished.push(item)
  }, { concurrency: 2 }), AggregateError)
  assert.deepEqual(finished, [2])
})
