// Opens a finished screen and lists what a person would stumble over there,
// with the GooseUI component that fixes it.
//
//   node check-screen.mjs http://localhost:3000/orders http://localhost:3000/ \
//     [--widths 390,1440] [--lang ru] [--theme dark] [--wait 800] \
//     [--html report.html] [--json report.json] [--connect http://127.0.0.1:9222]
//
// Needs Node 22 and an installed Chrome, no packages. The page is opened in an
// empty temporary profile, nothing is clicked and nothing is sent anywhere.
// --connect uses your own running Chrome when a page needs a login.
// Exit code: 0 nothing important, 1 there are important findings, 2 a page did not open.
import { spawn } from "node:child_process"
import { existsSync, mkdtempSync, readFileSync, realpathSync, rmSync, writeFileSync } from "node:fs"
import { tmpdir } from "node:os"
import { join } from "node:path"
import { fileURLToPath } from "node:url"
import { parseArgs } from "node:util"
import { questions, rules } from "./screen-rules.mjs"

/** Runs inside the page, changes nothing. Keep it self-contained: it is sent to the browser as text. */
export function auditScreen({ now = Date.now(), most = 5 } = {}) {
  const W = innerWidth
  const H = innerHeight
  const phone = W < 700
  const lang = (document.documentElement.lang || "en").slice(0, 2)
  const all = [...document.body.querySelectorAll("*")]
  const memo = (make) => {
    const kept = new Map()
    return (key) => {
      if (!kept.has(key)) kept.set(key, make(key))
      return kept.get(key)
    }
  }
  const css = memo((el) => getComputedStyle(el))
  const box = memo((el) => el.getBoundingClientRect())
  const plain = (text) => (text ?? "").replace(/\s+/g, " ").trim()
  const shown = memo(
    (el) => box(el).width > 1 && box(el).height > 1 && el.checkVisibility({ opacityProperty: true, visibilityProperty: true, contentVisibilityAuto: true }),
  )
  const scrolls = (value) => value === "auto" || value === "scroll"
  const has = (el, selector) => el.querySelector(selector) !== null

  // The page may scroll inside an element instead of the window.
  const root =
    all
      .filter((el) => scrolls(css(el).overflowY) && el.clientHeight > H * 0.5 && el.clientWidth > W * 0.5 && el.scrollHeight > el.clientHeight + 4)
      .sort((a, b) => b.scrollHeight - a.scrollHeight)[0] ?? document.scrollingElement
  const start = root === document.scrollingElement ? -scrollY : box(root).top - root.scrollTop
  const top = (el) => Math.round(box(el).top - start)
  const view = root.clientHeight

  // The text a person sees, piece by piece and line by line.
  const texts = []
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT)
  while (walker.nextNode()) {
    const el = walker.currentNode.parentElement
    const text = plain(walker.currentNode.data)
    if (text && !/^(SCRIPT|STYLE|TEMPLATE|NOSCRIPT|OPTION)$/.test(el.tagName) && shown(el)) texts.push({ text, el, node: walker.currentNode })
  }
  const own = (el) => plain([...el.childNodes].filter((n) => n.nodeType === 3).map((n) => n.data).join(" "))
  const lines = [...new Set(texts.map((t) => t.el))]
    .filter((el) => !el.closest("pre, code, kbd, samp, textarea, [contenteditable=true]"))
    .map((el) => ({ el, text: own(el) }))
  const nav = (el) => el.closest("nav, aside, header, footer, [role=navigation], [data-sidebar], [data-slot^=sidebar]")
  const linked = (el) => el.closest("a[href], button, [role=button]")
  const headings = all.filter((el) => /^H[1-6]$/.test(el.tagName) && shown(el))
  // A page with a footer is a site that people read from top to bottom, a working screen is judged stricter.
  const site = has(document, "footer, [role=contentinfo]")
  // Endless tickers repeat their text and run past the edge on purpose.
  const movers = [...new Set(document.getAnimations().filter((a) => a.effect?.getTiming().iterations === Infinity).map((a) => a.effect.target))].filter(Boolean)
  const moving = (el) => movers.some((mover) => mover.contains(el))
  const section = (el) => {
    const before = headings.filter((h) => h === el || h.compareDocumentPosition(el) & (Node.DOCUMENT_POSITION_FOLLOWING | Node.DOCUMENT_POSITION_CONTAINED_BY))
    return plain(before.at(-1)?.textContent).slice(0, 60)
  }
  const path = (el) => {
    const steps = []
    for (let at = el; at && at !== document.body && steps.length < 4; at = at.parentElement) {
      if (at.id) {
        steps.unshift(`#${CSS.escape(at.id)}`)
        break
      }
      const same = [...(at.parentElement?.children ?? [])].filter((x) => x.tagName === at.tagName)
      const slot = at.dataset.slot ? `[data-slot=${at.dataset.slot}]` : ""
      steps.unshift(at.tagName.toLowerCase() + slot + (same.length > 1 && !slot ? `:nth-of-type(${same.indexOf(at) + 1})` : ""))
    }
    return steps.join(" > ")
  }

  const found = []
  const marked = []
  const add = (id, level, places, measure = {}) => {
    if (!places.length) return
    const list = places.slice(0, most).map((p) => {
      const el = p.el ?? p
      marked.push(el)
      return { section: section(el), text: plain(p.text ?? el.textContent).slice(0, 140), selector: path(el), top: top(el), mark: marked.length - 1 }
    })
    found.push({ id, level, count: places.length, measure, where: list })
  }

  // ── colour ─────────────────────────────────────────────────────────────
  const pen = Object.assign(document.createElement("canvas"), { width: 1, height: 1 }).getContext("2d", { willReadFrequently: true })
  const rgba = memo((value) => {
    pen.clearRect(0, 0, 1, 1)
    pen.fillStyle = "#000"
    pen.fillStyle = value
    pen.fillRect(0, 0, 1, 1)
    const [r, g, b, a] = pen.getImageData(0, 0, 1, 1).data
    return [r, g, b, a / 255]
  })
  const over = ([r, g, b, a], [x, y, z]) => [r * a + x * (1 - a), g * a + y * (1 - a), b * a + z * (1 - a), 1]
  // null: a picture is behind the text, contrast cannot be judged from styles
  const back = memo((el) => {
    const layers = []
    for (let at = el; at; at = at.parentElement) {
      const { backgroundImage: image, backgroundColor } = css(at)
      if (image.includes("url(")) return null
      if (image !== "none") {
        const first = image.match(/(?:rgba?|oklch|oklab|lab|lch|color|hsla?)\([^()]*\)|#[0-9a-f]{3,8}/i)?.[0]
        const colour = first && rgba(first)
        if (colour?.[3] > 0.3) return null
      }
      const colour = rgba(backgroundColor)
      if (colour[3] > 0) layers.push(colour)
      if (colour[3] > 0.99) break
    }
    const base = css(document.documentElement).colorScheme.includes("dark") ? "#000" : "#fff"
    return layers.reverse().reduce((under, layer) => over(layer, under), rgba(base))
  })
  const light = ([r, g, b]) => {
    const [x, y, z] = [r, g, b].map((c) => (c / 255 <= 0.04045 ? c / 255 / 12.92 : ((c / 255 + 0.055) / 1.055) ** 2.4))
    return 0.2126 * x + 0.7152 * y + 0.0722 * z
  }
  const contrast = (a, b) => {
    const [dark, bright] = [light(a), light(b)].sort((m, n) => m - n)
    return (bright + 0.05) / (dark + 0.05)
  }
  // Traffic-light colours: the ones people read as good, careful and bad.
  const signal = memo((value) => {
    const [r, g, b, a] = rgba(value)
    const high = Math.max(r, g, b)
    const spread = high - Math.min(r, g, b)
    if (a < 0.4 || spread < 60) return ""
    const hue = (high === r ? ((g - b) / spread + 6) % 6 : high === g ? (b - r) / spread + 2 : (r - g) / spread + 4) * 60
    if (hue < 18 || hue > 340) return "red"
    if (hue < 62) return "amber"
    return hue > 85 && hue < 175 ? "green" : ""
  })

  // ── tables and edges ───────────────────────────────────────────────────
  const TABLE = "table, [role=table], [role=grid]"
  const tables = all
    .filter((el) => el.matches(TABLE) && shown(el))
    .map((el) => {
      const rows = [...el.querySelectorAll("tr, [role=row]")]
        .filter((row) => row.closest(TABLE) === el && shown(row))
        .map((row) => [...row.children].filter((cell) => cell.matches("td, th, [role=cell], [role=gridcell], [role=columnheader], [role=rowheader]") && css(cell).display !== "none"))
      const head = rows[0]?.length && rows[0].every((cell) => cell.matches("th, [role=columnheader]")) ? rows[0] : []
      return { el, head, rows: head.length ? rows.slice(1) : rows }
    })
  const names = (cells) => cells.map((cell) => plain(cell.textContent) || "…").join(", ")

  // A shadow or a fade at the edge tells that there is more to scroll to.
  const hinted = (el) => {
    for (let at = el, n = 0; at && n < 3; at = at.parentElement, n++) {
      if (css(at).maskImage !== "none") return true
      if (["::before", "::after"].some((side) => getComputedStyle(at, side).backgroundImage.includes("gradient"))) return true
    }
    return false
  }
  const wider = all.filter(
    (el) =>
      el !== root && el.clientWidth > 40 && el.scrollWidth > el.clientWidth + 8 && css(el).overflowX !== "visible" && css(el).scrollSnapType === "none" &&
      css(el).textOverflow !== "ellipsis" && shown(el) && !el.closest("[aria-hidden=true]") && !hinted(el) && !movers.some((mover) => el.contains(mover)) &&
      !(scrolls(css(el).overflowX) && (el.closest("pre, code") || has(el, "pre, code"))),
  )
  const cutTables = []
  const cutTexts = []
  for (const el of wider) {
    const edge = box(el).left + el.clientWidth
    const table = tables.find((t) => el.contains(t.el))
    if (table && scrolls(css(el).overflowX)) {
      const head = table.head.length ? table.head : (table.rows[0] ?? [])
      const lost = head.filter((cell) => box(cell).right > edge + 8 && (plain(cell.textContent) || table.rows.some((row) => plain(row[head.indexOf(cell)]?.textContent))))
      if (lost.length) cutTables.push({ el, text: names(lost), lost: lost.length, of: head.length })
      continue
    }
    const words = texts.filter((t) => el.contains(t.el) && box(t.el).left < edge - 4 && box(t.el).right > edge + 8 && css(t.el).textOverflow !== "ellipsis" && wider.findLast((x) => x.contains(t.el)) === el)
    if (words.length) cutTexts.push({ el, text: words[0].text, lost: words.length })
  }
  cutTables.sort((a, b) => b.lost - a.lost)
  add("columns-cut", "high", cutTables, { hidden: cutTables[0]?.lost, of: cutTables[0]?.of })
  if (phone) {
    // A column is not lost when its values moved into the rest of the row, for example under the name.
    const moved = (table, th) => {
      const at = [...th.parentElement.children].indexOf(th)
      const cells = [...table.querySelectorAll("tr, [role=row]")]
        .filter((row) => row !== th.parentElement && row.closest(TABLE) === table && row.children[at] && shown(row))
        .map((row) => [plain(row.innerText), plain(row.children[at].textContent)])
      // In a column of numbers “no access” and a dash stand for an empty cell.
      const VALUE = cells.some(([, cell]) => /\d/.test(cell)) ? /\d+(?:[\s.,]\d+)*/ : /\p{L}{3,}/u
      const values = cells.map(([text, cell]) => [text, cell.match(VALUE)?.[0]]).filter(([, value]) => value)
      const kept = values.filter(([text, value]) => new RegExp(`(?<![\\d.,])${value.replaceAll(".", "\\.")}(?!\\d)`).test(text))
      return kept.length > 0 && kept.length >= values.length * 0.6
    }
    const dropped = tables
      .map((t) => ({ el: t.el, lost: [...t.el.querySelectorAll("th, [role=columnheader]")].filter((cell) => css(cell).display === "none" && plain(cell.textContent) && !moved(t.el, cell)) }))
      .filter((t) => t.lost.length > 1)
    add("columns-dropped", "medium", dropped.map((t) => ({ el: t.el, text: names(t.lost) })), { hidden: dropped[0]?.lost.length })
  }
  const page = root === document.scrollingElement ? document.body : root
  const spare = root.scrollWidth - root.clientWidth
  // A page that must not move sideways cuts whatever sticks out. A picture may stick out on purpose, a sentence may not.
  const still = [root, page].some((el) => /hidden|clip/.test(css(el).overflowX))
  if (still) {
    const edge = box(root).left + root.clientWidth
    // Where the text itself ends. A box around it that scrolls or clips ends it earlier.
    const end = ({ el, node }) => {
      const range = document.createRange()
      range.selectNodeContents(node)
      let right = Math.max(...[...range.getClientRects()].map((r) => r.right))
      for (let at = el; right > edge + 8 && at && at !== page; at = at.parentElement) if (css(at).overflowX !== "visible") right = Math.min(right, box(at).right)
      return right
    }
    const words = texts.filter((t) => box(t.el).left < edge - 4 && !moving(t.el) && !t.el.closest("[aria-hidden=true]") && end(t) > edge + 8)
    if (words.length) cutTexts.push({ el: words[0].el, text: words[0].text, lost: words.length })
  }
  add("text-cut", "high", cutTexts, { lines: cutTexts.reduce((sum, c) => sum + c.lost, 0) })
  if (spare > 1 && !still) add("sideways", "high", [page], { by: spare })

  const short = all.filter(
    (el) =>
      ((css(el).textOverflow === "ellipsis" && el.scrollWidth > el.clientWidth + 1) || (css(el).webkitLineClamp !== "none" && el.scrollHeight > el.clientHeight + 2)) &&
      shown(el) && plain(el.textContent) && (phone || !el.closest("[title]")) && !el.closest("a[href], summary, button, [aria-describedby], [data-slot=tooltip-trigger]"),
  )
  add("text-shortened", "medium", short)
  if (phone) {
    add("hint-on-hover", "medium", all
      .filter((el) => el.title?.length > 8 && shown(el) && plain(el.innerText) && !short.includes(el) && !el.matches("a, button, input, select, textarea, iframe") && !plain(el.textContent).includes(plain(el.title)))
      .map((el) => ({ el, text: `${plain(el.innerText).slice(0, 40)}: ${el.title}` })))
  }
  const strips = tables.flatMap((t) => t.rows.flat()).filter((cell) => box(cell).width < 140 && box(cell).height > 150 && plain(cell.textContent).length > 40)
  add("column-squeezed", "medium", strips, { height: Math.round(Math.max(0, ...strips.map((cell) => box(cell).height))) })
  const big = texts.filter((t) => parseFloat(css(t.el).fontSize) >= 20 && /^[\d\s.,%+−–-]*\d[\d\s.,%]*(?:\s?\p{L}{1,6}\.?)?$/u.test(t.text))
  add("number-wraps", "medium", big.filter((t) => {
    const range = document.createRange()
    range.selectNodeContents(t.node)
    return new Set([...range.getClientRects()].map((r) => Math.round(r.top))).size > 1
  }))

  // ── words ──────────────────────────────────────────────────────────────
  const ERROR = /\b[A-Z][A-Za-z]*(?:Error|Exception)\b|\bErrno \d+|\bE(?:CONN|NOENT|TIMEDOUT|PIPE)\w*|\bTraceback\b|<\w+ error|\bat <\w+>|\b(?:fatal|panic): |\(_?\w+\.(?:c|py|js|ts):\d+\)|\bexit (?:code|status) \d+|код выхода \d+/
  const MACHINE = /\b[a-z][a-z0-9]*(?:_[a-z0-9]+)+\b|\bMozilla\/\d|(?:^|\s)\/?(?:etc|var|usr|home|opt|data|src|app|lib)\/[\w./-]+|\b[\w-]+:\d+(?:\.\d+)?b\b/
  add("raw-error", "high", lines.filter((l) => ERROR.test(l.text)))
  add("machine-words", site ? "low" : "medium", lines.filter((l) => MACHINE.test(l.text) && !ERROR.test(l.text) && !/^https?:/.test(l.text)))
  add("bare-number", "medium", lines.filter((l) => /№\s?\d+|(?:^|\b(?:issue|request|PR|task|ticket|order)\s)#\d+/i.test(l.text) && (!linked(l.el) || /^\W*(?:№|#)\s?\d+\W*$/.test(l.text))))
  add("broken-value", "high", lines.filter((l) => /\b(?:undefined|NaN|Invalid Date)\b|\[object Object\]/.test(l.text)))
  if (lang !== "en") {
    add("foreign-label", "low", lines.filter((l) => /^[a-z][a-z\s-]{3,24}$/.test(l.text) && !linked(l.el) && !nav(l.el) && !l.el.closest("td, [role=cell]") && !/mono/i.test(css(l.el).fontFamily.split(",")[0])))
    add("iso-date", "low", lines.filter((l) => /\b20\d\d-\d\d-\d\d\b/.test(l.text)))
  }
  const same = [...Map.groupBy(lines.filter((l) => l.text.length >= 12 && l.text.includes(" ") && !linked(l.el) && !/^(H[1-6]|TH|LABEL|DT)$/.test(l.el.tagName)), (l) => l.text)]
    .filter(([text, list]) => list.length >= (text.length < 24 ? 20 : 8) && !moving(list[0].el))
    .sort((a, b) => b[1].length - a[1].length)
  add("said-many-times", "medium", same.map(([, list]) => list[0]), { times: same[0]?.[1].length })
  const entries = [...new Set(lines.map((l) => l.el.closest("li, td, dd, article")).filter(Boolean))].filter((el) => shown(el) && plain(el.innerText).length > 280 && !has(el, "li, table, article, h2, h3, h4"))
  if (entries.length > 2) add("text-wall", "medium", entries, { letters: Math.max(...entries.map((el) => plain(el.innerText).length)) })
  add("line-too-long", "low", lines.filter((l) => {
    const rows = Math.round(box(l.el).height / (parseFloat(css(l.el).lineHeight) || parseFloat(css(l.el).fontSize) * 1.4))
    return rows > 1 && l.text.length / rows > 105
  }))

  // ── state of the data ──────────────────────────────────────────────────
  // What the first view already tells: its headings and alerts are the answer of the screen, the rest are details.
  const early = (el) => !nav(el) && top(el) < view * 0.95
  const calm = /(?:ничего|никто) не (?:требу|жд)[а-яё]*(?: внимания)?|внимани[ея] не требу[а-яё]*|(?:сбоев|ошибок|просроченных|проблем) нет|(?:нет|без) (?:сбоев|ошибок|просроченных|проблем)|nothing (?:needs|requires|to)|\b(?:no|zero|0|without) (?:errors?|failures?|problems?|issues?)/gi
  const answer = all.filter((el) => el.matches("h1, h2, h3, [role=alert], [role=status], [data-slot=alert]") && shown(el) && early(el)).map((el) => plain(el.textContent).replace(calm, "")).join(". ")
  const OLD = /устарел|давно не (?!было)|отста[её]т|отстают|перестал|не обновля|не приход|с тех пор|неизвестно|нет связи|\b(?:stale|outdated|out of date|behind|stopped|since then|not (?:checked|updated|refreshed)|unknown|(?:hours?|days?|weeks?) old)\b/i
  // The line under the title explains it: “checked at 13:09, something new may have come since then”.
  const under = all.filter((el) => el.matches("h1 + p, h2 + p") && shown(el) && early(el)).map((el) => plain(el.textContent))
  const stale = OLD.test([answer, ...under].join(". ")) ? [] : lines.filter((l) => l.text.length < 60 && /устарел|давно не обнов|сбор отстаёт|\bstale\b|\boutdated\b/i.test(l.text))
  add("stale-data", stale.some((l) => top(l.el) < view) ? "high" : "medium", stale)
  const NONE = /^(?:—|–|-|−|n\/a|нет|нет данных|пусто|none|empty|no data|null)?$/i
  const gaps = tables.flatMap((t) =>
    t.rows.length < 5 ? [] : t.head
      .map((th, i) => ({ el: th, text: plain(th.textContent), cells: t.rows.map((row) => row[i]).filter(Boolean) }))
      .filter((c) => c.text && c.cells.filter((cell) => NONE.test(plain(cell.textContent)) && !has(cell, "svg, img, button, input")).length >= c.cells.length * 0.8),
  )
  // A lone dash in small print is a separator, in place of a large number it means “nothing”.
  const holes = lines.filter((l) => l.text && NONE.test(l.text) && !l.el.closest(TABLE) && (/\p{L}/u.test(l.text) || parseFloat(css(l.el).fontSize) >= 20))
  add("mostly-empty", "low", [...gaps, ...(holes.length > 2 ? holes : [])], { columns: gaps.length, blocks: holes.length })
  add("round-total", "low", big.filter((t) => /^(?:250|[125]0{2,3}|10000)$/.test(t.text.replace(/[\s,.]/g, ""))))

  // ── what matters first ─────────────────────────────────────────────────
  const ALARM = /истёк|истекает|(?:^|\s)упал[оаи]?(?:\s|$)|не работает|не отвечает|не удал|ошибк|сбо[йя]|сорвал|просроч|тайм-?аут|\bexpired?\b|\bfail(?:ed|ure)?\b|\berrors?\b|\boverdue\b|\btimed? ?out\b/i
  const alarms = site ? [] : lines
    .filter((l) => !nav(l.el) && !linked(l.el))
    .map((l) => ({ ...l, text: plain(l.el.textContent) }))
    .filter(({ el, text }) => {
      const loud = ["red", "amber"].includes(signal(css(el).color) || signal(css(el).backgroundColor))
      return loud ? text.length < 90 && /\p{L}{2}/u.test(text) && (/\d/.test(text) || ALARM.test(text)) : text.length < 48 && ALARM.test(text)
    })
  // A wider list than ALARM: here it only decides whether the screen speaks, so a vague word does no harm.
  const TROUBLE = new RegExp(`${ALARM.source}|${OLD.source}|внимани|срочно|кончи|кончают|застря|зависл|не дош|не сделан|не собран|неизвестно|хватит на|останови|сломал|\\battention\\b|\\burgent|\\bruns? out\\b|\\brunning out\\b|\\bstuck\\b|\\bbroken\\b|\\bblocked\\b|\\bmissing\\b|\\bunknown\\b`, "i")
  const speaks = TROUBLE.test(answer) || lines.some((l) => early(l.el) && TROUBLE.test(plain(l.el.textContent).replace(calm, "")))
  // The same mark on many rows is a state in a list, not an alarm.
  const kinds = Map.groupBy(alarms, (l) => l.text.replace(/\d+/g, "0"))
  // A link in the first view that leads down to the alarm has already told about it.
  const led = all.filter((el) => el.matches("a[href*='#']") && el.pathname === location.pathname && shown(el) && early(el)).map((el) => document.getElementById(decodeURIComponent(el.hash.slice(1))))
  const rare = alarms.filter((l) => kinds.get(l.text.replace(/\d+/g, "0")).length <= 3 && !led.some((target) => target?.contains(l.el)))
  if (rare.length && !TROUBLE.test(answer) && !rare.some((l) => top(l.el) < view * 0.95)) {
    const screens = top(rare[0].el) / view
    add("alarm-below", screens > 1.5 ? "high" : "medium", rare, { screens: Math.ceil(screens) })
  }
  // A plus or a minus already says which way it went, so only bare numbers count.
  const NUMBER = /^[≈~<>]?\s?[\d\s.,]*\d[\d\s.,]*(?:\s?(?:%|₽|\$|€|мс|с|сек|мин|ч|дн\.?|КБ|МБ|ГБ|ms|s|min|h|d|KB|MB|GB))?$/
  const coloured = texts.filter((t) => NUMBER.test(t.text) && signal(css(t.el).color)).filter((t) => {
    const cell = t.el.closest("td, th, li, dd, [role=cell]") ?? t.el.parentElement
    return !has(cell, "svg, img") && !/\p{L}{3,}/u.test(plain(cell.textContent).replace(t.text, ""))
  })
  if (coloured.length > 1) add("colour-only", "medium", coloured)

  // ── size of the screen ─────────────────────────────────────────────────
  const screens = root.scrollHeight / view
  const jumps = all.filter((el) => el.matches("a[href^='#'], [role=tab]") && shown(el)).length
  const limit = (phone ? 10 : 6) * (site ? 2 : 1)
  if (screens > limit && jumps < 3) add("too-long", screens > limit * 2 ? "high" : "medium", [headings.at(-1) ?? document.body], { screens: Math.round(screens) })
  const long = tables.filter((t) => t.rows.length > 30 && !has(t.el, "[aria-sort], th button, th a, [role=columnheader] button") && !has(t.el.closest("section, article, [data-slot=card]") ?? t.el.parentElement, "input, nav, [role=searchbox]"))
  add("table-without-search", "medium", long.map((t) => ({ el: t.el, text: names(t.head) })), { rows: Math.max(0, ...long.map((t) => t.rows.length)) })
  const twins = [...Map.groupBy(tables.filter((t) => t.head.length > 1), (t) => names(t.head))].filter(([, list]) => list.length > 2).sort((a, b) => b[1].length - a[1].length)
  add("same-table", "medium", twins.map(([text, list]) => ({ el: list[0].el, text })), { times: twins[0]?.[1].length })

  // ── controls ───────────────────────────────────────────────────────────
  const controls = all.filter((el) => el.matches("a[href], button, select, summary, input:not([type=hidden]), textarea, [role=button], [role=tab], [role=menuitem], [role=switch], [role=checkbox]") && shown(el) && !el.disabled)
  const byId = (ids) => (ids ?? "").split(" ").map((id) => document.getElementById(id)?.textContent ?? "").join(" ")
  const inside = (el) => [...el.querySelectorAll("img[alt], svg title, [aria-label]")].map((x) => x.alt || x.getAttribute("aria-label") || x.textContent).join(" ")
  // A switch gets its name from the <label> around it, like an input does.
  const labels = (el) => [...(el.labels ?? [])].map((label) => label.textContent).join(" ")
  const named = (el) => plain(el.getAttribute("aria-label") || byId(el.getAttribute("aria-labelledby")) || el.textContent || labels(el) || el.title || inside(el))
  // Decoration that is hidden from screen readers needs no name.
  const silent = (el) => el.closest("[aria-hidden=true], [inert]") !== null
  add("control-without-name", "high", controls.filter((el) => el.matches("a, button, [role=button]") && !silent(el) && !named(el)))
  add("field-without-label", "medium", controls
    .filter((el) => el.matches("input:not([type=submit]):not([type=button]), select, textarea") && !el.labels?.length && !el.getAttribute("aria-label") && !el.getAttribute("aria-labelledby") && !el.title && !silent(el))
    .map((el) => ({ el, text: el.placeholder || el.name || el.type })))
  const icons = controls.filter((el) => nav(el) && el.origin === location.origin && has(el, "svg, img") && !plain(el.innerText) && box(el).width < 64)
  if (icons.length > 4) add("icons-without-words", "medium", icons.map((el) => ({ el, text: named(el) || "?" })))
  const system = controls.filter(
    (el) =>
      (el.matches("select") && !["none", "base-select"].includes(css(el).appearance)) ||
      (el.matches("summary") && css(el).display === "list-item" && css(el).listStyleType !== "none") ||
      el.matches("input:is([type=date], [type=time], [type=datetime-local], [type=month], [type=color], [type=range], [type=file])"),
  )
  add("system-control", "low", system.map((el) => ({ el, text: el.selectedOptions?.[0]?.text ?? (plain(el.textContent) || el.type) })))
  add("target-too-small", "medium", controls.filter((el) => {
    const b = box(el)
    if (Math.min(b.width, b.height) >= 24 || css(el).display === "inline" || el.closest("p")) return false
    const x = b.left + b.width / 2
    const y = b.top + b.height / 2
    // WCAG 2.2: a circle of 24 pixels around the target must not touch another one
    return controls.some((other) => {
      if (other === el || other.contains(el) || el.contains(other)) return false
      const o = box(other)
      return Math.hypot(Math.max(o.left - x, 0, x - o.right), Math.max(o.top - y, 0, y - o.bottom)) < 12
    })
  }))
  const METER = "[role=progressbar], [role=meter], [role=slider], [role=scrollbar], progress, meter"
  add("bar-without-value", "low", all.filter((el) => {
    const b = box(el)
    if (b.height > 12 || b.height < 3 || b.width < 40 || el.childElementCount !== 1 || own(el) || parseFloat(css(el).borderTopLeftRadius) < b.height / 2 - 0.5 || !shown(el)) return false
    const fill = el.firstElementChild
    return css(fill).position !== "fixed" && box(fill).height >= b.height - 1 && !fill.childElementCount && !own(fill) && rgba(css(fill).backgroundColor)[3] > 0.2 && rgba(css(el).backgroundColor)[3] > 0.02 && !el.closest(METER) && !el.closest("button, [aria-hidden=true]")
  }).map((el) => ({ el, text: plain((el.closest("tr, li, article, section") ?? el.parentElement).textContent) })))

  // ── reading ────────────────────────────────────────────────────────────
  let worst = 21
  add("low-contrast", "medium", [...new Set(texts.map((t) => t.el))].filter((el) => {
    const { fontSize, fontWeight, color } = css(el)
    const under = back(el)
    if (!under || el.closest("[disabled], [aria-disabled=true], [aria-hidden=true], [inert]")) return false
    let faint = 1
    for (let at = el; at; at = at.parentElement) faint *= parseFloat(css(at).opacity)
    const [r, g, b, a] = rgba(color)
    const size = parseFloat(fontSize)
    const ratio = contrast(over([r, g, b, a * faint], under), under)
    const pale = ratio < (size >= 24 || (size >= 18.66 && fontWeight >= 700) ? 3 : 4.5) - 0.05
    if (pale) worst = Math.min(worst, ratio)
    return pale
  }), { worst: Math.round(worst * 10) / 10 })
  const letters = (list) => list.reduce((sum, t) => sum + t.text.length, 0)
  const tiny = texts.filter((t) => parseFloat(css(t.el).fontSize) < 12)
  if (letters(tiny) > letters(texts) * 0.02) add("text-too-small", "low", tiny, { share: Math.round((letters(tiny) / letters(texts)) * 100) })
  // A heading may be hidden from sight and still be read aloud.
  if (![...document.querySelectorAll("h1")].some((h) => h.checkVisibility())) add("no-page-title", "low", [{ el: document.body, text: document.title }])
  add("heading-skipped", "low", headings.filter((h, i) => i && +h.tagName[1] > +headings[i - 1].tagName[1] + 1))
  add("picture-missing", "medium", all.filter((el) => el.tagName === "IMG" && el.complete && !el.naturalWidth && el.currentSrc && shown(el)).map((el) => ({ el, text: el.alt || el.currentSrc })))
  add("chart-without-words", "low", all
    .filter((el) => el.matches("svg, canvas") && box(el).width > 200 && box(el).height > 80 && shown(el) && !linked(el) && !el.closest("[aria-label], [aria-labelledby], [aria-hidden=true], figure:has(figcaption)") && !has(el, "title"))
    .map((el) => ({ el, text: plain(el.textContent).slice(0, 60) })))

  globalThis.__gooseuiMarks = marked
  const order = { high: 0, medium: 1, low: 2 }
  return {
    url: location.href,
    title: plain(headings[0]?.textContent) || document.title,
    width: W,
    screens: +screens.toFixed(1),
    height: Math.round(root.scrollHeight + H - view),
    alarms: rare.slice(0, 8).map((t) => t.text.slice(0, 80)),
    speaks,
    findings: found.sort((a, b) => order[a.level] - order[b.level]),
  }
}

/** Findings that need several screens: a silent first screen and things common to all of them. */
export function compareScreens(reports) {
  const widest = Math.max(...reports.map((r) => r.width))
  const wide = reports.filter((r) => r.width === widest)
  const [home, ...rest] = wide
  const loud = rest.filter((r) => r.alarms.length)
  if (home && !home.alarms.length && !home.speaks && loud.length) {
    home.findings.unshift({
      id: "home-silent", level: "high", count: loud.length, measure: { screens: loud.length },
      where: loud.slice(0, 5).map((r) => ({ section: r.title, text: r.alarms[0], selector: "", top: 0, url: r.url })),
    })
  }
  // The same place on most screens belongs to the shared frame, say it once.
  const key = (report, f) => `${report.width} ${f.id} ${f.where[0]?.selector}`
  const count = new Map()
  for (const report of reports) for (const f of report.findings) count.set(key(report, f), (count.get(key(report, f)) ?? 0) + 1)
  const told = new Set()
  for (const report of reports) {
    report.findings = report.findings.filter((f) => {
      f.everywhere = wide.length > 2 && Boolean(f.where[0]?.selector) && count.get(key(report, f)) > wide.length * 0.6
      if (!f.everywhere) return true
      const first = !told.has(key(report, f))
      told.add(key(report, f))
      return first
    })
  }
  return reports
}

const words = {
  ru: {
    title: "Проверка экранов", high: "важно", medium: "заметно", low: "мелочь", phone: "телефон", desktop: "компьютер",
    everywhere: "на всех экранах", fix: "Что сделать", use: "Взять", clean: "Замечаний нет.", failed: "Страница не открылась",
    places: "мест", screens: "экранов", first: "Начать с этого", ask: "Этого программа не видит. Ответьте, глядя на снимки:", shot: "Снимок, нажмите, чтобы увеличить",
  },
  en: {
    title: "Screen check", high: "important", medium: "noticeable", low: "minor", phone: "phone", desktop: "desktop",
    everywhere: "on every screen", fix: "What to do", use: "Use", clean: "Nothing found.", failed: "The page did not open",
    places: "places", screens: "screens", first: "Start with these", ask: "A program cannot see this. Answer while looking at the screenshots:", shot: "Screenshot, press to enlarge",
  },
}
const device = (report, t) => `${report.width < 700 ? t.phone : t.desktop} ${report.width}`
const LEVELS = ["high", "medium", "low"]

/** Findings of all screens together: what is wrong and on how many screens, the worst first. */
export function summary(reports) {
  const all = new Map()
  for (const report of reports) {
    for (const { id, level } of report.findings) {
      const row = all.get(id) ?? { id, level, urls: new Set() }
      if (LEVELS.indexOf(level) < LEVELS.indexOf(row.level)) row.level = level
      row.urls.add(report.url)
      all.set(id, row)
    }
  }
  return [...all.values()].sort((a, b) => LEVELS.indexOf(a.level) - LEVELS.indexOf(b.level) || b.urls.size - a.urls.size)
}

// The same words in several places take one line.
const together = (where) => [...Map.groupBy(where, (place) => `${place.section}\n${place.text}`).values()]
const more = (count, label) => (count > 1 ? `, ${label}: ${count}` : "")

export function explain(reports, lang = "en") {
  const t = words[lang]
  const out = [`${t.title}. ${t.first}:`]
  for (const { id, level, urls } of summary(reports).slice(0, 5)) out.push(`  [${t[level]}] ${rules[id][lang][0]}${more(urls.size, t.screens)}`)
  if (out.length === 1) out[0] = `${t.title}. ${t.clean}`
  for (const report of reports) {
    out.push(`\n${report.title || report.url} · ${device(report, t)} · ${report.url}`)
    if (report.error) out.push(`  ${t.failed}: ${report.error}`)
    else if (!report.findings.length) out.push(`  ${t.clean}`)
    for (const f of report.findings) {
      const [title, , fix] = rules[f.id][lang]
      const { use } = rules[f.id]
      out.push(`  [${t[f.level]}] ${title}${more(f.count, t.places)}${f.everywhere ? ` (${t.everywhere})` : ""}`)
      for (const same of together(f.where).slice(0, 3)) {
        const [{ section, text }] = same
        out.push(`      ${section ? `${section}: ` : ""}«${text.slice(0, 90)}»${same.length > 1 ? ` ×${same.length}` : ""}`)
      }
      out.push(`      ${fix}${use.length ? ` ${t.use}: ${use.map((name) => `@gooseui/${name}`).join(", ")}.` : ""}`)
    }
  }
  return `${out.join("\n")}\n\n${t.ask}\n${questions[lang].map((q) => `  - ${q}`).join("\n")}\n`
}

const escape = (text) => String(text).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c])

