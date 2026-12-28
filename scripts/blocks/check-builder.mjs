import { readFileSync } from "node:fs"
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
const heading = (p) => p.getByLabel("Заголовок", { exact: true })
const saved = (p) => p.locator('[data-save="saved"]').waitFor()
async function download(p, label = "Скачать проект") {
  const done = p.waitForEvent("download")
  await button(p, label).click()
  const file = await done
  if (label === "Скачать проект")
    assert.equal(file.suggestedFilename(), "gooseui.project.json")
  return readFileSync(await file.path(), "utf8")
}
async function upload(p, text) {
  const event = p.waitForEvent("filechooser")
  await button(p, "Открыть проект").click()
  await (await event).setFiles({
    name: "gooseui.project.json",
    mimeType: "application/json",
    buffer: Buffer.from(text),
  })
}
async function storage(ctx) {
  const a = await open(ctx)
  const b = await open(ctx)
  await heading(a).fill("Первый проект")
  await saved(a)
  await heading(b).fill("Второй проект")
  await b.locator('[data-save="conflict"]').waitFor()
  await button(b, "Сохранить копию").click()
  await saved(b)
  assert(new URL(b.url()).searchParams.get("copy"))
  for (const [page, title] of [
    [a, "Первый проект"],
    [b, "Второй проект"],
  ]) {
    await page.reload()
    await saved(page)
    assert.equal(await heading(page).inputValue(), title)
  }
  const current = await download(a)
  const fresh = await browser.newContext()
  const imported = await open(fresh)
  for (let attempt = 0; attempt < 2; attempt++) {
    await upload(imported, current)
    await frame(imported)
      .getByRole("heading", { name: "Первый проект", exact: true })
      .waitFor()
    await saved(imported)
    assert.equal(await download(imported), current)
  }
  await button(imported, "Отменить").click()
  assert.equal(await heading(imported).inputValue(), "Кофе и вишнёвый пирог")
  await saved(imported)
  await fresh.close()
  for (const invalid of [
    "{",
    JSON.stringify({ ...JSON.parse(current), schemaVersion: 45 }),
  ]) {
    await upload(a, invalid)
    assert.equal(await download(a, "Скачать оригинал"), invalid)
    assert.equal(await download(a), current)
    await button(a, "Закрыть").click()
  }
  for (const [fault, title] of [
    ["quota", "Без места"],
    ["abort", "Прерывание"],
  ]) {
    await a.evaluate((fault) => {
      const put = IDBObjectStore.prototype.put
      IDBObjectStore.prototype.put = function (...args) {
        if (this.name !== "projects") return put.apply(this, args)
        IDBObjectStore.prototype.put = put
        if (fault === "quota")
          throw new DOMException("full", "QuotaExceededError")
        const req = put.apply(this, args)
        this.transaction.abort()
        return req
      }
    }, fault)
    await heading(a).fill(title)
    await a.locator('[data-save="error"]').waitFor()
    assert.equal(JSON.parse(await download(a)).content.start.title, title)
    await a.reload()
    await saved(a)
    assert.equal(await download(a), current)
  }
  await heading(a).fill("Более новая версия")
  await saved(a)
  await a.evaluate(async () => {
    const db = await new Promise((resolve) => {
      const req = indexedDB.open("gooseui-builder")
      req.onsuccess = () => resolve(req.result)
    })
    await new Promise((resolve, reject) => {
      const tx = db.transaction("projects", "readwrite")
      tx.oncomplete = resolve
      tx.onabort = reject
      const store = tx.objectStore("projects")
      const req = store.get("ru")
      req.onsuccess = () =>
        store.put({ ...req.result, current: { schemaVersion: 30 } }, "ru")
    })
    db.close()
  })
  await a.reload()
  await a.locator('[data-save="recovered"]').waitFor()
  assert.equal(await download(a), current)
  assert.deepEqual(JSON.parse(await download(a, "Скачать оригинал")), {
    schemaVersion: 30,
  })
  await ctx.close()
}
try {
  await storage(await browser.newContext())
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
    "Builder: desktop, phone, keyboard, variants, files, storage, recovery and conflicts passed",
  )
} finally {
  await browser.close()
}
