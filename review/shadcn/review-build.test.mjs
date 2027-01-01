import assert from "node:assert/strict"
import { mkdir, mkdtemp, rm, writeFile } from "node:fs/promises"
import { createRequire } from "node:module"
import { tmpdir } from "node:os"
import path from "node:path"
import test from "node:test"

const require = createRequire(import.meta.url)
const { GET } = require("tsx/cjs/api").require("../../app/review/api/route.ts", import.meta.url)
const drafts = require("../../registry.drafts.json").items

test("review loads draft manifests and checks both install files independently of browser results", async (t) => {
  const cwd = process.cwd()
  const env = process.env.NODE_ENV
  const root = await mkdtemp(path.join(tmpdir(), "review-files-"))
  t.after(async () => {
    process.chdir(cwd)
    if (env === undefined) delete process.env.NODE_ENV
    else process.env.NODE_ENV = env
    await rm(root, { recursive: true, force: true })
  })
  const pair = drafts.find((item) => drafts.some((variant) => variant.name === item.name + "-css"))
  assert.ok(pair)
  const slug = pair.name
  const variant = slug + "-css"
  const put = async (file, content) => {
    const target = path.join(root, file)
    await mkdir(path.dirname(target), { recursive: true })
    await writeFile(target, content)
  }
  await put("review/decisions.json", JSON.stringify({ items: {} }))
  await put(`review/manifests/${slug}.json`, JSON.stringify({ jsAfter: 0 }))
  for (const item of drafts.filter((entry) => [slug, variant].includes(entry.name))) {
    const files = item.files.map(({path}) => ({path, content: "same"}))
    for (const file of files) await put(file.path, file.content)
    await put(`public/r-drafts/${item.name}.json`, JSON.stringify({name:item.name,files}))
  }
  process.chdir(root)
  const request = new Request(`http://localhost/review/api?slug=${slug}`)
  process.env.NODE_ENV = "production"
  assert.equal((await GET(request)).status, 404)
  process.env.NODE_ENV = "development"
  const read = async () => (await GET(request)).json()
  const data = await read()
  assert.equal(data.manifests[slug].jsAfter, 0)
  assert.deepEqual(data.results, {})
  assert.deepEqual(data.builds.map(build => build.status), ["current", "current"])
  await put(pair.files[0].path, "changed")
  await rm(path.join(root, `public/r-drafts/${variant}.json`))
  const changed = await read()
  assert.equal(changed.builds.find(build => build.name === slug).status, "stale")
  assert.equal(changed.builds.find(build => build.name === variant).status, "unavailable")
})