/** One file to open in a browser: a picture of every screen with numbered places and what to do with them. */
export function page(reports, lang = "en") {
  const t = words[lang]
  const docs = `https://gooseui.pro${lang === "ru" ? "/ru" : ""}/docs/components/`
  const top = summary(reports).map(({ id, level, urls }) => `<li class="${level}">${escape(rules[id][lang][0])} <small>${t[level]}${more(urls.size, t.screens)}</small></li>`).join("")
  const screens = reports.map((report) => {
    let last = 0
    const found = report.findings.map((f) => {
      const [title, why, fix] = rules[f.id][lang]
      const numbers = new Map(f.where.map((place) => [place, place.mark == null ? "" : `<b>${++last}</b>`]))
      const places = together(f.where).map((same) => `<li>${same.map((place) => numbers.get(place)).join("")}<span>${same[0].section ? `${escape(same[0].section)}: ` : ""}«${escape(same[0].text)}»</span></li>`).join("")
      const use = rules[f.id].use.map((name) => `<a href="${docs}${name}">${name}</a>`).join(", ")
      return `<li class="${f.level}"><h3>${escape(title)}</h3><small>${t[f.level]}${more(f.count, t.places)}${f.everywhere ? `, ${t.everywhere}` : ""}</small><p>${escape(why)}</p><ul>${places}</ul><p><strong>${t.fix}.</strong> ${escape(fix)}${use ? ` ${t.use}: ${use}.` : ""}</p></li>`
    }).join("")
    const text = report.error ? `${t.failed}: ${escape(report.error)}` : t.clean
    const shot = report.shot ? `<button class="shot" aria-label="${t.shot}" onclick="this.classList.toggle('big')"><img alt="" src="data:image/webp;base64,${report.shot}"></button>` : ""
    return `<section><h2>${escape(report.title || report.url)}</h2><small>${device(report, t)} · <a href="${escape(report.url)}">${escape(report.url)}</a></small><div class="both">${found ? `<ol>${found}</ol>` : `<p>${text}</p>`}${shot}</div></section>`
  }).join("\n")
  return `<!doctype html><html lang="${lang}"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>${t.title}</title><style>
:root{color-scheme:light dark;--line:light-dark(#ddd,#333)}
body{font:1rem/1.5 system-ui;max-width:75rem;margin:0 auto;padding:1.5rem}h1{font-size:1.75rem}h2,h3{margin:0;font-size:1.375rem}h3{font-size:1.0625rem}p{margin:.25rem 0}
small,li ul{color:light-dark(#666,#aaa);font-size:.875rem}section{border-top:1px solid var(--line);margin-top:2rem;padding-top:2rem}
.both{display:grid;gap:2rem;margin-top:1rem}@media(min-width:56rem){.both{grid-template-columns:1fr 26rem}}
ol,ul{list-style:none;margin:0;padding:0;display:grid;gap:1.5rem;align-content:start}ul,ol.top{gap:.375rem}li ul{margin:.5rem 0}li ul li{display:flex;flex-wrap:wrap;gap:.25rem;overflow-wrap:anywhere}li ul span{flex:1 1 60%;margin-inline-start:.25rem}
ol>li{border-inline-start:3px solid var(--line);padding-inline-start:1rem}ol>.high{border-color:#d33}ol>.medium{border-color:#d90}
b{min-width:1.375rem;height:1.375rem;border-radius:1rem;background:#c22;color:#fff;text-align:center;font-size:.75rem;line-height:1.375rem}
.shot{all:unset;cursor:zoom-in;display:block;position:sticky;top:1rem;max-height:90vh;overflow:auto;align-self:start;border:1px solid var(--line);border-radius:.5rem}.shot:focus-visible{outline:3px solid #48f}.shot img{display:block;width:100%}
.shot.big{position:fixed;inset:0;max-height:none;z-index:1;cursor:zoom-out;background:Canvas;border-radius:0}.big img{width:auto;max-width:none;margin:auto}
</style><h1>${t.title}</h1>${top ? `<p>${t.first}:</p><ol class="top">${top}</ol>` : `<p>${t.clean}</p>`}${screens}<section><h2>${t.ask}</h2><ul>${questions[lang].map((q) => `<li>${escape(q)}</li>`).join("")}</ul></section></html>`
}

