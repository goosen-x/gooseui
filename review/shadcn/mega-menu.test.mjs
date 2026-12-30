import assert from "node:assert/strict"
import test from "node:test"
import { withFixture } from "./browser-fixture.mjs"

const fixture = `import { MegaMenu } from "./registry/gooseui/ui/mega-menu";
const categories = ["One", "Two"].map(label => ({ id: label, label, links: [{ label: label + " link", href: "#" + label }] }));
function Fixture(){return <><MegaMenu categories={categories} layout="columns" openDelay={50} closeDelay={200} aimDelay={50} /><p style={{marginTop:"25rem"}}>Outside</p></>}`

// What a visitor sees: the opacity of the element with all its parents, 0 while it is hidden
const watch = (page, act, ms) => page.evaluate(() => {
  const seen = node => { let value = getComputedStyle(node).visibility === "visible" ? 1 : 0; for (let n = node; n; n = n.parentElement) value *= +getComputedStyle(n).opacity; return value }
  window.frames_ = []
  const tick = () => { window.frames_.push([".gm-cats", ".gm-sub:has([href='#One'])", ".gm-sub:has([href='#Two'])"].map(name => seen(document.querySelector(name)))); window.raf_ = requestAnimationFrame(tick) }
  tick()
}).then(act).then(() => page.waitForTimeout(ms)).then(() => page.evaluate(() => { cancelAnimationFrame(window.raf_); return window.frames_ }))
const between = (frames, column) => frames.filter(frame => frame[column] > 0.02 && frame[column] < 0.98).length

test("MegaMenu fades in together with its links and keeps the category while it closes", async () => {
  await withFixture(fixture, async page => {
    const opening = await watch(page, () => page.locator("summary").first().hover(), 500)
    assert.ok(between(opening, 0) >= 3, "the panel fades in, it does not pop up at the end")
    assert.ok(opening.every(([list, one]) => Math.abs(list - one) < 0.02), "the links appear with the panel, not after it")
    await page.locator(".gm-row").nth(0).hover()
    const moving = await watch(page, () => page.locator(".gm-row").nth(1).hover(), 500)
    assert.ok(between(moving, 1) >= 2 && between(moving, 2) >= 3, "the old links fade out, the new ones fade in")
    const leaving = await watch(page, () => page.getByText("Outside").hover(), 600)
    assert.ok(leaving.every(frame => frame[1] === 0), "the first category does not flash while the menu closes")
    assert.equal(leaving.at(-1)[0], 0)
  }, { motion: true })
})
