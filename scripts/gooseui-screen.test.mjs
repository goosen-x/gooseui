import assert from "node:assert/strict"
import { execFileSync } from "node:child_process"
import {
  mkdtempSync,
  readdirSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from "node:fs"
import { createServer } from "node:http"
import { tmpdir } from "node:os"
import { join } from "node:path"
import test from "node:test"
import {
  checkScreens,
  compareScreens,
  explain,
  findChrome,
  page,
} from "../skills/gooseui/scripts/check-screen.mjs"
import {
  questions,
  rules,
} from "../skills/gooseui/scripts/screen-rules.mjs"

const source = readFileSync("skills/gooseui/scripts/check-screen.mjs", "utf8")

test("every finding has advice in both languages and real components", () => {
  const raised = new Set(
    [...source.matchAll(/(?:\badd\(|\bid: )"([a-z-]+)"/g)].map((m) => m[1]),
  )
  assert.deepEqual([...raised].sort(), Object.keys(rules).sort())
  const published = new Set(
    JSON.parse(readFileSync("registry.json", "utf8")).items.map((i) => i.name),
  )
  for (const [id, { use, en, ru }] of Object.entries(rules)) {
    for (const texts of [en, ru]) {
      assert.equal(texts.length, 3, id)
      // Owners read these texts, long dashes and shouting do not help them
      for (const text of texts) assert.doesNotMatch(text, /[—!]|^$/, id)
    }
    assert.match(ru.join(""), /[а-я]/, id)
    for (const name of use) assert(published.has(name), `${id}: ${name}`)
  }
  assert.equal(questions.en.length, questions.ru.length)
})

const found = (id, more = {}) => ({
  id,
  level: "high",
  count: 1,
  measure: {},
  where: [{ section: "Orders", text: "<b>late</b>", selector: "nav > a", top: 9, mark: 0 }],
  ...more,
})
const screen = (url, findings = [], alarms = []) => ({
  url: `http://localhost/${url}`,
  title: url,
  width: 1440,
  screens: 1,
  alarms,
  findings,
})

test("a silent first screen and shared places are told once", () => {
  const icons = () => found("icons-without-words")
  const [home, stock, money] = compareScreens([
    screen("home", [icons()]),
    screen("stock", [icons()], ["Backup failed"]),
    screen("money", [icons()]),
  ])
  assert.deepEqual(
    home.findings.map((f) => f.id),
    ["home-silent", "icons-without-words"],
  )
  assert.equal(home.findings[0].where[0].text, "Backup failed")
  assert(home.findings[1].everywhere)
  assert.deepEqual([stock.findings, money.findings], [[], []])

  // The first screen already shows a problem, nothing to add
  const loud = compareScreens([
    screen("home", [], ["Backup failed"]),
    screen("stock", [], ["Backup failed"]),
  ])
  assert.deepEqual(loud[0].findings, [])

  // Or tells about it in its own words, for example in a link
  const told = compareScreens([
    { ...screen("home"), speaks: true },
    screen("stock", [], ["Backup failed"]),
  ])
  assert.deepEqual(told[0].findings, [])
})

test("reports name the place, the advice and the component", () => {
  const reports = [
    screen("orders", [found("columns-cut", { count: 2 }), found("round-total", { level: "low" })]),
    { ...screen("broken"), error: "HTTP 500" },
  ]
  const text = explain(reports, "ru")
  for (const part of ["Начать с этого", "Таблица обрезана", "Orders: «<b>late</b>»", "@gooseui/table", "HTTP 500", questions.ru[0]])
    assert(text.includes(part), part)
  const html = page(reports, "en")
  assert(html.includes("&lt;b&gt;late&lt;/b&gt;") && !html.includes("<b>late"))
  assert(html.includes('href="https://gooseui.pro/docs/components/table"'))
  assert(explain([screen("fine")]).includes("Nothing found."))
})

test("the download is one file that runs on its own", (t) => {
  const dir = mkdtempSync(join(tmpdir(), "gooseui-screen-test-"))
  t.after(() => rmSync(dir, { recursive: true, force: true }))
  const out = execFileSync(
    process.execPath,
    ["--import", "tsx", "-e", 'import("./lib/mcp/skill.ts").then((m) => process.stdout.write((m.readScreenCheck ?? m.default.readScreenCheck)()))'],
    { encoding: "utf8" },
  )
  assert.doesNotMatch(out, /from "\.\//)
  const file = join(dir, "check-screen.mjs")
  writeFileSync(file, out)
  assert.throws(
    () => execFileSync(process.execPath, [file], { encoding: "utf8", stdio: "pipe" }),
    (error) => error.status === 2 && error.stderr.includes("Usage:"),
  )
})

const wide = (rows, cells) =>
  `<table><thead><tr>${cells.map((c) => `<th>${c}</th>`).join("")}</tr></thead><tbody>${rows.map((row) => `<tr>${row.map((c) => `<td>${c}</td>`).join("")}</tr>`).join("")}</tbody></table>`
const shell = (body, lang = "ru") =>
  `<!doctype html><html lang="${lang}"><meta name="viewport" content="width=device-width"><style>body{font:16px/1.5 sans-serif;margin:16px;color:#111;background:#fff}td,th{padding:8px 24px;white-space:nowrap}</style><title>Экран</title>${body}</html>`

const names = ["Сайт", "Клики за неделю", "Позиция в поиске", "Страниц в индексе", "Обновлено"]
const still = `<style>body{margin:0}main{position:fixed;inset:0;overflow:hidden auto}main::after{content:"";display:block;height:1200px}.grid{display:grid;grid-template-columns:55vw 40vw}</style>`
const narrow = `<style>small{display:none;white-space:normal}@media(max-width:600px){small{display:block}td:nth-child(n+3),th:nth-child(n+3){display:none}}</style>`
const pages = {
  "/": shell(`<h1>Сводка</h1><p>Заказов сегодня 14, вчера 12.</p>`),
  "/bad": shell(`<nav>${"abcdef".split("").map((x) => `<a href="/${x}" style="display:inline-block;width:32px;height:32px"><svg width="20" height="20"></svg></a>`).join("")}</nav>
    <h2>Состояние</h2>
    <p>TimeoutError: connect ETIMEDOUT 10.0.0.1:443</p>
    <p>NaN из 20</p>
    <p style="color:#b8860b">данные устарели</p>
    <ul>${Array.from({ length: 9 }, () => "<li><span>каждый день в 06:00 на сервере</span></li>").join("")}</ul>
    <p>Заявка №105 ждёт</p><p>Метка utm_source</p><p>Вышло 2026-12-26</p>
    <p style="color:#aaa">бледный текст, который трудно прочитать</p>
    <div style="overflow:auto">${wide([["один", 12, 3, 40, "сегодня"]], names)}</div>
    <p>Успешность <b style="color:#c00">41</b></p><ul><li><span style="color:#c00">12</span></li><li><span style="color:#080">98</span></li></ul>
    <select><option>Все</option></select><details><summary>ещё 5</summary>пять строк</details>
    <div style="width:200px;height:6px;border-radius:9px;background:#ddd"><div style="width:40%;height:6px;background:#390"></div></div>
    <div style="height:2600px"></div><p style="color:#c00">Копия базы: сбой, 3 дня</p>`),
  "/good": shell(`<h1>Заказы</h1><p>Всё в порядке: новых заказов 14, просроченных нет.</p>
    <nav aria-label="Разделы"><a href="/good">Заказы</a> <a href="/">Сводка</a></nav>
    <h2>Сегодня</h2>${wide([["Анна", "26 декабря"], ["Пётр", "вчера, 18:20"]], ["Кто", "Когда"])}
    <label>Найти <input name="q"></label> <button>Искать</button>
    <label><button role="switch" aria-checked="false" style="width:44px;height:44px"></button> Только мои</label>
    <div aria-hidden="true"><a href="/good" tabindex="-1" style="display:inline-block;width:44px;height:44px"></a></div>
    <div inert><button style="width:44px;height:44px"></button><p style="color:#bbb">закрытое окно</p></div>
    <style>@keyframes show{from{opacity:.2}}</style><p style="animation:show 1s both">Показаны заказы за неделю.</p>`),
  // The screen answers at the top, the same words below are details
  "/told": shell(`<h1>Копии</h1><h2>Копию не сделали, данные устарели</h2><p><a href="/bad">Деньги на сервере кончаются через 6 дней</a></p>
    <p>база: данные устарели</p><div style="height:2600px"></div><p style="color:#c00">Копия базы: сбой, 3 дня</p>`),
  // A link at the top leads to the place where the alarm is
  "/led": shell(`<h1>Копии</h1><p><a href="#copies" style="display:inline-block;padding:12px 0">Исправить: 1 копия</a></p><div style="height:2600px"></div><section id="copies"><h2>Копии</h2><p style="color:#c00">Копия базы: сбой, 3 дня</p></section>`),
  // The page must not move sideways, so a long title pushes the right column past the edge and nobody can reach it
  "/pushed": shell(`${still}<main><div class="grid"><h1>Пульт</h1><div style="white-space:nowrap">Последним запускалось задание «Новые и изменённые страницы сайта в поиске и в каталоге за последние две недели»</div></div></main>`),
  // Here only a picture and a box that scrolls on its own stick out, the short title of a wide block is read in full
  "/bleeds": shell(`${still}<main><div aria-hidden="true" style="width:120vw;height:40px;background:#ddd"></div><h1 style="width:120vw">Пульт</h1>
    <pre style="overflow:auto">${"radar pulls --all ".repeat(12)}</pre></main>`),
  // The screen says it cannot know, so the old picture below is no surprise
  "/unknown": shell(`<h1>Сторож</h1><h2>Неизвестно, открывается ли сайт</h2><p>Дома нет связи с 15:35.</p><p>снимок 15:33 <span>устарело</span></p>`),
  // Calm words are not a warning, so the late order below is still news
  "/calm": shell(`<h1>Заказы</h1><h2>Ничего не требует внимания, сбоев нет</h2><div style="height:2600px"></div><p style="color:#c00">Копия базы: сбой, 3 дня</p>`),
  // On a phone the numbers moved under the name, and the line under the title says how old they are
  "/moved": shell(`${narrow}<h1>Сайты</h1><h2>Можно выпускать</h2><p>Последняя проверка была в 13:09. С тех пор могло появиться новое.</p>
    <p>проверено 13:09 <span>устарело</span></p>${wide([["Север<small>Клики 4 188, место 7.7, страниц 40</small>", "170", "4 188", "7.7", "40"], ["Юг<small>Клики 62, место 11.4, страниц 9</small>", "12", "62", "11.4", "9"], ["Запад", "3", "нет доступа", "нет доступа", "—"]], names)}`),
  // Here they are simply gone
  "/lost": shell(`${narrow}<h1>Сайты</h1>${wide([["Север, 40 лет", "170", "4 188", "7.7", "4"], ["Юг", "12", "62", "11.4", "9"]], names)}`),
  "/site": shell(`<h1 style="position:absolute;width:1px;height:1px;overflow:hidden">Мастерская</h1><p>Чиним велосипеды.</p><div style="height:9000px"></div><p style="color:#c00">Скачать прайс</p><footer>© 2026</footer>`),
}

test("finds what people stumble over and keeps quiet about good screens", { timeout: 60_000 }, async (t) => {
  if (!findChrome()) return t.skip("Chrome is not installed")
  const server = createServer((request, response) => {
    const body = pages[request.url]
    response.writeHead(body ? 200 : 404, { "content-type": "text/html; charset=utf-8" })
    response.end(body)
  })
  await new Promise((done) => server.listen(0, "127.0.0.1", done))
  t.after(() => server.close())
  const profiles = () =>
    readdirSync(tmpdir()).filter((name) => /^gooseui-screen-(?!test)/.test(name))
  const before = profiles()
  const at = (path) => `http://127.0.0.1:${server.address().port}${path}`
  const reports = await checkScreens(["/", "/bad", "/good", "/told", "/led", "/pushed", "/bleeds", "/unknown", "/calm", "/moved", "/lost", "/site", "/missing"].map(at), { wait: 50, shots: true, lang: "ru" })
  const ids = (path, width) => reports.find((r) => r.url === at(path) && r.width === width).findings.map((f) => f.id)

  for (const width of [390, 1440]) {
    const bad = ids("/bad", width)
    for (const id of ["raw-error", "broken-value", "stale-data", "said-many-times", "bare-number", "machine-words", "iso-date", "low-contrast", "alarm-below", "colour-only", "control-without-name", "field-without-label", "system-control", "bar-without-value", "icons-without-words", "no-page-title"])
      assert(bad.includes(id), `${width}: ${id} is missing in ${bad}`)
    assert.deepEqual(ids("/good", width), [], `good ${width}`)
    assert.deepEqual(ids("/told", width), [], `told ${width}`)
    assert.deepEqual(ids("/led", width), [], `led ${width}`)
    assert.deepEqual(ids("/pushed", width), ["text-cut"], `pushed ${width}`)
    assert.deepEqual(ids("/bleeds", width), [], `bleeds ${width}`)
    assert.deepEqual(ids("/unknown", width), [], `unknown ${width}`)
    assert.deepEqual(ids("/calm", width), ["alarm-below"], `calm ${width}`)
    assert.deepEqual(ids("/moved", width), [], `moved ${width}`)
    assert.deepEqual(ids("/lost", width), width === 390 ? ["columns-dropped"] : [], `lost ${width}`)
    // A long public page may put a price link at its end
    assert.deepEqual(ids("/site", width), [], `site ${width}`)
  }
  assert(ids("/bad", 390).includes("columns-cut"))
  assert(!ids("/bad", 1440).includes("columns-cut"))
  assert(ids("/", 1440).includes("home-silent"))
  const speaks = (path) => reports.find((r) => r.url === at(path)).speaks
  assert.deepEqual([speaks("/"), speaks("/told"), speaks("/calm"), speaks("/good")], [false, true, false, false])
  const pale = reports.find((r) => r.url === at("/bad")).findings.find((f) => f.id === "low-contrast")
  assert(pale.measure.worst > 2 && pale.measure.worst < 4.5, `${pale.measure.worst}`)
  const missing = reports.find((r) => r.url === at("/missing"))
  assert.equal(missing.error, "HTTP 404")
  const shot = reports.find((r) => r.url === at("/bad")).shot
  assert(Buffer.from(shot, "base64").subarray(8, 12).equals(Buffer.from("WEBP")))
  assert.deepEqual(profiles(), before, "the temporary profile is removed")
})
