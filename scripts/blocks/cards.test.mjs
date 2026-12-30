import assert from "node:assert/strict"
import { readdirSync } from "node:fs"
import test from "node:test"
import { BLOCK_ITEMS } from "../../lib/config/blocks-registry.ts"

test("every block has a light and a dark picture for its card", () => {
  const expected = BLOCK_ITEMS.filter((b) => b.blockId && !b.isComingSoon)
    .flatMap((b) => [`${b.blockId}.webp`, `${b.blockId}-dark.webp`])
    .sort()
  assert.deepEqual(
    readdirSync("public/blocks/cards").sort(),
    expected,
    "run scripts/block-cards.mjs, see its first lines",
  )
})
