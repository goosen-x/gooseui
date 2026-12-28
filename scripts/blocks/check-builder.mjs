import assert from "node:assert/strict"
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs"
import { tmpdir } from "node:os"
import { join } from "node:path"
import { chromium } from "playwright-core"
import { cli } from "../cli/helpers.mjs"

const base = process.argv[2] ?? "http://localhost:3000"
const browser = await chromium.launch({ channel: "chrome" })
const url = new URL("/ru/constructor", base).href
async function open(ctx, historyEntry = false) {
  const page = await ctx.newPage()
  page.setDefaultTimeout(16000)
  page.on("pageerror", (e) => errors.push(e.message))
  if (historyEntry)
    await page.goto(new URL("/ru", base).href, {
      waitUntil: "domcontentloaded",
    })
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
  await b.evaluate(() =>
    Object.defineProperty(globalThis.crypto, "randomUUID", {
      value: undefined,
    }),
  )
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
async function exchange() {
  const fixture = readFileSync(
    new URL("../cli/fixtures/clinic.ru.json", import.meta.url),
    "utf8",
  )
  const expected = JSON.parse(fixture)
  const title = "Профилактика для взрослых"
  const first = await browser.newContext()
  const editor = await open(first)
  await upload(editor, fixture)
  await editor.locator("#pick-prevention").click()
  await editor.locator('[data-field="title"]').fill(title)
  expected.content.prevention.title = title
  await editor.locator("#pick-top").click()
  // The CLI fixture starts with a single link. Add a second and move it above the original.
  await editor.evaluate(() =>
    Object.defineProperty(globalThis.crypto, "randomUUID", {
      value: undefined,
    }),
  )
  await button(editor, "Добавить ссылку").click()
  await editor.locator('[data-field="links.1.label"]').fill("Профилактика")
  await editor
    .getByLabel("Переход", { exact: true })
    .nth(1)
    .selectOption("prevention")
  await button(editor, "Выше · Профилактика").press("Enter")
  await saved(editor)
  const content = await download(editor)
  const result = JSON.parse(content)
  const id = result.content.top.links[0].id
  assert.match(id, /^link-/)
  expected.content.top.links.unshift({
    id,
    label: "Профилактика",
    target: { sectionId: "prevention" },
  })
  assert.deepEqual(result, expected)
  await first.close()
  const dir = mkdtempSync(join(tmpdir(), "goose-builder-"))
  try {
    const file = join(dir, "gooseui.project.json")
    writeFileSync(file, content)
    cli(0, "check", "--project", file)
    const changed = cli(
      0,
      "replace",
      "prevention",
      "benefits-03",
      "--project",
      file,
    )
    assert.equal(changed.changed, true)
    expected.pages[0].sections.find((s) => s.id === "prevention").variant =
      "benefits-03"
    const fromCli = readFileSync(file, "utf8")
    assert.deepEqual(JSON.parse(fromCli), expected)
    const clean = await browser.newContext()
    const reopened = await open(clean)
    await upload(reopened, fromCli)
    await frame(reopened)
      .locator("#prevention")
      .getByText(title, { exact: true })
      .waitFor()
    await reopened.locator("#pick-prevention").click()
    assert.equal(await reopened.locator("#layout").inputValue(), "benefits-03")
    assert.deepEqual(JSON.parse(await download(reopened)), expected)
    await clean.close()
  } finally {
    rmSync(dir, { recursive: true, force: true })
  }
}
async function previewSafety() {
  const ctx = await browser.newContext()
  const p = await open(ctx)
  const doc = JSON.parse(
    readFileSync(
      new URL("../cli/fixtures/clinic.ru.json", import.meta.url),
      "utf8",
    ),
  )
  doc.content.top.searchAction = "/search-in-preview"
  // Catch requests locally even when running the regression against a broken build.
  let sent = false
  await p.route("**/search-in-preview*", (route) => {
    sent = true
    return route.abort()
  })
  await upload(p, JSON.stringify(doc))
  await p.locator("#pick-prevention").waitFor()
  await button(p, "Просмотр").click()
  const canvas = frame(p)
  const input = canvas.locator('input[type="search"]:visible').first()
  await input.fill("проверка")
  await input.evaluate((el) =>
    el.ownerDocument.addEventListener(
      "submit",
      (event) => {
        el.dataset.cancelled = String(event.defaultPrevented)
      },
      { once: true },
    ),
  )
  await input.press("Enter")
  assert.equal(sent, false)
  assert.equal(await input.getAttribute("data-cancelled"), "true")
  await canvas.locator("#prevention").waitFor()
  await ctx.close()
}
async function exitPreview() {
  const ctx = await browser.newContext()
  const p = await open(ctx)
  const canvas = frame(p)
  await canvas.locator("h1").waitFor()
  await button(p, "Просмотр").click()
  await canvas.locator('[data-mode="preview"]').waitFor()
  const openPhoto = canvas.getByRole("button", { name: /Открыть фото/ }).first()
  await openPhoto.click()
  await canvas.getByRole("dialog").waitFor()
  await button(p, "Редактировать").click()
  await canvas.locator('[data-mode="edit"]').waitFor()
  await canvas.getByRole("dialog").waitFor({ state: "hidden", timeout: 2500 })
  await openPhoto.click()
  await p.locator('[data-section-id="inside"][data-current=true]').waitFor()
  await ctx.close()
}
async function protectChanges() {
  const ctx = await browser.newContext()
  const page = await open(ctx, true)
  await page.evaluate(() => {
    IDBObjectStore.prototype.put = () => {
      throw new DOMException("full", "QuotaExceededError")
    }
  })
  await heading(page).fill("Пока не сохранено")
  await page.locator('[data-save="error"]').waitFor()
  let warned = 0
  page.on("dialog", async (dialog) => {
    assert.equal(dialog.type(), "beforeunload")
    warned++
    await dialog.dismiss()
  })
  const dialog = page.waitForEvent("dialog", { timeout: 3500 }).catch(() => {})
  await page
    .getByRole("link", { name: "На главную GooseUI" })
    .click({ noWaitAfter: true })
  await dialog
  assert.equal(warned, 1)
  const backDialog = page.waitForEvent("dialog", { timeout: 3500 })
  await Promise.all([
    backDialog,
    page.goBack({ timeout: 5000 }).catch(() => {}),
  ])
  assert.equal(warned, 2)
  assert.equal(await heading(page).inputValue(), "Пока не сохранено")
  await ctx.close()
}
async function inspectorChecks() {
  const ctx = await browser.newContext()
  const p = await open(ctx)
  await p.locator("#pick-top").click()
  await button(p, "Удалить кнопку из шапки").click({ timeout: 3000 })
  assert.equal(JSON.parse(await download(p)).content.top.cta, undefined)
  await button(p, "Отменить").click()
  assert.equal(
    JSON.parse(await download(p)).content.top.cta.label,
    "Где выпить кофе",
  )
  await p.locator("#pick-places").click()
  await p.locator("summary").filter({ hasText: "Адреса · 2" }).click()
  await p
    .locator("summary")
    .filter({ hasText: "Время работы · 2" })
    .first()
    .click()
  const saturday = p
    .getByRole("checkbox", { name: "Суббота", exact: true })
    .nth(1)
  await saturday.press("Space", { timeout: 3000 })
  assert.deepEqual(
    JSON.parse(await download(p)).content.places.places[0].hours[1].days,
    [7],
  )
  // Both days belong to the same nested accordion. Their visual states must
  // follow their own inputs, even when a sibling is checked.
  const color = async (day) =>
    day.evaluate(async (input) => {
      const label = input.closest("label")
      await Promise.all(
        label
          .getAnimations({ subtree: true })
          .map((a) => a.finished.catch(() => {})),
      )
      const mark = label.querySelector("svg path")
      return mark
        ? getComputedStyle(mark).stroke
        : getComputedStyle(label).backgroundColor
    })
  const sunday = p
    .getByRole("checkbox", { name: "Воскресенье", exact: true })
    .nth(1)
  assert.notEqual(await color(saturday), await color(sunday))
  await saturday.press("Space")
  assert(
    await p.evaluate(
      () => document.documentElement.scrollHeight <= innerHeight,
    ),
    "Offscreen form controls must stay inside the inspector scroll area",
  )
  assert.deepEqual(
    JSON.parse(await download(p)).content.places.places[0].hours[1].days,
    [6, 7],
  )
  await ctx.close()
}
try {
  await inspectorChecks()
  await exitPreview()
  await protectChanges()
  await previewSafety()
  await exchange()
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
    "Builder: desktop, phone, keyboard, variants, files, storage, recovery, conflicts and CLI round trip passed",
  )
} finally {
  await browser.close()
}