// ── browser ──────────────────────────────────────────────────────────────
const pause = (ms) => new Promise((done) => setTimeout(done, ms))
// Gives up after a while and does not keep the program running for that.
const atMost = (ms, promise) => Promise.race([promise, new Promise((done) => setTimeout(done, ms).unref())])

export function findChrome() {
  const local = process.env.LOCALAPPDATA ?? ""
  const list = [
    process.env.CHROME_PATH,
    "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
    "/Applications/Chromium.app/Contents/MacOS/Chromium",
    "/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge",
    "/usr/bin/google-chrome-stable", "/usr/bin/google-chrome", "/usr/bin/chromium", "/usr/bin/chromium-browser",
    "C:/Program Files/Google/Chrome/Application/chrome.exe",
    `${local}/Google/Chrome/Application/chrome.exe`,
    "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",
  ]
  return list.find((path) => path && existsSync(path))
}

/** The DevTools protocol over a plain WebSocket, so that nothing has to be installed. */
async function openBrowser(connect) {
  let address = connect && (await (await fetch(new URL("/json/version", connect))).json()).webSocketDebuggerUrl
  let stop = () => {}
  if (!address) {
    const program = findChrome()
    if (!program) throw new Error("Chrome is not found. Set CHROME_PATH or use --connect.")
    const profile = mkdtempSync(join(tmpdir(), "gooseui-screen-"))
    // Chrome refuses to run as root with its sandbox, which is how most containers run it.
    const root = process.getuid?.() === 0 ? ["--no-sandbox"] : []
    const chrome = spawn(program, [...root, "--headless=new", "--remote-debugging-port=0", `--user-data-dir=${profile}`, "--no-first-run", "--no-default-browser-check", "--hide-scrollbars", "--mute-audio", "about:blank"], { stdio: "ignore" })
    const gone = new Promise((done) => chrome.once("exit", done))
    stop = async () => {
      chrome.kill()
      await atMost(5000, gone)
      rmSync(profile, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 })
    }
    const file = join(profile, "DevToolsActivePort")
    for (let n = 0; n < 150 && !address; n++) {
      await pause(100)
      const [port, path] = existsSync(file) ? readFileSync(file, "utf8").split("\n") : []
      if (path) address = `ws://127.0.0.1:${port}${path}`
    }
    if (!address) {
      await stop()
      throw new Error("Chrome did not start")
    }
  }
  const socket = new WebSocket(address)
  await new Promise((done, fail) => {
    socket.onopen = done
    socket.onerror = () => fail(new Error("Cannot connect to Chrome"))
  })
  const waiting = new Map()
  const listeners = new Set()
  let last = 0
  socket.onmessage = ({ data }) => {
    const message = JSON.parse(data)
    if (!message.id) {
      for (const listen of listeners) listen(message)
      return
    }
    const { done, fail } = waiting.get(message.id) ?? {}
    waiting.delete(message.id)
    if (message.error) fail?.(new Error(message.error.message))
    else done?.(message.result)
  }
  socket.onclose = () => {
    for (const { fail } of waiting.values()) fail(new Error("Chrome closed the connection"))
  }
  const send = (method, params = {}, sessionId) =>
    new Promise((done, fail) => {
      waiting.set(++last, { done, fail })
      socket.send(JSON.stringify({ id: last, method, params, sessionId }))
    })
  return {
    send,
    listeners,
    own: !connect,
    async close() {
      socket.close()
      await stop()
    },
  }
}

