// node scripts/check-home.mjs http://localhost:3000 (requires Chrome)
import { chromium } from "playwright-core"
import assert from "node:assert/strict"
const base = new URL(process.argv[2] ?? "http://localhost:3000").origin
const browser = await chromium.launch({ channel: "chrome", headless: true })
try {
  for (const [width, locale, scheme] of [
    [1440, "ru", "dark"],
    [390, "ru", "light"],
    [1280, "en", "light"],
    [360, "en", "dark"],
  ]) {
    const ctx = await browser.newContext({
      viewport: { width, height: 900 },
      colorScheme: scheme,
      reducedMotion: width === 360 ? "reduce" : "no-preference",
      hasTouch: width < 600,
      permissions: ["clipboard-read", "clipboard-write"],
    })
    const page = await ctx.newPage()
    const errors = []
    page.on("pageerror", (e) => errors.push(e.message.slice(0, 160)))
    page.on("console", (m) => {
      if (m.type() === "error") errors.push(m.text().slice(0, 160))
    })
    page.setDefaultTimeout(10000)
    const ru = locale === "ru"
    await page.goto(base + (ru ? "/ru" : "/"), {
      waitUntil: "domcontentloaded",
      timeout: 80000,
    })
    await page.waitForSelector("main h1")
    await page.evaluate(() => document.fonts.ready)
    await page.waitForSelector('[data-slot="compare-slider"][data-ready]')
    const h = await page.locator("main h1").allTextContents()
    assert.deepEqual(h, [
      ru
        ? "Готовые UI-компоненты и блоки"
        : "Ready-to-use UI components and blocks",
    ])
    const overflow = async () =>
      assert.equal(
        await page.evaluate(() => document.body.scrollWidth > innerWidth),
        false,
      )
    await overflow()
    const radio = async (selector, label) =>
      page.locator(selector).getByText(label, { exact: true }).first().click()
    const opts = page.locator("#formats")
    const slider = opts.getByRole("slider")
    const pos = await slider.inputValue()
    await slider.press("ArrowRight")
    assert.notEqual(await slider.inputValue(), pos)
    const mode = opts.getByRole("radio", {
      name: ru ? "Пример" : "Preview",
      exact: true,
    })
    await mode.press("ArrowRight")
    await opts.locator("pre").waitFor()
    for (const name of ["Tailwind", "CSS Modules", "HTML + CSS"]) {
      await radio("#formats", name)
      const source = opts.locator("pre code")
      assert.equal(
        await source.getAttribute("data-language"),
        name === "HTML + CSS" ? "html" : "tsx",
      )
      const colors = await source
        .locator("[data-syntax-token]")
        .evaluateAll(
          (tokens) =>
            new Set(tokens.map((token) => getComputedStyle(token).color)).size,
        )
      assert(
        colors >= 3,
        `Missing syntax colors for ${name} (${locale}, ${scheme})`,
      )
      await opts.locator("[data-slot=copy-button]:not([data-ai-task])").click()
      const code = await page.evaluate(() => navigator.clipboard.readText())
      assert.match(
        code,
        name === "HTML + CSS" ? /<!doctype html>/i : /import .*CompareSlider/,
      )
      assert(code.includes("boat.webp"))
      await opts.locator("[data-ai-task]").click()
      const task = await page.evaluate(() => navigator.clipboard.readText())
      assert(task.includes(name) && task.includes(code))
      if (name === "Tailwind") {
        const dialog = page.locator("dialog.gooseui-gsd[open]")
        await dialog.waitFor()
        await page.keyboard.press("Escape")
        await dialog.waitFor({ state: "hidden" })
      }
      if (name === "HTML + CSS") {
        const doc = await ctx.newPage()
        await doc.route("https://gooseui.pro/**", (route) => route.abort())
        await doc.setContent(code, { waitUntil: "domcontentloaded" })
        const range = doc.getByRole("slider")
        await range.press("ArrowRight")
        assert.equal(await range.inputValue(), "55")
        assert.equal(
          await doc
            .locator(".goose-compare-slider")
            .evaluate((el) =>
              el.style.getPropertyValue("--compare-slider-pos"),
            ),
          "55%",
        )
        await doc.close()
      }
      await overflow()
    }
    await radio("#formats", ru ? "Пример" : "Preview")
    const next = opts.locator("[data-carousel-next]")
    const previous = opts.locator("[data-carousel-prev]")
    const dots = opts.locator("[data-carousel-dot]")
    assert.equal(await dots.count(), 3)
    const currentDot = opts.locator('[data-carousel-dot][aria-current=true]')
    const checkPage = async (name) => {
      await opts.getByRole("link", { name, exact: true }).waitFor()
      await currentDot.and(opts.getByRole("link", {
        name: (ru ? "Показать " : "Show ") + name, exact: true,
      })).waitFor()
    }
    await checkPage("Compare Slider")
    const height = (await opts.boundingBox()).height
    for (const [slug, name, component] of [
      ["dynamic-grid-gallery", "Dynamic Grid Gallery", "DynamicGridGallery"],
      ["chart", "Chart", "Chart"],
    ]) {
      await next.click()
      const link = opts.getByRole("link", { name, exact: true })
      await checkPage(name)
      await page.waitForFunction((name) => {
        const view = document.querySelector("#formats [data-slot=carousel-viewport]")
        const item = view.querySelector('[data-carousel-item][aria-label="' + name + '"]')
        return Math.abs(item.getBoundingClientRect().left - view.getBoundingClientRect().left) < 1
      }, name)
      assert(
        (await link.getAttribute("href")).endsWith("/docs/components/" + slug),
      )
      assert.equal((await opts.boundingBox()).height, height)
      const demo = opts.locator('[data-slot="' + slug + '"]')
      if (slug === "chart") {
        await demo.locator("[data-pt]").first().hover()
        await demo.locator("[data-tip]:visible").first().waitFor()
      } else {
        const cell = demo.locator("[data-cell]").first()
        await cell.hover()
        await cell.press("Tab")
        assert(
          await demo.locator("[data-cell]").nth(1)
            .evaluate((el) => el.matches(":focus-visible")),
        )
      }
      for (const format of ["Tailwind", "CSS Modules", "HTML + CSS"]) {
        await radio("#formats", format)
        await opts.locator("[data-slot=copy-button]:not([data-ai-task])").click()
        const code = await page.evaluate(() => navigator.clipboard.readText())
        if (format === "HTML + CSS") {
          assert(code.includes('class="goose-' + slug + '"'))
        } else {
          assert(code.includes("import { " + component + " }"))
          const item = format === "CSS Modules" ? slug + "-css" : slug
          assert(code.includes("/r/" + item + ".json"))
        }
      }
      await radio("#formats", ru ? "Пример" : "Preview")
      await overflow()
    }
    await previous.click()
    await checkPage("Dynamic Grid Gallery")
    await dots.first().click()
    await checkPage("Compare Slider")
    await dots.last().focus()
    await page.keyboard.press("Enter")
    await checkPage("Chart")
    assert.equal((await opts.boundingBox()).height, height)
    await overflow()
    const gallery = page.locator("#components")
    await gallery
      .locator(".gbc-day")
      .filter({ hasText: /^11$/ })
      .first()
      .click()
    await gallery.locator(".gbc-time").filter({ visible: true }).first().click()
    await gallery.locator("button[type=submit]").first().click()
    await gallery
      .getByRole("status")
      .filter({ hasText: /\d\d:\d\d/ })
      .first()
      .waitFor()
    await radio("#components", ru ? "Таблица" : "Table")
    await gallery.getByRole("searchbox").fill("NothingToFind")
    await gallery
      .getByText(ru ? "Совпадений нет" : "No matches")
      .first()
      .waitFor()
    await gallery.getByRole("searchbox").fill("Leo")
    assert.equal(await gallery.locator("tbody tr:visible").count(), 1)
    await radio("#components", ru ? "Форма" : "Form")
    const email = gallery.locator("input[type=email]")
    await email.fill("invalid")
    await gallery.locator("button[type=submit]:visible").click()
    assert(await email.evaluate((el) => !el.validity.valid))
    await email.fill("demo@example.org")
    await gallery.locator("button[type=submit]:visible").click()
    await gallery
      .getByRole("status")
      .filter({ hasText: "demo@example.org" })
      .waitFor()
    const titles = await page.locator("#blocks li h3").allTextContents()
    await radio("#blocks", ru ? "Плитка" : "Bento")
    assert.equal(titles.length, 3)
    assert.deepEqual(
      await page.locator("#blocks li h3").allTextContents(),
      titles,
    )
    assert(
      (await page.locator("#blocks a").first().getAttribute("href")).endsWith(
        "feature-bento",
      ),
    )
    const core = page.locator("#core")
    const layout = async (expected) => {
      await core.locator("[data-layout=" + expected + "]").waitFor()
      await overflow()
    }
    await layout("cards")
    await radio("#plans", "3")
    await radio("#criteria", "6")
    await layout("table")
    await core.locator("textarea").fill("Launch plan")
    await core
      .locator("[data-layout]")
      .getByText("Launch plan", { exact: true })
      .waitFor()
    await core
      .getByRole("button", {
        name: ru ? "Вставить длинный текст" : "Insert long text",
      })
      .click()
    await layout("list")
    await core.locator("textarea").fill("Long text ".repeat(22))
    await layout("list")
    await core.locator("textarea").fill("")
    await radio("#plans", "1")
    await layout("single")
    await page.locator("#agents [data-slot=copy-button]").first().click()
    assert.match(
      await page.evaluate(() => navigator.clipboard.readText()),
      /GooseUI/i,
    )
    await page.locator("#faq summary").nth(1).click()
    assert(
      await page
        .locator("#faq details")
        .nth(1)
        .evaluate((el) => el.open),
    )
    await overflow()
    console.log(width, "OK", errors.slice(-4))
    assert.deepEqual(errors, [])
    await ctx.close()
  }
} finally {
  await browser.close()
}
