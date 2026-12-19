// node scripts/check-compare-slider.mjs <docs origin> [Denta URL] (requires Chrome)
import assert from "node:assert/strict"
import { chromium } from "playwright-core"

const base = process.argv[2] ?? "http://localhost:3000"
const browser = await chromium.launch({ channel: "chrome" })
try {
  const page = await browser.newPage({
    hasTouch: true,
    viewport: { width: 1440, height: 960 },
    reducedMotion: "no-preference",
  })
  page.setDefaultTimeout(10000)
  const cdp = await page.context().newCDPSession(page)
  const sliders = page.locator('[data-slot="compare-slider"][data-ready]')
  const docs = new URL("/docs/components/compare-slider", base)
  await page.goto(docs.href)
  await sliders.nth(3).waitFor()

  async function check(root, touch) {
    await root.evaluate((el) =>
      el.scrollIntoView({ block: "center", behavior: "instant" }),
    )
    const input = root.locator("input[type=range]")
    const box = await input.boundingBox()
    const vertical =
      (await input.getAttribute("aria-orientation")) === "vertical"
    const point = (fraction) => ({
      x: box.x + box.width * (vertical ? 0.5 : fraction),
      y: box.y + box.height * (vertical ? fraction : 0.5),
    })
    const finger = (type, fraction) =>
      cdp.send("Input.dispatchTouchEvent", {
        type,
        touchPoints: fraction == null ? [] : [point(fraction)],
      })
    const start = point(0.5)
    if (touch) await finger("touchStart", 0.5)
    else {
      await page.mouse.move(start.x, start.y)
      await page.mouse.down()
    }
    let maxError = 0
    for (const fraction of [0.61, 0.75, 0.37, 0.24]) {
      const { x, y } = point(fraction)
      if (touch) await finger("touchMove", fraction)
      else await page.mouse.move(x, y)
      // The first rendered position must match the native input without settling.
      const [value, error] = await root.evaluate(async (el) => {
        await new Promise(requestAnimationFrame)
        const range = el.querySelector('input[type="range"]')
        const handle = el.querySelector(".gooseui-compare-slider-handle")
        const r = range.getBoundingClientRect()
        const h = handle.getBoundingClientRect()
        const vertical = el.dataset.orientation === "vertical"
        const center = vertical
          ? h.top + h.height / 2 - r.top
          : h.left + h.width / 2 - r.left
        return [
          range.valueAsNumber,
          Math.abs(
            center -
              ((vertical ? r.height : r.width) * range.valueAsNumber) / 100,
          ),
        ]
      })
      assert(
        Math.abs(value - fraction * 100) < 2,
        `Native input did not move to ${fraction}: ${value}`,
      )
      maxError = Math.max(maxError, error)
      assert(
        error < 1,
        `Divider trails the input by ${error.toFixed(2)} CSS pixels`,
      )
    }
    console.log(touch ? "Touch" : "Mouse", "max error", maxError.toFixed(3))
    if (touch) await finger("touchEnd")
    else await page.mouse.up()
    await input.press(vertical ? "ArrowDown" : "ArrowRight")
    assert.equal(await root.evaluate((el) => el.getAnimations().length), 0)
  }

  for (const index of [0, 2, 3]) {
    const root = sliders.nth(index)
    await check(root, false)
    await check(root, true)
    console.log("Mouse, touch and keyboard passed", index)
  }

  const controlled = sliders.nth(3)
  const preset = page.getByRole("button", { name: "75", exact: true })
  await preset.click()
  assert.equal(await controlled.locator("input").inputValue(), "75")
  const duration = () =>
    controlled.evaluate((el) =>
      parseFloat(getComputedStyle(el).transitionDuration),
    )
  assert((await duration()) > 0, "Programmatic changes should still animate")
  await page.emulateMedia({ reducedMotion: "reduce" })
  assert.equal(await duration(), 0)
  console.log("Presets and reduced motion passed")

  if (process.argv[3]) {
    await page.emulateMedia({ reducedMotion: "no-preference" })
    await page.goto(process.argv[3])
    await page.locator("#works button.example").nth(1).click()
    const comparison = page.locator(
      "dialog[open] [data-slot=compare-slider][data-ready]",
    )
    await comparison.waitFor()
    await comparison.evaluate(async (el) => {
      await Promise.allSettled(
        el
          .closest("dialog")
          .getAnimations()
          .map((a) => a.finished),
      )
    })
    await check(comparison, false)
    await page.setViewportSize({ width: 375, height: 812 })
    await check(comparison, true)
    console.log("Denta dialog passed")
  }
} finally {
  await browser.close()
}
