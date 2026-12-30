import assert from "node:assert/strict"
import { readFileSync } from "node:fs"
import { chromium } from "playwright-core"
import { unzipSync } from "fflate"
import { createCore, localCatalog } from "../../lib/builder/core.ts"
const core = createCore(localCatalog)
const browser = await chromium.launch({ channel: "chrome" })
const base = process.argv[2] ?? "http://localhost:3000"
const errors = []
async function verify(width, ru) {
  const mobile = width < 800
  const p = await browser.newPage({
    viewport: { width, height: 840 },
    colorScheme: mobile ? "dark" : "light",
    reducedMotion: ru ? "no-preference" : "reduce",
  })
  p.setDefaultTimeout(12000)
  p.on("pageerror", (err) => errors.push(err.message))
  p.on("console", (msg) => {
    if (msg.type() === "error") errors.push(msg.text())
  })
  const text = (a, b) => (ru ? a : b)
  const button = (name) =>
    p.getByRole("button", { name, exact: typeof name === "string" })
  const area = async () => {
    if (mobile)
      await p
        .getByRole("radio", { name: text("Секции", "Sections"), exact: true })
        .press("Space")
  }
  const frame = p.frameLocator("iframe")
  const dialog = p.getByRole("dialog")
  async function download(label) {
    const event = p.waitForEvent("download")
    await button(label).click()
    return readFileSync(await (await event).path())
  }
  const read = async () =>
    JSON.parse(await download(text("Скачать проект", "Download project")))
  const fit = async () => {
    await dialog.evaluate((el) =>
      Promise.all(el.getAnimations().map((a) => a.finished.catch(() => {}))),
    )
    assert(await dialog.evaluate((el) => el.scrollWidth <= el.clientWidth))
    assert(
      await p
        .locator("[data-editor]")
        .evaluate((el) => el.scrollWidth <= el.clientWidth),
    )
  }
  await p.goto(new URL(text("/ru/constructor", "/constructor"), base).href, {
    waitUntil: "domcontentloaded",
    timeout: 60000,
  })
  await frame.locator("h1").waitFor()
  await area()
  await p.locator("#preset").selectOption("clinic")
  await area()
  const trigger = button(text("Данные компании", "Company details"))
  await trigger.press("Enter")
  await fit()
  await p.keyboard.press("Escape")
  await dialog.waitFor({ state: "hidden" })
  assert(await trigger.evaluate((b) => b === document.activeElement))
  await trigger.click()
  await p.locator("#company-phone").fill("xxx")
  const save = button(text("Сохранить", "Save"))
  await save.click()
  await dialog.getByRole("alert").waitFor()
  await p.locator("#company-name").fill("Лето")
  await p.locator("#company-phone").fill("+7 495 123 45 67")
  await p.locator("#company-email").fill("office@gooseui.pro")
  await p.locator("#company-address").fill("Тестовая улица, 9")
  await save.click()
  await dialog.waitFor({ state: "hidden" })
  const before = await read()
  assert.equal(before.content.top.brand.name, "Лето")
  assert.equal(before.pages[0].title, "Лето — стоматология в Москве")
  assert.equal(before.content.top.phone.href, "tel:+74951234567")
  assert.equal(
    before.content.place.places[0].phone.href,
    before.content.top.phone.href,
  )
  assert.equal(
    before.content.place.places[0].address,
    before.content.bottom.address,
  )
  assert.equal(
    before.content.contacts.details[0].href,
    "mailto:office@gooseui.pro",
  )
  await button(text("Подобрать макеты", "Suggest layouts")).click()
  await fit()
  if (process.env.GOOSE_CHECK_SHOTS)
    await p.screenshot({
      path: process.env.GOOSE_CHECK_SHOTS + "/layouts" + width + ".png",
    })
  await button(text("Применить к странице", "Apply to page")).click()
  const after = await read()
  assert.deepEqual(
    after,
    core.applyChange(before, { type: "auto", width: mobile ? 390 : 1280 })
      .value,
  )
  assert.notDeepEqual(before.pages, after.pages)
  await button(text("Отменить", "Undo")).click()
  assert.deepEqual(await read(), before)
  await button(text("Повторить", "Redo")).click()
  const check = button(ru ? /^Проверка сайта/ : /^Check site/)
  await check.click()
  await fit()
  await dialog
    .getByRole("button", {
      name: ru ? /Подключите обработчик формы/ : /Connect the form endpoint/,
    })
    .click()
  await dialog.waitFor({ state: "hidden" })
  await p.waitForFunction(() => document.activeElement.id === "inspector-title")
  const endpoint = p.locator('[data-field="delivery"]')
  await endpoint.fill("https://gooseui.pro/test-endpoint")
  await area()
  await check.click()
  await fit()
  assert.equal(
    await dialog
      .getByText(ru ? /Подключите обработчик/ : /Connect the form/)
      .count(),
    0,
  )
  await p.keyboard.press("Escape")
  await p.locator('[data-save="saved"]').waitFor()
  await p.reload()
  await frame.locator("h1").waitFor()
  const result = await read()
  assert.equal(
    result.content.contacts.delivery.endpoint,
    "https://gooseui.pro/test-endpoint",
  )
  assert.equal(result.content.top.brand.name, "Лето")
  await button(text("Экспорт в Next.js", "Export to Next.js")).click()
  const files = unzipSync(await download(text("Скачать ZIP", "Download ZIP")))
  assert.deepEqual(
    JSON.parse(Buffer.from(files["gooseui.project.json"])),
    result,
  )
  await dialog.waitFor({ state: "hidden" })
  if (process.env.GOOSE_CHECK_SHOTS)
    await p.screenshot({
      animations: "disabled",
      path: process.env.GOOSE_CHECK_SHOTS + "/tools" + width + ".png",
    })
  console.log(
    width,
    ru ? "ru" : "en",
    "company, layouts, undo, audit, recovery, ZIP OK",
  )
  await p.close()
}
try {
  await verify(1440, true)
  await verify(390, true)
  await verify(320, false)
  assert.deepEqual(errors, [])
} finally {
  await browser.close()
}
