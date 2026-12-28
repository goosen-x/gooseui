import assert from "node:assert/strict"
import { chromium } from "playwright-core"
const base = process.argv[2] ?? "http://localhost:3000"
const browser = await chromium.launch({ channel: "chrome" })
const url = new URL("/ru/constructor", base).href
async function open(ctx) {
  const page = await ctx.newPage()
  page.setDefaultTimeout(16000)
  page.on("pageerror", (e) => errors.push(e.message))
  const res = await page.goto(url, {
    waitUntil: "domcontentloaded",
    timeout: 80000,
  })
  assert.equal(res.status(), 200)
  await page.locator("[data-editor]").waitFor()
  return page
}
const errors = []
const button = (page, name) => page.getByRole("button", { name, exact: true })
const frame = (page) => page.frameLocator('iframe[title="Страница сайта"]')
const mode = (page, label) =>
  page
    .locator("[data-devices] label")
    .filter({ has: page.getByRole("radio", { name: label, exact: true }) })
    .click()
async function edit(ctx) {
  const p = await open(ctx)
  const canvas = frame(p)
  await canvas.locator("h1").waitFor()
  await p.getByLabel("Шаблон сайта").selectOption("local-business")
  await p.getByLabel("Заголовок", { exact: true }).fill("Моя клиника")
  await canvas.getByText("Моя клиника", { exact: true }).first().waitFor()
  await button(p, "Добавить секцию").click()
  await button(p, "Частые вопросы").click()
  const up = button(p, "Переместить выше")
  await up.press("Enter")
  const order = () =>
    p
      .locator("[data-section-id]")
      .evaluateAll((els) => els.map((el) => el.dataset.sectionId))
  assert.deepEqual(await order(), ["top", "start", "faq", "services", "bottom"])
  assert(await up.evaluate((el) => document.activeElement === el))
  await button(p, "Отменить").click()
  assert.deepEqual(await order(), ["top", "start", "services", "faq", "bottom"])
  await button(p, "Повторить").click()
  await p.getByLabel("Макет секции").selectOption("faq-04")
  await button(p, "Отмена").click()
  assert.equal(await p.locator("#layout").inputValue(), "faq-01")
  await p.getByLabel("Макет секции").selectOption("faq-04")
  await button(p, "Применить макет").click()
  await p.locator("#pick-faq").dragTo(p.locator("#pick-services"))
  assert.deepEqual(await order(), ["top", "start", "services", "faq", "bottom"])
  await button(p, "Отменить").click()
  await p.getByLabel("Тема сайта").selectOption("forest")
  assert(await button(p, "Повторить").isDisabled())
  await mode(p, "Планшет")
  assert.equal(
    await canvas
      .locator("body")
      .evaluate((el) => el.ownerDocument.defaultView.innerWidth),
    768,
  )
  await mode(p, "Телефон")
  await button(p, "Просмотр").click()
  await canvas
    .getByRole("link", { name: "Услуги", exact: true })
    .filter({ visible: true })
    .first()
    .click()
  await p.waitForFunction(
    () =>
      document.querySelector("iframe").contentWindow.location.hash ===
      "#services",
  )
  await button(p, "Редактировать").click()
  await p.close()
}
async function phone(ctx) {
  const p = await open(ctx)
  const canvas = frame(p)
  await canvas.locator("h1").waitFor()
  assert.equal(
    await canvas
      .locator("body")
      .evaluate((el) => el.ownerDocument.defaultView.innerWidth),
    390,
  )
  const area = (label) =>
    p.getByRole("radio", { name: label, exact: true }).press("Space")
  await area("Секции")
  await p.locator("#pick-start").press("Enter")
  const heading = p.getByLabel("Заголовок", { exact: true })
  await heading.fill("Кофейня на Покровке")
  await area("Страница")
  await canvas
    .getByRole("heading", { name: "Кофейня на Покровке", exact: true })
    .waitFor()
  await button(p, "Просмотр").press("Enter")
  const menu = canvas.locator("header button:visible").first()
  await menu.press("Enter")
  await canvas
    .getByRole("link", { name: "Зёрна", exact: true })
    .filter({ visible: true })
    .first()
    .waitFor()
  assert(
    await p
      .locator("[data-editor]")
      .evaluate((el) => el.scrollWidth <= el.clientWidth),
  )
  await p.close()
}
try {
  await phone(
    await browser.newContext({
      viewport: { width: 390, height: 812 },
      colorScheme: "dark",
    }),
  )
  await edit(
    await browser.newContext({ viewport: { width: 1440, height: 900 } }),
  )
  assert.deepEqual(errors, [])
  console.log(
    "Builder: desktop, keyboard, variants and responsive navigation passed",
  )
} finally {
  await browser.close()
}