// Scroll through the page so that lazy pictures and lists appear, then return to the top.
const reveal = `(async () => {
  const all = [document.scrollingElement, ...document.querySelectorAll("*")].filter(e => e.scrollHeight > e.clientHeight + 4 && e.clientHeight > innerHeight / 2)
  for (const e of all) { for (let y = 0; y < Math.min(e.scrollHeight, 20000); y += 700) { e.scrollTop = y; await new Promise(r => setTimeout(r, 40)) } e.scrollTop = 0 }
  await document.fonts.ready
})()`
// Text that is still fading in looks pale. Wait until it stops, two seconds at most.
const settle = `(async () => {
  const faint = () => [...document.querySelectorAll("[style*=opacity]")].map(e => e.style.opacity).join()
  const moving = () => document.getAnimations().some(a => a.playState === "running" && Number.isFinite(a.effect?.getComputedTiming().endTime))
  for (let n = 0, was; n < 10; n++) {
    const now = faint()
    if (now === was && !moving()) return
    was = now
    await new Promise(r => setTimeout(r, 200))
  }
})()`
const outline = `(() => {
  const places = globalThis.__gooseuiMarks.map(e => e.getBoundingClientRect())
  places.forEach((b, i) => {
    if (b.width >= innerWidth - 2 && b.height >= innerHeight - 2) return
    const x = Math.max(0, b.left - 3), frame = document.createElement("div")
    frame.style.cssText = \`all:initial;position:fixed;z-index:2147483647;pointer-events:none;box-sizing:border-box;border:2px solid #e02;border-radius:6px;left:\${x}px;top:\${b.top - 3}px;width:\${Math.min(innerWidth - x, b.width + 6)}px;height:\${b.height + 6}px\`
    const n = document.createElement("div")
    n.textContent = i + 1
    n.style.cssText = "all:initial;position:absolute;left:-2px;top:-10px;min-width:20px;height:20px;border-radius:10px;background:#e02;color:#fff;font:bold 12px/20px system-ui;text-align:center"
    frame.append(n); document.documentElement.append(frame)
  })
})()`

