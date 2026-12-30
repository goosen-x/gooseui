import test from "node:test"
import assert from "node:assert/strict"
import { join } from "node:path"
import {
  existsSync,
  mkdirSync,
  readFileSync,
  writeFileSync,
  symlinkSync,
  readdirSync,
} from "node:fs"
import { spawn } from "node:child_process"
import { once } from "node:events"
import { cli, temp, entry } from "./helpers.mjs"

test("preview leaves nothing behind and create never clobbers files", (t) => {
  const d = temp(t),
    dir = join(d, "Моя клиника"),
    file = join(dir, "gooseui.project.json")
  cli(2, "create", dir, "--locale", "de")
  cli(1, "create", dir, "--preset", "other")
  cli(0, "create", dir, "--dry-run")
  assert(!existsSync(dir))
  cli(0, "create", dir, "--preset", "local-business", "--locale", "ru")
  const before = readFileSync(file, "utf8")
  cli(3, "create", dir)
  cli(1, "check", "--release", "--project", file)
  assert.equal(readFileSync(file, "utf8"), before)
  const link = join(d, "shortcut")
  symlinkSync(dir, link)
  cli(3, "create", join(link, "new"))
  assert.deepEqual(readdirSync(dir), ["gooseui.project.json"])
  writeFileSync(join(d, "mine"), "keep")
  cli(3, "create", d)
})
test("only one creator wins", async (t) => {
  const dir = join(temp(t), "parallel")
  const statuses = await Promise.all(
    [1, 2].map(async () => {
      const p = spawn(process.execPath, [...entry, "create", dir], {
        stdio: "ignore",
      })
      return (await once(p, "exit"))[0]
    }),
  )
  assert.deepEqual(statuses.sort(), [0, 3])
  cli(0, "check", "--project", join(dir, "gooseui.project.json"))
})
test("stale writes and failed verification leave the original intact", async (t) => {
  const { saveProject } = await import("../../lib/cli/project-file.ts")
  const dir = temp(t),
    file = join(dir, "doc.json")
  writeFileSync(file, "new")
  await assert.rejects(saveProject(file, "old", "{}", () => {}))
  await assert.rejects(
    saveProject(file, "new", "{}", () => {
      throw Error("invalid")
    }),
  )
  assert.equal(readFileSync(file, "utf8"), "new")
  assert.deepEqual(readdirSync(dir), ["doc.json"])
})
test("an interrupted write cleans up its own temp file", async (t) => {
  const { saveProject } = await import("../../lib/cli/project-file.ts")
  const dir = temp(t),
    file = join(dir, "doc.json")
  writeFileSync(file, "original")
  // Node streams the iterable in chunks to the newly opened file.
  const broken = (async function* () {
    yield "partial"
    throw new Error("ENOSPC")
  })()
  await assert.rejects(
    saveProject(file, "original", broken, () => {}),
    /ENOSPC/,
  )
  assert.deepEqual(readdirSync(dir), ["doc.json"])
  assert.equal(readFileSync(file, "utf8"), "original")
})
