// Splits the browser checks between CI jobs, and inside a job between pages of one browser.
//   SHARD=2/3  the second of three parts; the parts together cover the whole list (default 1/1)
//   PAGES=2    how many components are checked at once
import assert from "node:assert/strict"

const [part, parts] = (process.env.SHARD || "1/1").split("/").map(Number)
assert(part >= 1 && part <= parts, `Bad SHARD=${process.env.SHARD}, expected for example 2/3`)

/** Checks that are not about one component run once, in the first part. */
export const firstShard = part === 1

export const shard = (items) => items.filter((_, i) => i % parts === part - 1)

/** Several copies of a loop that take items from one shared queue (an iterator). */
export const inParallel = (loop) =>
  Promise.all(Array.from({ length: Number(process.env.PAGES || 2) }, loop))