async function look(browser, url, width, { wait, theme, shots, lang }) {
  // Pages in one profile influence each other through cookies and storage.
  const profile = browser.own ? await browser.send("Target.createBrowserContext") : {}
  const { targetId } = await browser.send("Target.createTarget", { url: "about:blank", ...profile })
  const { sessionId } = await browser.send("Target.attachToTarget", { targetId, flatten: true })
  const send = (method, params) => browser.send(method, params, sessionId)
  const errors = []
  let status = 0
  let loaded
  const load = new Promise((done) => (loaded = done))
  const listen = ({ method, params, sessionId: from }) => {
    if (from !== sessionId) return
    if (method === "Page.loadEventFired") loaded()
    if (method === "Runtime.exceptionThrown") errors.push(params.exceptionDetails.exception?.description ?? params.exceptionDetails.text)
    if (method === "Runtime.consoleAPICalled" && params.type === "error") errors.push(params.args.map((a) => a.value ?? a.description ?? "").join(" "))
    if (method === "Network.responseReceived" && params.type === "Document" && !status) status = params.response.status
  }
  browser.listeners.add(listen)
  const run = async (expression) => {
    const { result, exceptionDetails } = await send("Runtime.evaluate", { expression, awaitPromise: true, returnByValue: true })
    if (exceptionDetails) throw new Error(exceptionDetails.exception?.description ?? exceptionDetails.text)
    return result.value
  }
  const phone = width < 700
  const size = (height) => send("Emulation.setDeviceMetricsOverride", { width, height, deviceScaleFactor: 1, mobile: phone })
  try {
    await Promise.all(["Page", "Runtime", "Network"].map((name) => send(`${name}.enable`)))
    await size(phone ? 844 : 900)
    await send("Emulation.setTouchEmulationEnabled", { enabled: phone })
    await send("Emulation.setEmulatedMedia", { features: [{ name: "prefers-reduced-motion", value: "reduce" }, ...(theme ? [{ name: "prefers-color-scheme", value: theme }] : [])] })
    if (lang) await send("Emulation.setLocaleOverride", { locale: lang })
    const { errorText } = await send("Page.navigate", { url })
    if (status < 400 && !errorText) await atMost(30_000, load)
    if (status >= 400) throw new Error(`HTTP ${status}`)
    if (errorText) throw new Error(errorText)
    await pause(wait)
    await run(reveal)
    await run(settle)
    const report = await run(`(${auditScreen})()`)
    const own = [...new Set(errors.map((text) => String(text).split("\n")[0].slice(0, 160)))].filter(Boolean)
    if (own.length) report.findings.push({ id: "page-errors", level: "medium", count: own.length, measure: {}, where: own.slice(0, 5).map((text) => ({ section: "", text, selector: "", top: 0 })) })
    if (shots) {
      await size(Math.min(report.height, 9000))
      await pause(300)
      await run(outline)
      report.shot = (await send("Page.captureScreenshot", { format: "webp", quality: 55 })).data
    }
    return { ...report, url }
  } catch (error) {
    return { url, width, title: "", error: error.message, alarms: [], findings: [] }
  } finally {
    browser.listeners.delete(listen)
    await browser.send("Target.closeTarget", { targetId }).catch(() => {})
    if (browser.own) await browser.send("Target.disposeBrowserContext", profile).catch(() => {})
  }
}

