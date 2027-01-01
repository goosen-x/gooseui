const { test, expect } = require("@playwright/test")
const { checkPageDefaults } = require("./playwright.cjs")
const { readFileSync } = require("node:fs")
const { gooseui } = JSON.parse(readFileSync("package.json", "utf8"))
for (const path of gooseui?.pages ?? ["/"]) {
  if (!/^\/(?![/\\])/.test(path)) throw Error("Expected a site-relative path")
  test("@gooseui " + path, async ({ page }) => {
    const response = await page.goto(path)
    expect(response?.ok()).toBe(true)
    await checkPageDefaults(page, gooseui?.checks)
  })
}
