import assert from "node:assert/strict"
import test from "node:test"
import { chromium } from "playwright-core"

const baseUrl = process.env.CHECK_BASE_URL ?? "http://localhost:3000"

test("the docs scrollbar reaches the right frame edge and starts below the copy button", async () => {
  const browser = await chromium.launch({ channel: "chrome", headless: true })
  try {
    const page = await browser.newPage()
    for (const width of [1440, 375]) {
      await page.setViewportSize({ width, height: 900 })
      await page.goto(`${baseUrl}/ru/docs/components/form`)
      const block = page.locator("#usage").locator("..").locator('[data-slot="code-block"]').first()
      const layout = await block.evaluate(el => {
        const scroll = el.querySelector("pre")
        const copy = el.querySelector('[data-slot="copy-button"]')
        return {
          gap: el.getBoundingClientRect().right - scroll.getBoundingClientRect().right,
          copyAboveScroll: copy.getBoundingClientRect().bottom <= scroll.getBoundingClientRect().top + 1,
          scrollsVertically: scroll.scrollHeight > scroll.clientHeight,
        }
      })
      assert.ok(layout.gap <= 2, `scrollbar at width ${width} leaves a ${layout.gap}px gap`)
      assert.equal(layout.copyAboveScroll, true)
      assert.equal(layout.scrollsVertically, true)
    }
  } finally {
    await browser.close()
  }
})

test("docs snippets share the registry code block and keep localized copy feedback", async () => {
  const browser = await chromium.launch({ channel: "chrome", headless: true })
  try {
    const page = await browser.newPage({ viewport: { width: 375, height: 900 } })
    page.setDefaultTimeout(10_000)
    const errors = []
    page.on("pageerror", error => errors.push(error.message))
    await page.addInitScript(() => {
      localStorage.setItem("gooseui-star-prompt", "shown")
      Object.defineProperty(navigator, "clipboard", {
        configurable: true,
        value: { writeText: async text => { window.copiedForTest = text } },
      })
    })

    await page.goto(`${baseUrl}/ru/docs/components/weekly-hours`)
    const usage = page.locator("#usage").locator("..")
    const block = usage.locator('[data-slot="code-block"]')
    assert.equal(await block.count(), 1)
    assert.ok(await block.locator('[data-syntax-token="keyword"]').count() > 0)
    assert.equal(await block.locator('[data-slot="code-block-header"]').count(), 0)
    const lines = block.locator('[data-slot="code-block-line"]')
    await block.getByRole("button", { name: "Копировать", exact: true }).click()
    await block.getByRole("button", { name: "Скопировано", exact: true }).waitFor()
    await page.locator('[data-nt] [data-type="success"]').getByText("Скопировано", { exact: true }).waitFor()
    const source = await page.evaluate(() => window.copiedForTest)
    assert.equal((await lines.allTextContents()).join("\n").replaceAll("\u200b", ""), source)
    assert.ok(source.includes('import { WeeklyHours }'))
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true)

    await page.goto(`${baseUrl}/docs/installation`)
    const tree = page.locator('[data-slot="code-block"]').filter({ hasText: "your-project/" })
    assert.equal(await tree.count(), 1)
    assert.equal(await tree.locator("[data-syntax-token]").count(), 0)

    await page.goto(`${baseUrl}/docs/components/switch`)
    const switchUsage = page.locator("#usage").locator("..")
    const reactSnippet = switchUsage.locator('[data-slot="code-block"] code').first()
    assert.match(await reactSnippet.innerText(), /import \{ Switch \}/)
    await page.locator('label:has([data-code-tab="html"])').first().click()
    const htmlSnippet = switchUsage.locator('[data-slot="code-block"]').first()
    assert.match(await htmlSnippet.locator("code").innerText(), /<input/)
    await htmlSnippet.getByRole("button", { name: "Copy", exact: true }).click()
    await htmlSnippet.getByRole("button", { name: "Copied", exact: true }).waitFor()
    assert.match(await page.evaluate(() => window.copiedForTest), /<input/)
    assert.deepEqual(errors, [])
  } finally {
    await browser.close()
  }
})