export async function checkScreens(urls, { widths = [390, 1440], connect, wait = 800, theme, shots = false, lang } = {}) {
  const browser = await openBrowser(connect)
  try {
    const jobs = urls.flatMap((url) => widths.map((width) => ({ url, width })))
    const reports = []
    // Three local pages at a time. A public site gets them one by one, it may refuse a burst of requests.
    const local = urls.every((url) => /^(localhost|127\..*|\[::1\]|)$/.test(new URL(url).hostname))
    await Promise.all(Array.from({ length: Math.min(local ? 3 : 1, jobs.length) }, async () => {
      for (let job = jobs.shift(); job; job = jobs.shift()) reports.push(await look(browser, job.url, job.width, { wait, theme, shots, lang }))
    }))
    reports.sort((a, b) => urls.indexOf(a.url) - urls.indexOf(b.url) || b.width - a.width)
    return compareScreens(reports)
  } finally {
    await browser.close()
  }
}

// Links in the path are resolved: macOS keeps temporary files behind one.
if (process.argv[1] && realpathSync(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const { values, positionals } = parseArgs({
    allowPositionals: true,
    options: {
      widths: { type: "string", default: "390,1440" },
      lang: { type: "string", default: "en" },
      theme: { type: "string" },
      wait: { type: "string", default: "800" },
      html: { type: "string" },
      json: { type: "string" },
      connect: { type: "string" },
    },
  })
  if (!positionals.length || !words[values.lang]) {
    console.error("Usage: node check-screen.mjs <url...> [--widths 390,1440] [--lang en|ru] [--theme light|dark] [--wait ms] [--html file] [--json file] [--connect http://127.0.0.1:9222]")
    process.exit(2)
  }
  const reports = await checkScreens(positionals, {
    widths: values.widths.split(",").map(Number), connect: values.connect, wait: Number(values.wait), theme: values.theme, shots: Boolean(values.html), lang: values.lang,
  })
  console.log(explain(reports, values.lang))
  if (values.html) writeFileSync(values.html, page(reports, values.lang))
  if (values.json) {
    const plain = reports.map(({ shot, ...report }) => ({
      ...report,
      findings: report.findings.map((f) => ({ ...f, title: rules[f.id][values.lang][0], fix: rules[f.id][values.lang][2], use: rules[f.id].use })),
    }))
    writeFileSync(values.json, JSON.stringify(plain, null, 1))
  }
  process.exitCode = reports.some((r) => r.error) ? 2 : reports.some((r) => r.findings.some((f) => f.level === "high")) ? 1 : 0
}
