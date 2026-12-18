import assert from "node:assert/strict"
import { createRequire } from "node:module"
import { mkdir, mkdtemp, readFile, rm, writeFile } from "node:fs/promises"
import { tmpdir } from "node:os"
import path from "node:path"
import test from "node:test"

const require = createRequire(import.meta.url)
const { POST } = require("tsx/cjs/api").require(
  "../../app/review/api/route.ts",
  import.meta.url,
)

test("saving a review preserves removed entries and overlapping reviews of other components", async (t) => {
  const cwd = process.cwd()
  const nodeEnv = process.env.NODE_ENV
  const directory = await mkdtemp(path.join(tmpdir(), "gooseui-review-"))
  t.after(async () => {
    process.chdir(cwd)
    if (nodeEnv === undefined) delete process.env.NODE_ENV
    else process.env.NODE_ENV = nodeEnv
    await rm(directory, { force: true, recursive: true })
  })

  const original = {
    comment: "Review notes",
    items: { direction: { status: "delete", comment: "Removed draft" } },
  }
  await mkdir(path.join(directory, "review"))
  const file = path.join(directory, "review", "decisions.json")
  await writeFile(file, JSON.stringify(original))
  process.chdir(directory)
  process.env.NODE_ENV = "development"

  const save = (slug, status, comment) =>
    POST(
      new Request("http://localhost/review/api", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ slug, status, comment }),
      }),
    )
  const [questionnaire, bubble] = await Promise.all([
    save("questionnaire", "revise", "Adjust spacing"),
    save("bubble", "accepted", ""),
  ])
  assert.equal(questionnaire.status, 200)
  assert.equal(bubble.status, 200)
  assert.equal((await questionnaire.json()).decisions.items.questionnaire.comment, "Adjust spacing")

  const removed = await save("direction", "accepted", "")
  assert.equal(removed.status, 400)
  assert.deepEqual(JSON.parse(await readFile(file, "utf8")), {
    comment: original.comment,
    items: {
      ...original.items,
      questionnaire: { status: "revise", comment: "Adjust spacing" },
      bubble: { status: "accepted", comment: "" },
    },
  })
})
