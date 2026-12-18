import assert from "node:assert/strict"
import { after, before, test } from "node:test"
import { chromium } from "playwright-core"

const base = process.env.CHECK_BASE_URL ?? "http://localhost:3000"
let browser
before(async () => { browser = await chromium.launch({ channel: "chrome", headless: true }) })
after(async () => { await browser?.close() })

test("Split Button separates primary and menu actions and restores keyboard focus", async () => {
  const page = await browser.newPage()
  try {
    const response = await page.goto(`${base}/docs/components/split-button`)
    assert.equal(response.status(), 200, "draft docs must exist")
    await page.waitForLoadState("networkidle")
    const demo = page.locator("#preview").locator("..")
    await demo.getByRole("button", { name: "Save changes", exact: true }).click()
    await page.getByRole("status").filter({ hasText: "Changes saved" }).first().waitFor()
    const trigger = demo.getByRole("button", { name: "More save options" })
    await trigger.focus()
    await page.keyboard.press("ArrowDown")
    await page.getByRole("menuitem", { name: "Save as draft" }).waitFor({ state: "visible" })
    await page.waitForFunction(() => document.activeElement?.getAttribute("role") === "menuitem" && document.activeElement?.textContent === "Save as draft")
    await page.keyboard.press("Escape")
    assert.equal(await trigger.evaluate(el => el === document.activeElement), true)
    await trigger.click()
    await page.getByRole("menuitem", { name: "Save as draft" }).click()
    await demo.getByRole("status").filter({ hasText: "Draft saved" }).waitFor()
    assert.equal(await demo.getByRole("button", { name: "Save changes", exact: true }).getAttribute("type"), "button")
  } finally { await page.close() }
})

test("Weekly Hours preserves closed days, validates times and resets with its form", async () => {
  const page = await browser.newPage()
  try {
    const response = await page.goto(`${base}/docs/components/weekly-hours`)
    assert.equal(response.status(), 200, "draft docs must exist")
    await page.waitForLoadState("networkidle")
    const form = page.locator("#preview").locator("..").locator("form")
    const monday = form.getByRole("switch", { name: "Monday", exact: true })
    const start = form.getByLabel("Monday opening time", { exact: true })
    const end = form.getByLabel("Monday closing time", { exact: true })
    await start.fill("18:00")
    await end.fill("10:00")
    assert.equal(await end.evaluate(el => el.checkValidity()), false)
    await monday.uncheck()
    assert.equal(await start.isDisabled(), true)
    assert.equal(await form.evaluate(el => el.checkValidity()), true)
    await monday.check()
    assert.equal(await start.inputValue(), "18:00")
    await start.fill("09:00")
    await end.fill("17:00")
    await form.getByRole("button", { name: "Save hours" }).click()
    await form.getByRole("status").filter({ hasText: "Hours saved" }).waitFor()
    const value = JSON.parse(await form.locator('input[name="hours"]').inputValue())
    assert.equal(value[0].start, "09:00")
    await start.fill("11:00")
    await form.getByRole("button", { name: "Reset" }).click()
    assert.equal(await start.inputValue(), "09:00")
    assert.equal(await form.getByRole("switch", { name: "Saturday", exact: true }).isChecked(), false)
  } finally { await page.close() }
})

test("Gallery animates both layouts and keeps single-row height stable", async () => {
  const page = await browser.newPage({ viewport: { width: 1100, height: 900 } })
  try {
    const response = await page.goto(`${base}/docs/components/dynamic-grid-gallery`)
    assert.equal(response.status(), 200, "draft docs must exist")
    await page.waitForLoadState("networkidle")
    const preview = page.locator("#preview").locator("..")
    const row = preview.getByRole("group", { name: "One row", exact: true })
    const grid = preview.getByRole("group", { name: "Two rows", exact: true })
    const rowTiles = row.getByRole("figure")
    const gridTiles = grid.getByRole("figure")
    assert.equal(await rowTiles.count(), 6)
    assert.equal(await gridTiles.count(), 6)
    assert.equal(await preview.getByRole("link").count(), 0)
    const presets = preview.getByRole("radiogroup", { name: "Animation easing" })
    assert.ok(await presets.getByRole("radio", { name: "Soft" }).isChecked())
    assert.equal(await row.getAttribute("data-rows"), "1")
    assert.equal(await grid.getAttribute("data-rows"), "2")
    const rowBounds = await row.boundingBox()
    const gridBounds = await grid.boundingBox()
    assert.ok(rowBounds.y + rowBounds.height < gridBounds.y, "one row appears above two rows")

    const sampleExpansion = tile => tile.evaluate(el => new Promise(resolve => {
      const sizes = []
      const start = performance.now()
      el.focus()
      const sample = () => {
        const { width, height } = el.getBoundingClientRect()
        sizes.push({ width, height })
        if (performance.now() - start < 550) requestAnimationFrame(sample)
        else resolve(sizes)
      }
      requestAnimationFrame(sample)
    }))
    const firstGridTile = gridTiles.first()
    const gridTile = await firstGridTile.boundingBox()
    const gridSizes = await sampleExpansion(firstGridTile)
    const lastGridSize = gridSizes.at(-1)
    assert.ok(new Set(gridSizes.map(({ width }) => Math.round(width))).size > 4)
    assert.ok(lastGridSize.width > gridTile.width + 10, "keyboard focus expands the active column")
    assert.ok(lastGridSize.height > gridTile.height + 10, "keyboard focus expands the active row")

    const firstRowTile = rowTiles.first()
    const rowTile = await firstRowTile.boundingBox()
    const rowSizes = await sampleExpansion(firstRowTile)
    assert.ok(new Set(rowSizes.map(({ width }) => Math.round(width))).size > 4)
    assert.ok(rowSizes.at(-1).width > rowTile.width + 10, "active tile gets wider in one row")
    assert.ok(rowSizes.every(({ height }) => height === rowTile.height), "tile height stays fixed throughout the animation")
    const positions = await rowTiles.evaluateAll(elements => elements.map(el => el.getBoundingClientRect().top))
    assert.equal(new Set(positions).size, 1, "all tiles stay in a single row")

    const timing = () => firstRowTile.evaluate(el => {
      const style = getComputedStyle(el)
      return [style.transitionDuration, style.transitionTimingFunction]
    })
    assert.deepEqual(await timing(), ["0.5s", "cubic-bezier(0.37, 0, 0.63, 1)"])
    await presets.getByRole("radio", { name: "Soft" }).press("ArrowLeft")
    assert.ok(await presets.getByRole("radio", { name: "Quick" }).isChecked())
    assert.deepEqual(await timing(), ["0.5s", "cubic-bezier(0.33, 1, 0.68, 1)"])
    await presets.getByText("Accent", { exact: true }).click()
    assert.deepEqual(await timing(), ["0.5s", "cubic-bezier(0.65, 0, 0.35, 1)"])
    await presets.getByText("Spring", { exact: true }).click()
    assert.deepEqual(await timing(), ["0.5s", "cubic-bezier(0.34, 1.3, 0.64, 1)"])
    assert.equal(await grid.evaluate(el => getComputedStyle(el).transitionDuration), "0.45s, 0.45s")

    await page.emulateMedia({ reducedMotion: "reduce" })
    assert.equal(await firstRowTile.evaluate(el => getComputedStyle(el).transitionDuration), "0s")
    await page.setViewportSize({ width: 375, height: 900 })
    await page.waitForTimeout(200)
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), "no page overflow")
  } finally { await page.close() }
})
