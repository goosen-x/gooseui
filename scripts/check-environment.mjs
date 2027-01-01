import assert from "node:assert/strict"
import drafts from "../registry.drafts.json" with { type: "json" }

const [base, target] = process.argv.slice(2)
assert(["preview", "production"].includes(target))
const preview = target === "preview"

async function check(path, expected) {
  const res = await fetch(new URL(path, base), {
    redirect: "manual",
    signal: AbortSignal.timeout(15000),
  })
  assert.equal(res.status, expected, path)
  if (preview && expected === 200) {
    assert.match(res.headers.get("x-robots-tag") ?? "", /noindex/, path)
  }
  return res
}

await check("/api/local-pages/shop", 404)
await check("/review/api", 404)
const review = await check("/r-drafts/review.json", preview ? 200 : 404)
if (preview) {
  const snapshot = await review.json()
  assert.deepEqual(Object.keys(snapshot).sort(), ["builds", "manifests"])
  assert.deepEqual(snapshot.builds.map(({ name }) => name), drafts.items.map(({ name }) => name))
  for (const manifest of Object.values(snapshot.manifests)) {
    assert(Object.keys(manifest).every((key) => ["verdict", "jsAfter"].includes(key)))
  }
}
for (const path of [
  "/docs/blocks",
  "/ru/docs/blocks",
  "/docs/blocks/hero",
  "/ru/docs/blocks/headers/header-docs",
  "/docs/blocks/hero/hero-cover",
  "/blocks/preview/hero-15",
  "/r/hero-cover.json",
  "/blocks/presets/coffee/cup.webp",
]) {
  const page = await check(path, 200)
  await page.body?.cancel()
}
// Drafts and work in progress
for (const path of [
  "/ru/docs/blocks/all-headers",
  "/docs/blocks/headers/navigation-menu",
  "/blocks/preview/header-04",
]) {
  const page = await check(path, preview ? 200 : 404)
  await page.body?.cancel()
}
const draft = drafts.items.findLast(({ name, type }) => type === "registry:ui" && !name.endsWith("-css"))
if (draft) {
  for (const path of [`/ru/docs/components/${draft.name}`, `/r-drafts/${draft.name}.json`]) {
    const page = await check(path, preview ? 200 : 404)
    await page.body?.cancel()
  }
}
await check("/ru/sections-lab", preview ? 200 : 404)
await check("/ru/clinic-lab", preview ? 200 : 404)
await check("/ru/docs/icons", preview ? 200 : 404)
const gallery = await (await check("/ru/docs/pages", preview ? 200 : 404)).text()
for (const slug of ["shop", "dental", "bistro", "photo", "saas"]) {
  const route = "/examples/" + slug
  const site = await check(route, preview ? 200 : 404)
  if (preview) {
    assert(gallery.includes("/docs/pages/" + slug), slug)
    const detail = await check("/ru/docs/pages/" + slug, 200)
    assert((await detail.text()).includes(`src="${route}"`), route)
    assert((await site.text()).includes("/examples/_next/"), route)
    const image = await check(route + "/preview.png", 200)
    assert.equal(image.headers.get("content-type"), "image/png")
    await image.body.cancel()
  }
}
console.log(`${target} checks passed for ${base}`)
