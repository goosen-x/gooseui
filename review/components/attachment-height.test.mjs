import assert from "node:assert/strict"
import test from "node:test"
import { chromium } from "playwright-core"

test("attachment comment height interpolates on remove and restore and respects reduced motion", async () => {
  const browser = await chromium.launch({ channel: "chrome", headless: true })
  try {
    const page = await browser.newPage({ viewport: { width: 1100, height: 900 } })
    await page.goto(`${process.env.CHECK_BASE_URL ?? "http://localhost:3000"}/ru/docs/components/attachment`)
    await page.waitForLoadState("networkidle")
    const card = page.locator("[data-attachment-comment]")
    const height = () => card.evaluate(el => el.getBoundingClientRect().height)
    const sample = () => card.evaluate(el => new Promise(resolve => {
      const heights = []
      const start = performance.now()
      const frame = () => {
        heights.push(el.getBoundingClientRect().height)
        if (performance.now() - start < 500) requestAnimationFrame(frame)
        else resolve(heights)
      }
      requestAnimationFrame(frame)
    }))

    const expanded = await height()
    await card.getByRole("button", { name: "Удалить вложение" }).click()
    const shrinking = await sample()
    const collapsed = await height()
    assert.ok(collapsed < expanded, "removing the file makes the comment shorter")
    assert.ok(shrinking.some(h => h < expanded - 0.2 && h > collapsed + 0.2), "removal includes intermediate heights")
    assert.ok(new Set(shrinking.map(h => h.toFixed(2))).size > 4, "height shrinks smoothly across several frames")

    await card.getByRole("button", { name: "Вернуть файл" }).click()
    const growing = await sample()
    assert.ok(growing.some(h => h > collapsed + 0.2 && h < expanded - 0.2), "restoration includes intermediate heights")
    assert.ok(Math.abs(await height() - expanded) < 1, "restoration returns to its natural height")

    await page.emulateMedia({ reducedMotion: "reduce" })
    await card.getByRole("button", { name: "Удалить вложение" }).click()
    assert.ok(Math.abs(await height() - collapsed) < 1, "reduced motion applies the final height immediately")
    assert.equal(await card.evaluate(el => el.getAnimations().filter(a => a.effect?.getKeyframes().some(f => "height" in f)).length), 0)
  } finally {
    await browser.close()
  }
})
