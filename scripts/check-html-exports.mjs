// The single HTML format (standalone HTML + CSS + optional vanilla JS) end to end, without posting any Pens:
// - every export as the docs submit it to CodePen, in two themes and two widths;
// - the snippet shape, "Copy everything" and the llms Markdown carry only that format, no Tailwind;
// - the docs format switcher (React / HTML, Tailwind / CSS Modules for React) in a real browser;
// - the published Switch CSS Module.
//   CHROME_CHANNEL=chrome (default) or CHROME_PATH=/path/to/chrome, ONLY=slug,slug
//   SHARD=2/3 checks a part of the exports, see scripts/shard.mjs
//   OLD_SNIPPETS=path/to/old html-snippets.generated.ts + COMPARE_DIR=dir: compare with earlier exports
import assert from "node:assert/strict"
import { mkdirSync, readFileSync, writeFileSync } from "node:fs"
import { createRequire } from "node:module"
import path from "node:path"
import { firstShard, inParallel, shard } from "./shard.mjs"

const require = createRequire(import.meta.url)
const { chromium } = require("playwright-core")
const { codePenPayload, htmlBundle } = require("../components/docs/html-snippet.ts")
const { HTML_SNIPPETS } = require("../components/docs/html-snippets.generated.ts")
const { lintPlain, plainSource, themeTokens } = require("./plain-css.ts")
const { pageMarkdown } = require("../lib/llms.ts")
const { docsNavigation } = require("../lib/config/docs-navigation.ts")
const { build } = createRequire(require.resolve("tsx/package.json"))("esbuild")
let axe = null
try { axe = require.resolve("axe-core/axe.min.js") } catch {}

const MODES = [
  { name: "dark 375", width: 375, dark: true, motion: "reduce" },
  { name: "light 1100", width: 1100, dark: false, motion: "no-preference" },
]
const settle = (page, mode) => page.waitForTimeout(mode.motion === "reduce" ? 50 : 700)

/** The page CodePen builds: html_classes on <html>, CSS in <head>, JS after the markup. */
const penDocument = (pen) =>
  `<!doctype html><html class="${pen.html_classes}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width"><style>${pen.css}</style></head><body>${pen.html}<script>${pen.js}</script></body></html>`

async function open(page, slug, snippet, mode) {
  const pen = codePenPayload(slug, snippet, mode.dark)
  await page.goto("about:blank")
  await page.setViewportSize({ width: mode.width, height: 800 })
  await page.emulateMedia({ colorScheme: mode.dark ? "dark" : "light", reducedMotion: mode.motion })
  await page.mouse.move(0, 0)
  await page.setContent(penDocument(pen), { waitUntil: "domcontentloaded" })
  return pen
}

/** Visible means a box, not hidden, and no transparent ancestor. */
const visibleFn = `(el) => {
  if (!el) return false
  const box = el.getBoundingClientRect()
  if (box.width < 1 || box.height < 1) return false
  if (getComputedStyle(el).visibility !== "visible") return false
  for (let n = el; n instanceof Element; n = n.parentElement) if (Number(getComputedStyle(n).opacity) === 0) return false
  return true
}`
const isVisible = (page, selector) => page.evaluate(([s, fn]) => (0, eval)(fn)(document.querySelector(s)), [selector, visibleFn])

/** Fields a snippet may have: one HTML format, plus the published CSS Module for React. */
const SNIPPET_KEYS = new Set(["html", "css", "js", "docs", "module"])
const TAILWIND_CSS = /--tw-|@(apply|tailwind|utility|theme|config|layer|custom-variant)\b/

/** The exported files are exactly the hand-written sources, plus the theme tokens they read. */
function sourceProblems(slug, snippet) {
  const problems = []
  const extra = Object.keys(snippet).filter((key) => !SNIPPET_KEYS.has(key))
  if (extra.length) problems.push(`unexpected snippet fields: ${extra.join(", ")}`)
  const source = plainSource(slug)
  if (snippet.html !== source.html) problems.push("html differs from scripts/html-plain")
  if (snippet.js !== source.js) problems.push("js differs from scripts/html-plain")
  if (!snippet.css.endsWith(`\n\n${source.css}`)) problems.push("css does not end with scripts/html-plain css")
  const tokens = snippet.css.slice(0, -source.css.length - 2)
  if (!/^\/\* GooseUI theme tokens[^]*\n:root \{[^]*\n\.dark \{[^]*\}$/.test(tokens)) problems.push("css prefix is not just the theme tokens")
  if (themeTokens(readFileSync("app/globals.css", "utf8"), `var(--background) var(--foreground)\n${source.css}\n${source.html}\n${source.js ?? ""}`) !== tokens)
    problems.push("theme tokens out of date")
  if (TAILWIND_CSS.test(snippet.css)) problems.push("Tailwind in the export css")
  if (/<script\b|<link\b|esm\.sh|unpkg\.com|jsdelivr|cdn\.tailwindcss/i.test(snippet.html + (snippet.js ?? "")))
    problems.push("external script or stylesheet in the export")
  if (/\bimport\s*[{*(\s"']|\brequire\(|\bReact\b/.test(snippet.js ?? "")) problems.push("framework or module import in the script")
  return problems
}

/** "Copy everything" hands over the same three files, nothing about Tailwind. */
function bundleProblems(slug, snippet) {
  const problems = []
  const bundle = htmlBundle(slug, snippet)
  for (const [lang, code] of [["html", snippet.html], ["css", snippet.css], ["js", snippet.js]])
    if (code && !bundle.includes("```" + lang + "\n" + code + "\n```")) problems.push(`copy bundle lacks ${lang}`)
  if (!snippet.js && /```js/.test(bundle)) problems.push("copy bundle has a script section without a script")
  if (/tailwind/i.test(bundle.replaceAll("no Tailwind", ""))) problems.push("copy bundle mentions Tailwind")
  if (!bundle.endsWith(`Docs: https://gooseui.pro${snippet.docs}`)) problems.push("copy bundle lacks the docs link")
  return problems
}

/**
 * The Markdown page (/docs/<kind>/<slug>.md, llms-full.txt) of every export has exactly the HTML
 * section. The generator already checks that the docs page exists; a page missing from the
 * navigation is not listed in llms.txt, so it is reported (outOfNav) and checked by its route.
 */
const outOfNav = []
function markdownProblems(slug, snippet) {
  const problems = []
  const [, kind] = snippet.docs.match(/^\/docs\/(components|effects)\//) ?? []
  if (!kind) return [`docs route ${snippet.docs} is neither a component nor an effect`]
  let item = docsNavigation.find((s) => s.slug === kind)?.items.find((i) => i.slug === slug && i.href === snippet.docs)
  if (!item) {
    outOfNav.push(slug)
    item = { slug, href: snippet.docs, title: slug }
  }
  const md = pageMarkdown(kind, item)
  const html = md.slice(md.indexOf("\n## HTML"))
  if (!md.includes("\n## HTML")) return ["llms Markdown has no HTML section"]
  if ((md.match(/\n## HTML/g) ?? []).length !== 1) problems.push("llms Markdown has more than one HTML section")
  for (const [lang, code] of [["html", snippet.html], ["css", snippet.css], ["js", snippet.js]])
    if (code && !html.includes("```" + lang + "\n" + code + "\n```")) problems.push(`llms Markdown lacks ${lang}`)
  if (/tailwind/i.test(html.replaceAll("No Tailwind", ""))) problems.push("llms HTML section mentions Tailwind")
  return problems
}

function payloadProblems(slug, snippet, pen, dark) {
  const problems = []
  if (pen.html !== snippet.html) problems.push("payload html is not the export markup")
  if (!pen.css.startsWith(snippet.css)) problems.push("payload css is not the export css")
  if (pen.js !== (snippet.js ?? "")) problems.push("payload js is not the export script")
  if (pen.html_classes !== (dark ? "dark" : "")) problems.push("html_classes " + pen.html_classes)
  if (pen.editors !== (pen.js ? "111" : "110")) problems.push("editors " + pen.editors)
  if (!pen.description.endsWith(snippet.docs)) problems.push("description lacks docs link")
  for (const [, cls] of pen.html.matchAll(/\bclass="([^"]*)"/g))
    for (const name of cls.split(/\s+/).filter(Boolean)) if (!name.startsWith("goose-")) problems.push("non-goose class " + name)
  if (/--tw-|@(apply|tailwind|utility|theme|config|layer)\b|\\[:[/]/.test(pen.css)) problems.push("Tailwind output in css")
  if (/sparkles/i.test(pen.html + pen.js)) problems.push("Sparkles icon")
  const usesTokens = /var\(--(background|foreground|primary|border|muted|card|ring|input|accent|chart|destructive|popover|secondary)/.test(pen.css)
  if (usesTokens && !/^\.dark\s*\{/m.test(pen.css)) problems.push("uses theme tokens but has no .dark block")
  return problems
}

async function genericProblems(page) {
  return page.evaluate((fn) => {
    const visible = (0, eval)(fn)
    const problems = []
    if (![...document.body.querySelectorAll("*")].some((el) => el.localName !== "script" && visible(el))) problems.push("empty preview")
    if (document.documentElement.scrollWidth > innerWidth) problems.push(`horizontal overflow ${document.documentElement.scrollWidth}px`)
    for (const el of document.querySelectorAll("button:enabled, a[href], input[type=checkbox]:enabled, input[type=radio]:enabled, summary, [role=button], select:enabled")) {
      const style = getComputedStyle(el)
      if (el.getAttribute("aria-disabled") === "true" || style.pointerEvents === "none") continue
      const target = el.localName === "input" ? (el.closest("label") ?? el) : el
      if (visible(target) && getComputedStyle(target).cursor !== "pointer") problems.push(`${el.localName}.${el.className} cursor ${getComputedStyle(target).cursor}`)
    }
    return problems
  }, visibleFn)
}

/** Every tabbable control must change pixels when it gets keyboard focus. */
async function focusProblems(page) {
  const problems = []
  const count = await page.evaluate(() => document.querySelectorAll("a[href], button:enabled, input:enabled, textarea:enabled, select:enabled, summary, [tabindex]:not([tabindex='-1'])").length)
  await page.evaluate(() => document.activeElement?.blur())
  for (let i = 0; i < Math.min(count, 8); i++) {
    await page.keyboard.press("Tab")
    const info = await page.evaluate((fn) => {
      const visible = (0, eval)(fn)
      const el = document.activeElement
      if (!el || el === document.body) return null
      // A link stretched over a card with ::after draws the ring at the edge of the card
      const stretched = el.localName === "a" && getComputedStyle(el, "::after").position === "absolute"
      const target = stretched ? (el.offsetParent ?? el) : visible(el) && el.getBoundingClientRect().width > 4 ? el : (el.closest("label, summary") ?? el.parentElement)
      // A hidden radio sits at the top of its group, the ring is on its label, possibly below the fold.
      if (target === el.parentElement) [...(el.labels ?? [])].find(visible)?.scrollIntoView({ block: "center" })
      const r = target.getBoundingClientRect()
      const x = Math.max(0, r.left - 8), y = Math.max(0, r.top - 8)
      return {
        name: `${el.localName}.${el.className}${el.getAttribute("aria-label") ? `[${el.getAttribute("aria-label")}]` : ""}`,
        focusVisible: el.matches(":focus-visible"),
        clip: { x, y, width: Math.min(innerWidth, r.right + 8) - x, height: Math.min(innerHeight, r.bottom + 8) - y },
      }
    }, visibleFn)
    if (!info) break
    if (!info.focusVisible) { problems.push(`${info.name} not :focus-visible after Tab`); continue }
    if (info.clip.width < 1 || info.clip.height < 1) continue
    const focused = await page.screenshot({ clip: info.clip, animations: "disabled" })
    await page.evaluate(() => {
      const el = document.activeElement
      el.dataset.gooseTest = "1"
      el.blur()
    })
    const blurred = await page.screenshot({ clip: info.clip, animations: "disabled" })
    if (focused.equals(blurred)) problems.push(`${info.name} has no visible focus`)
    // Resume the tab order from the element we just checked.
    await page.evaluate(() => {
      const el = document.querySelector("[data-goose-test]")
      delete el.dataset.gooseTest
      el.focus({ preventScroll: true, focusVisible: true })
    })
  }
  return problems
}

/** Per-component behaviour: what a visitor of the pen does. */
const INTERACTIONS = {
  async "auth-panel"(page) {
    const field = page.locator(".goose-auth input")
    await field.fill("demo@example.com")
    await field.press("Enter")
    assert.equal(await page.locator(".goose-auth [role=status]").textContent(), "Email format verified locally.")
  },
  async "card-fan"(page) {
    const deck = page.locator(".goose-card-fan-deck")
    const cards = deck.locator("button")
    assert.equal(await cards.count(), 7)
    await cards.last().press("Enter")
    assert.equal(await deck.locator("[data-place]").count(), 3)
    assert.equal(await cards.first().getAttribute("data-place"), "1")
    await cards.last().press("Escape")
    assert.equal(await deck.locator("button:enabled").count(), 7)
    await cards.nth(3).press("Space")
    await cards.nth(3).press("Enter")
    assert.equal(await deck.locator("[data-place]").count(), 0)
  },
  async "star-field"(page, mode) {
    const field = page.locator(".goose-star-field")
    assert.equal(await field.locator("span").count(), 12)
    assert.equal(await field.getAttribute("aria-hidden"), "true")
    assert.equal(await field.evaluate((el) => getComputedStyle(el).colorScheme), "dark")
    const frames = await field.evaluate((el) =>
      el.getAnimations({ subtree: true }).map((animation) => {
        const { duration, delay } = animation.effect.getTiming()
        animation.pause()
        const points = animation.effect.getKeyframes().map(({ offset }) => {
          // Seek the second cycle so negative delays never put the clock before zero.
          animation.currentTime = delay + (1 + offset) * duration
          const node = animation.effect.target
          const rect = node.getBoundingClientRect()
          return {
            x: rect.x + rect.width / 2,
            y: rect.y + rect.height / 2,
            opacity: Number(getComputedStyle(node).opacity),
          }
        })
        return { duration, points }
      }),
    )
    assert.equal(new Set(frames.map((f) => f.duration)).size, mode.motion === "reduce" ? 0 : 12)
    const peaks = new Set()
    for (const { points } of frames) {
      for (let i = 1; i < points.length; i++) {
        const a = points[i - 1]
        const b = points[i]
        if (b.opacity > 0.5) peaks.add([b.x.toFixed(1), b.y.toFixed(1)].join(","))
        if (Math.hypot(a.x - b.x, a.y - b.y) > 0.1) {
          assert(a.opacity + b.opacity < 0.0001, "Stars can move only between two invisible frames")
        }
      }
    }
    assert.equal(peaks.size, mode.motion === "reduce" ? 0 : 96)
  },
  async "cart-popover"(page, mode) {
    const cart = (part) => page.locator(".goose-cart__" + part)
    const label = () => page.evaluate(() => document.activeElement.getAttribute("aria-label") ?? document.activeElement.className)
    await cart("trigger").click()
    await settle(page, mode)
    assert.equal(await cart("panel").evaluate((el) => el.matches(":modal")), mode.width < 640, "a sheet on a phone, a popover on a wide screen")
    await page.getByLabel("Increase quantity of Podcast Workbook").click()
    assert.equal(await cart("badge").innerText(), "5")
    assert.equal(await cart("sum-value").innerText(), "$372")
    for (const next of ["Remove Landscape Photography", "Remove Podcast Workbook", "goose-cart__panel"]) {
      await cart("remove").first().press("Enter")
      assert.equal(await label(), next, "the focus goes on after Remove")
    }
    assert(await cart("empty").isVisible(), "empty state")
    await page.keyboard.press("Escape")
    await settle(page, mode)
    assert.equal(await cart("panel").isVisible(), false, "Escape closes")
    assert.equal(await label(), "Cart, 0 items", "the focus returns to the button")
  },
  async "category-hero"(page, mode) {
    const buttons = page.locator(".goose-category-hero button")
    // Both clicks must precede the scoped transition's deferred update.
    await buttons.evaluateAll(([all, personality]) => {
      personality.click()
      all.click()
    })
    await settle(page, mode)
    assert.equal(await buttons.first().getAttribute("aria-pressed"), "true")
    assert.equal(await page.locator(".goose-category-hero h2").innerText(), "All tests")
    await buttons.first().focus()
    for (const [key, index] of [["ArrowLeft", 7], ["ArrowRight", 0]]) {
      await page.keyboard.press(key)
      await page.waitForSelector(".goose-category-hero button:focus[aria-pressed=true]", { timeout: 3000 })
      assert(await buttons.nth(index).evaluate((el) => el === document.activeElement))
    }
    await buttons.nth(1).click()
    await page.waitForSelector('.goose-category-hero h2:has-text("Personality")')
    assert.equal(await page.locator(".goose-category-hero h2").innerText(), "Personality")
    // A snapshot of the entire page can swallow the next pointer event.
    const next = page.locator(".goose-category-hero button").nth(2)
    const box = await next.boundingBox()
    assert(box)
    await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2)
    await page.waitForSelector('.goose-category-hero h2:has-text("Emotions")', { timeout: 3000 })
    assert.equal(await next.getAttribute("aria-pressed"), "true")
  },
  async "value-diff"(page, mode) {
    const look = await page.locator(".goose-value-diff__table").evaluate((el) => getComputedStyle(el).display)
    assert.equal(look, mode.width < 700 ? "block" : "table", "layout follows the container")
    assert.equal(await isVisible(page, ".goose-value-diff__caption"), mode.width < 700, "captions only in blocks")
  },
  async repeater(page) {
    const titles = () => page.locator(".goose-repeater__title").allTextContents()
    await page.getByRole("button", { name: "Move down: Spring auction" }).focus()
    await page.keyboard.press("Enter")
    assert.deepEqual(await titles(), ["Price guide", "Spring auction"], "row moved")
    assert.equal(await page.evaluate(() => document.activeElement.getAttribute("aria-label")), "Move up: Spring auction", "focus stays on the row")
    await page.getByRole("button", { name: "Add row" }).click()
    await page.keyboard.type("Dealer")
    assert.deepEqual(await titles(), ["Price guide", "Spring auction", "Dealer"], "new row opens with focus in its field")
    await page.getByRole("button", { name: "Remove: Price guide" }).click()
    assert.deepEqual(await titles(), ["Spring auction", "Dealer"], "row removed")
    assert.equal(await page.locator(".goose-repeater__status").textContent(), "Row 1 removed")
  },
  async "filter-builder"(page) {
    const words = () => page.locator(".goose-filter-builder__result").textContent()
    assert.equal(await words(), "Price is at least “100”")
    await page.getByRole("button", { name: "Condition", exact: true }).click()
    await page.getByLabel("Field").nth(1).selectOption("status")
    await page.getByLabel("Value: Status").selectOption("Sold")
    assert.equal(await words(), "Price is at least “100” and Status is “Sold”")
    await page.getByLabel("Condition", { exact: true }).nth(1).selectOption("unknown")
    assert.equal(await words(), "Price is at least “100” and Status is empty")
    await page.getByRole("button", { name: "Or another group" }).click()
    await page.getByLabel("Value: Title").fill("chair")
    assert.equal(await words(), "Price is at least “100” and Status is empty or Title contains “chair”")
    await page.getByRole("button", { name: "Remove condition: Title" }).click()
    assert.equal(await words(), "Price is at least “100” and Status is empty")
  },
  async "announcement-bar"(page, mode) {
    const bar = page.locator(".goose-announcement-bar").first()
    const timer = bar.locator("[role=timer]")
    assert.match(await timer.locator(".goose-announcement-bar__spoken").textContent(), /^Time left: 2 days 14 hours \d+ minutes?$/)
    const height = (await bar.boundingBox()).height
    assert(height <= 80, `the bar takes ${height}px, two lines at most`)
    await bar.locator(".goose-announcement-bar__close").click()
    await settle(page, mode)
    assert.equal(await bar.isVisible(), false, "the close button hides the bar")
    await page.locator(".goose-announcement-bar-demo__reset").click()
    await settle(page, mode)
    assert.equal((await bar.boundingBox()).height, height, "the bar comes back at full height")
  },
  async "status-headline"(page) {
    const headlines = page.locator(".goose-status-headline")
    // Each tone has a word for screen readers, so the meaning does not rest on colour
    assert.deepEqual(await page.locator("h2 > span").allTextContents(), ["Good: ", "Problem: ", "Warning: ", "Question: ", "Waiting: "])
    const box = (selector) => headlines.nth(1).locator(selector).boundingBox()
    const [icon, title, text, action] = [await box("svg"), await box("h2"), await box(".goose-status-headline__text"), await box("a")]
    assert(title.height > 40, "the title wraps")
    assert(Math.abs(icon.y + icon.height / 2 - title.y - 16) < 1, "the icon stays with the first line")
    if (page.viewportSize().width < 600) assert(action.y >= text.y + text.height, "the action is under the text on a phone")
    else assert(action.x >= text.x + text.width, "the action is beside the text")
  },
  async "attention-list"(page) {
    const rows = page.locator(".goose-attention-list__item")
    const hash = () => page.evaluate(() => location.hash)
    assert.equal(await rows.filter({ visible: true }).count(), 3)
    // The whole row is the link: a click in its corner, away from the title
    const box = await rows.nth(1).boundingBox()
    await page.mouse.click(box.x + box.width - 6, box.y + box.height - 6)
    assert.equal(await hash(), "#supplies")
    assert.equal(await isVisible(page, ".goose-attention-list__word"), page.viewportSize().width > 600, "a narrow list keeps only the arrow")
    // The tone is a part of the link name, and the button of a row takes its clicks
    assert.equal(await page.getByRole("link", { name: "Urgent: The newsletter did not go out", exact: true }).count(), 1)
    await rows.nth(2).getByRole("button", { name: "Try again" }).click({ trial: true })
    const more = page.locator("summary")
    assert.equal((await more.innerText()).trim(), "Show 2 more")
    await more.press("Enter")
    assert.equal((await more.innerText()).trim(), "Show less")
    assert.equal(await rows.filter({ visible: true }).count(), 5, "the rest opens")
  },
  async "stat-card"(page) {
    const cards = page.locator(".goose-stat-card")
    const hash = () => page.evaluate(() => location.hash)
    const chart = cards.first().locator(".goose-stat-card__line")
    const at = await chart.boundingBox()
    await chart.evaluate((el) => (el.tabIndex = 0))
    await page.mouse.click(at.x + at.width / 2, at.y + at.height / 2)
    assert.equal(await hash(), "", "a chart that takes focus keeps its clicks")
    await chart.evaluate((el) => el.removeAttribute("tabindex"))
    await page.mouse.click(at.x + at.width / 2, at.y + at.height / 2)
    assert.equal(await hash(), "#orders", "a picture is a part of the link")
    // Loading, a number and no data are of one height: nothing jumps
    const heights = await cards.evaluateAll((all) => {
      all[0].parentElement.style.alignItems = "start"
      return [1, 3, 4].map((i) => all[i].getBoundingClientRect().height)
    })
    assert.equal(new Set(heights).size, 1, "heights " + heights)
    // A long number stays on one line and gets smaller in a narrow card
    const long = await cards.nth(2).evaluate((el) => {
      el.style.inlineSize = "9rem"
      const [number, ...more] = el.querySelector("bdi").getClientRects()
      return [more.length, number.right - el.getBoundingClientRect().right + 16 < 1]
    })
    assert.deepEqual(long, [0, true], "the number breaks or sticks out")
  },
  async sparkline(page) {
    const charts = page.locator(".goose-sparkline")
    const tip = charts.first().locator(".goose-sparkline__tip")
    assert.equal(await charts.first().getAttribute("aria-label"), "Visits: first 820 (Mon), last 1,190 (Sun)")
    const heights = await charts.evaluateAll((all) => all.map((el) => el.getBoundingClientRect().height))
    assert.equal(new Set(heights).size, 1, "an empty chart keeps the height")
    const box = await charts.first().boundingBox()
    for (const [part, words] of [[0.02, "820 Mon"], [0.5, "990 Thu"], [0.98, "1,190 Sun"]]) {
      await page.mouse.move(box.x + box.width * part, box.y + box.height / 2)
      assert.equal(await tip.innerText(), words)
      const at = await tip.boundingBox()
      assert(at.x >= box.x - 1 && at.x + at.width <= box.x + box.width + 1, "the number sticks out of the chart")
    }
    const plot = await charts.first().locator("svg").boundingBox()
    for (const [shift, words] of [[-2, "820 Mon"], [2, "910 Tue"]]) {
      await page.mouse.move(plot.x + plot.width / 12 + shift, box.y + 20)
      assert.equal(await tip.innerText(), words, "the nearest point and not its neighbour")
    }
    await page.mouse.move(1, 1)
    assert.equal(await tip.isVisible(), false, "the number leaves with the mouse")
    await page.mouse.move(plot.x, box.y + 20)
    await charts.first().dispatchEvent("pointercancel")
    assert.equal(await tip.isVisible(), false, "the number leaves when a finger scrolls the page")
    await page.mouse.move(1, 1)
    await page.keyboard.press("Tab")
    await page.keyboard.press("Tab")
    const gaps = charts.nth(1).locator(".goose-sparkline__tip")
    assert.equal(await gaps.innerText(), "20.9 °C Sun")
    for (const [key, words] of [["Home", "20.4 °C Mon"], ["ArrowRight", "No data Tue"], ["ArrowRight", "21 °C Wed"], ["End", "20.9 °C Sun"]]) {
      await page.keyboard.press(key)
      assert.equal(await gaps.innerText(), words)
    }
    await page.keyboard.press("Escape")
    assert.equal(await gaps.isVisible(), false, "Escape hides the number")
  },
  async "contact-popover"(page, mode) {
    const button = page.locator(".goose-contact-popover > button")
    const panel = page.locator(".goose-contact-popover__panel")
    const phone = page.locator("#contact-phone")
    const isOpen = () => panel.evaluate((el) => el.matches(":popover-open"))
    const focused = () => page.evaluate(() => document.activeElement.id)
    const size = () => panel.evaluate((el) => [el.offsetWidth, el.offsetHeight])
    await button.click()
    await settle(page, mode)
    assert.equal(await focused(), "contact-name", "focus moves to the first field")
    const box = await panel.boundingBox()
    const anchor = await button.boundingBox()
    if (mode.width < 640) {
      assert.deepEqual([box.x, box.width, box.y + box.height], [0, mode.width, 800], "a sheet at the bottom of a phone")
      assert.equal(await phone.evaluate((el) => getComputedStyle(el).fontSize), "16px", "iOS must not zoom in")
    } else {
      assert(Math.abs(box.x + box.width - anchor.x - anchor.width) < 1, "right edges match")
      assert(Math.abs(box.y - anchor.y - anchor.height - 8) < 1, "8px under the button")
    }
    // An empty form: messages next to the fields and focus on the first mistake.
    await page.keyboard.press("Enter")
    await settle(page, mode)
    assert.equal(await focused(), "contact-phone", "focus moves to the first mistake")
    assert.equal(await page.locator("[aria-invalid=true]").count(), 2)
    assert(await isVisible(page, "#contact-phone-error"), "message is visible")
    // Closing by accident keeps what was typed and returns the focus.
    await phone.fill("+1 555 0100")
    assert.equal(await phone.getAttribute("aria-invalid"), null, "a corrected field is valid at once")
    await page.keyboard.press("Escape")
    await settle(page, mode)
    assert.equal(await isOpen(), false, "Escape closes")
    assert(await button.evaluate((el) => el === document.activeElement), "focus returns to the button")
    await button.click()
    await settle(page, mode)
    assert.equal(await phone.inputValue(), "+1 555 0100", "typed text survives closing")
    assert.doesNotMatch(await panel.evaluate((el) => el.innerHTML), /555 0100(?!" required)/, "values stay out of the markup")
    await page.locator("#contact-consent").check()
    await settle(page, mode)
    const before = await size()
    await phone.press("Enter")
    await page.waitForSelector(".goose-contact-popover__sent:not([inert])", { timeout: 3000 })
    await settle(page, mode)
    assert.deepEqual(await size(), before, "the panel keeps its size")
    assert.equal(await phone.inputValue(), "", "the form is cleared")
    assert.equal(await page.evaluate(() => document.activeElement.textContent), "Close")
    await page.keyboard.press("Enter")
    await settle(page, mode)
    assert.equal(await isOpen(), false, "Close closes")
    await button.click()
    await settle(page, mode)
    assert.equal(await focused(), "contact-name", "the next opening shows an empty form")
    await page.keyboard.press("Escape")
    if (mode.width < 640) return
    // Low in the window the panel opens above the button and stays there when messages unfold.
    await page.locator(".goose-contact-demo").evaluate((el) => (el.style.marginBlockStart = "25rem"))
    await button.click()
    await settle(page, mode)
    const above = async () => {
      const [top, low] = [await panel.boundingBox(), await button.boundingBox()]
      return top.y >= 8 && Math.abs(top.y + top.height + 8 - low.y) < 1
    }
    assert(await above(), "opens on the side with more room")
    await page.keyboard.press("Enter")
    await settle(page, mode)
    assert.equal(await page.locator("[aria-invalid=true]").count(), 2)
    assert(await above(), "messages do not throw the panel over")
    await page.keyboard.press("Escape")
  },
  async "infinite-grid"(page) {
    const grid = page.locator(".goose-infinite-grid")
    const offset = () =>
      page.locator(".goose-infinite-grid__stage").evaluate((el) => getComputedStyle(el).translate.split(" ").map(Number.parseFloat))
    const cell = await page.locator(".goose-infinite-grid__cell").first().evaluate((el) => Number.parseFloat(getComputedStyle(el).width))
    await grid.focus()
    await page.keyboard.press("ArrowDown")
    await page.waitForTimeout(2500)
    assert(Math.abs((await offset())[1] + cell) < 1, "arrow moves by one cell")
    const box = await grid.boundingBox()
    await page.mouse.move(box.x + 200, box.y + 100)
    await page.mouse.down()
    await page.mouse.move(box.x + 20, box.y + 100, { steps: 6 })
    await page.waitForTimeout(120)
    await page.mouse.up()
    assert(Math.abs((await offset())[0] + 180) < 1, "drag follows the pointer")
  },
  async "3d-decorations"(page) {
    assert.equal(await page.locator(".goose-decorations picture").count(), 10)
  },
  async switch(page) {
    const input = page.locator(".goose-switch__input")
    const thumb = () => page.locator(".goose-switch__thumb").evaluate((el) => el.getBoundingClientRect().left)
    const before = await thumb()
    await page.locator(".goose-switch-field__label").click()
    assert.equal(await input.isChecked(), false, "label toggles the switch")
    await page.waitForTimeout(400)
    assert.notEqual(await thumb(), before, "thumb moves")
  },
  async "details-accordion"(page, mode) {
    const items = page.locator(".goose-accordion__item")
    await page.locator(".goose-accordion__trigger").first().click()
    await settle(page, mode)
    assert(await items.first().evaluate((el) => el.open), "first item opens")
    assert(await isVisible(page, ".goose-accordion__item[open] .goose-accordion__content"), "content shows")
    await page.locator(".goose-accordion__trigger").nth(1).click()
    assert.equal(await items.first().evaluate((el) => el.open), false, "exclusive accordion closes the first item")
  },
  async tabs(page, mode) {
    // CodePen has no global border-box reset.
    await page.addStyleTag({ content: ":where(.goose-tabs *) { box-sizing: content-box }" })
    async function checkInsets() {
      const insets = await page.locator(".goose-tabs__list").evaluate((list) => {
        const parent = list.getBoundingClientRect()
        const [left, right] = [...list.querySelectorAll("label")].map(tab => tab.getBoundingClientRect())
        const pad = parseFloat(getComputedStyle(list).paddingTop)
        const marker = getComputedStyle(list, "::before")
        const gaps = [left.left - parent.left, parent.right - right.right, right.left - left.right,
          left.top - parent.top, parent.bottom - left.bottom, right.top - parent.top, parent.bottom - right.bottom]
        if (marker.content !== "none") gaps.push(parseFloat(marker.top), parent.height - parseFloat(marker.top) - parseFloat(marker.height))
        return { pad, gaps }
      })
      assert(insets.pad > 0 && insets.gaps.every(g => Math.abs(g - insets.pad) < 0.1), JSON.stringify(insets))
    }
    await checkInsets()
    assert(await isVisible(page, '[data-value="profile"]'))
    assert.equal(await isVisible(page, '[data-value="password"]'), false)
    await page.getByText("Password", { exact: true }).click()
    await settle(page, mode)
    await checkInsets()
    assert(await isVisible(page, '[data-value="password"]'), "password panel shows")
    assert.equal(await isVisible(page, '[data-value="profile"]'), false, "profile panel hides")
    await page.keyboard.press("ArrowLeft")
    await settle(page, mode)
    assert(await isVisible(page, '[data-value="profile"]'), "arrow keys switch tabs")
  },
  async "option-picker"(page) {
    await page.getByText("Starter").click()
    assert(await page.locator('input[value="starter"]').isChecked())
  },
  async checkbox(page) {
    const before = await page.locator(".goose-checkbox").screenshot({ animations: "disabled" })
    await page.getByText("Accept terms").click()
    assert(await page.locator(".goose-checkbox__input").isChecked())
    await page.waitForTimeout(700)
    assert(!before.equals(await page.locator(".goose-checkbox").screenshot({ animations: "disabled" })), "check mark draws")
  },
  async radio(page) {
    await page.getByText("Pro").click()
    assert(await page.locator('input[value="pro"]').isChecked())
  },
  async "burger-button"(page, mode) {
    await page.locator(".goose-burger").click()
    await settle(page, mode)
    assert(await page.locator(".goose-burger-menu").evaluate((el) => el.matches(":popover-open")), "menu opens")
    assert(await isVisible(page, ".goose-burger-menu__link"), "links show")
    await page.keyboard.press("Escape")
    assert.equal(await page.locator(".goose-burger-menu").evaluate((el) => el.matches(":popover-open")), false, "Escape closes")
  },
  async "add-to-calendar"(page, mode) {
    await page.locator(".goose-calendar-button__trigger").click()
    await settle(page, mode)
    const box = await page.locator(".goose-calendar-button__menu").evaluate((el) => ({ open: el.matches(":popover-open"), ...el.getBoundingClientRect().toJSON() }))
    assert(box.open && box.width > 0, "menu opens")
    assert(box.left >= 0 && box.right <= mode.width, "menu stays in the viewport")
  },
  async "responsive-hint"(page, mode) {
    if (mode.width >= 768) {
      await page.locator(".goose-responsive-hint__trigger").hover()
      await settle(page, mode)
      assert(await isVisible(page, ".goose-responsive-hint__tip"), "tooltip on hover")
    } else {
      await page.locator(".goose-responsive-hint__trigger").click()
      await settle(page, mode)
      assert(await page.locator(".goose-responsive-hint__sheet").evaluate((el) => el.matches(":popover-open")), "sheet opens on tap")
    }
  },
  async hint(page) {
    // The bubble waits --delay (500ms) before it shows, also with reduced motion.
    const wait = () => page.waitForTimeout(900)
    assert.equal(await isVisible(page, ".goose-hint__bubble"), false)
    await page.locator(".goose-hint__trigger").hover()
    await wait()
    assert(await isVisible(page, ".goose-hint__bubble"), "bubble on hover")
    await page.keyboard.press("Escape")
    await wait()
    assert.equal(await isVisible(page, ".goose-hint__bubble"), false, "Escape hides")
    await page.mouse.move(0, 0)
    await wait()
    const state = await page.locator(".goose-hint").evaluate((el) => el.hasAttribute("data-dismissed"))
    assert.equal(state, false, "leaving resets Escape")
    await page.locator(".goose-hint__trigger").hover()
    await wait()
    assert(await isVisible(page, ".goose-hint__bubble"), "bubble returns after leaving")
  },
  async "step-wizard"(page, mode) {
    assert(await isVisible(page, ".goose-wizard__control[data-blocked]"), "Next is blocked while the name is empty")
    await page.locator('input[name="name"]').fill("Alex")
    await settle(page, mode)
    assert.equal(await isVisible(page, ".goose-wizard__control[data-blocked]"), false, "valid name unblocks Next")
    await page.locator(".goose-wizard__step").nth(1).locator(".goose-wizard__summary").click()
    await settle(page, mode)
    assert(await page.locator(".goose-wizard__step").nth(1).evaluate((el) => el.open), "second step opens")
    assert(await isVisible(page, 'textarea[name="note"]'))
  },
  async sidebar(page, mode) {
    if (mode.width >= 768) {
      const width = () => page.locator(".goose-sidebar").evaluate((el) => el.getBoundingClientRect().width)
      const before = await width()
      await page.locator('[data-toggle="collapse"]').check({ force: true })
      await settle(page, mode)
      assert((await width()) < before, "sidebar collapses")
    } else {
      assert.equal(await isVisible(page, ".goose-sidebar__link"), false, "mobile sidebar starts hidden")
      await page.locator('[data-toggle="open"]').check({ force: true })
      await settle(page, mode)
      assert(await page.locator(".goose-sidebar__link").first().evaluate((el) => { const r = el.getBoundingClientRect(); return r.right > 0 && r.left < innerWidth }), "mobile sidebar opens")
    }
  },
  async form(page, mode) {
    assert.equal(await isVisible(page, ".goose-field__error"), false, "no error before input")
    assert(await page.locator("form").evaluate((form) => form.noValidate))
    await page.locator("button[type=submit]").click()
    assert(await isVisible(page, ".goose-field__error"), "inline required error")
    assert(await page.locator("#email").evaluate((el) => el === document.activeElement))
    await page.locator("#email").fill("a@b.co")
    assert.equal(await isVisible(page, ".goose-field__error"), false, "no error after correction")
    await page.locator("#email").fill("nope")
    await page.locator("#email").blur()
    await settle(page, mode)
    assert(await isVisible(page, ".goose-field__error"), "error after invalid input")
  },
  async "floating-label-input"(page, mode) {
    const top = () => page.locator(".goose-floating-field__label").first().evaluate((el) => el.getBoundingClientRect().top)
    const before = await top()
    await page.locator("#email").fill("a@b.co")
    await page.locator("#email").blur()
    await settle(page, mode)
    assert((await top()) < before, "label floats up")
  },
  async chart(page, mode) {
    assert.equal(await isVisible(page, ".goose-chart__tip"), false)
    await page.locator(".goose-chart__point").first().focus()
    await settle(page, mode)
    assert(await isVisible(page, ".goose-chart__point:focus .goose-chart__tip"), "tooltip on focus")
  },
  async "radar-chart"(page, mode) {
    // Regression: the series colours come from --chart-1/--chart-2 set inline in the
    // markup; without those tokens in the CSS the grid rendered with no data.
    const paints = await page.$$eval(".goose-radar__series", (all) =>
      all.map((el) => {
        const shape = el.querySelector("polygon, path") ?? el
        const s = getComputedStyle(shape)
        return { fill: s.fill, stroke: s.stroke, series: getComputedStyle(el).getPropertyValue("--series").trim() }
      }),
    )
    assert.equal(paints.length, 2, "two series")
    for (const p of paints) {
      assert(p.series && !p.series.startsWith("var("), `series colour resolved: ${JSON.stringify(p)}`)
      assert(p.stroke !== "none" && !/rgba\(0, 0, 0, 0\)/.test(p.stroke), `series stroke painted: ${JSON.stringify(p)}`)
    }
    assert.notEqual(paints[0].stroke, paints[1].stroke, "series differ in colour")
    await page.locator(".goose-radar__point").first().focus()
    await settle(page, mode)
    assert(await isVisible(page, ".goose-radar__point:focus .goose-radar__tip"), "tooltip on focus")
  },
  async "silhouette-reveal"(page, mode) {
    const status = '.goose-silhouette__status[data-state="shown"]'
    assert.equal(await isVisible(page, status), false)
    await page.locator(".goose-silhouette").click()
    await settle(page, mode)
    assert(await isVisible(page, status), "click reveals")
  },
  async "testimonial-rotator"(page) {
    await page.locator(".goose-testimonials__person").nth(1).click()
    assert(await page.locator('.goose-testimonials__input[value="1"]').isChecked(), "picking a person")
  },
}

/** Takes exports from the shared queue until it is empty. */
async function checkQueue(page, queue, failures) {
  let errors = []
  page.on("pageerror", (e) => errors.push(e.message))
  for (const [slug, snippet] of queue) {
    const lint = [...lintPlain(slug, plainSource(slug)), ...sourceProblems(slug, snippet), ...bundleProblems(slug, snippet), ...markdownProblems(slug, snippet)]
    if (lint.length) failures.push({ slug, issues: lint })
    for (const mode of MODES) {
      errors = []
      const pen = await open(page, slug, snippet, mode)
      const issues = payloadProblems(slug, snippet, pen, mode.dark)
      await settle(page, mode)
      issues.push(...(await genericProblems(page)))
      if (mode.motion === "reduce") issues.push(...(await focusProblems(page)))
      if (axe) {
        await page.addScriptTag({ path: axe })
        // Full audit in the light theme, colour contrast in both themes. Exports pick
        // accessible pairs locally (e.g. a darkened --primary fill under white text),
        // so a contrast violation is a failure, not a warning.
        const rules = mode.dark ? { runOnly: ["color-contrast"] } : { rules: { region: { enabled: false }, "landmark-one-main": { enabled: false }, "page-has-heading-one": { enabled: false } } }
        const violations = await page.evaluate(async (options) => (await window.axe.run(document.body, options)).violations.map((v) => `axe ${v.id}: ${v.nodes.map((n) => n.target.join(" ") + (n.any[0]?.data?.fgColor ? ` (${n.any[0].data.fgColor} on ${n.any[0].data.bgColor}, ${n.any[0].data.contrastRatio})` : "")).slice(0, 3).join(", ")}`), rules)
        issues.push(...violations)
      }
      if (INTERACTIONS[slug]) {
        await open(page, slug, snippet, mode)
        await settle(page, mode)
        try { await INTERACTIONS[slug](page, mode) } catch (e) { issues.push("interaction: " + e.message.split("\n")[0]) }
      }
      issues.push(...errors.map((e) => "page error: " + e))
      if (issues.length) failures.push({ slug, mode: mode.name, issues })
    }
  }
}

async function checkExports(newPage) {
  const failures = []
  const only = process.env.ONLY?.split(",")
  const all = Object.entries(HTML_SNIPPETS).filter(([slug]) => !only || only.includes(slug))
  const part = shard(all)
  const queue = part.values()
  await inParallel(async () => checkQueue(await newPage(), queue, failures))
  for (const f of failures) console.error(JSON.stringify(f))
  assert.equal(failures.length, 0, `${failures.length} export checks failed`)
  if (outOfNav.length) console.warn(`Not in docs navigation, so not listed in llms.txt (checked by route): ${outOfNav.join(", ")}`)
  console.log(`HTML exports checked: ${part.length} of ${all.length} × ${MODES.map((m) => m.name).join(", ")}; interactions: ${part.filter(([slug]) => INTERACTIONS[slug]).length}; axe: ${axe ? "yes" : "not installed"}`)
}

/**
 * Earlier exports next to the current ones: sizes and screenshots. Reads the current format
 * and the earlier ones (Tailwind compiled to plainCss, or a nested plain version).
 */
async function compareWithOld(page) {
  if (!process.env.OLD_SNIPPETS) return
  const { HTML_SNIPPETS: OLD } = require(path.resolve(process.env.OLD_SNIPPETS))
  const dir = process.env.COMPARE_DIR
  if (dir) mkdirSync(dir, { recursive: true })
  const rows = []
  const contentBox = () => page.evaluate(() => {
    const boxes = [...document.body.children].filter((el) => el.localName !== "script").map((el) => el.getBoundingClientRect())
    const left = Math.min(...boxes.map((b) => b.left)), right = Math.max(...boxes.map((b) => b.right))
    const top = Math.min(...boxes.map((b) => b.top)), bottom = Math.max(...boxes.map((b) => b.bottom))
    return { width: Math.round(right - left), height: Math.round(bottom - top) }
  })
  for (const [slug, snippet] of Object.entries(HTML_SNIPPETS)) {
    const old = OLD[slug]
    if (!old) continue
    const row = { slug }
    for (const mode of MODES) {
      await open(page, slug, snippet, { ...mode, motion: "reduce" })
      await page.waitForTimeout(100)
      const now = await contentBox()
      if (dir) await page.screenshot({ path: `${dir}/${slug}.${mode.dark ? "dark" : "light"}.new.png`, fullPage: true, animations: "disabled" })
      const oldPen = codePenPayload(slug, snippet, mode.dark)
      const was = old.plain ?? old
      oldPen.html = was.html
      oldPen.css = `${old.plainCss ?? was.css}\n\n${oldPen.css.slice(snippet.css.length)}`
      oldPen.js = was.js ?? ""
      await page.setContent(penDocument(oldPen), { waitUntil: "domcontentloaded" })
      await page.waitForTimeout(100)
      const before = await contentBox()
      if (dir) await page.screenshot({ path: `${dir}/${slug}.${mode.dark ? "dark" : "light"}.old.png`, fullPage: true, animations: "disabled" })
      row[mode.name] = { now, was: before }
    }
    rows.push(row)
  }
  const off = rows.filter((r) => MODES.some((m) => { const { now, was } = r[m.name]; return Math.abs(now.width - was.width) > was.width * 0.25 || Math.abs(now.height - was.height) > was.height * 0.25 }))
  if (dir) writeFileSync(`${dir}/compare.json`, JSON.stringify(rows, null, 1))
  console.log(`Compared with earlier exports: ${rows.length}; size differs by more than 25%: ${off.map((r) => r.slug).join(", ") || "none"}`)
}

/**
 * The docs format switcher in a real browser (Next is not needed): the client component that
 * renders Installation and Usage, bundled with esbuild and served from a fake https origin so
 * that localStorage and the clipboard work. Pages are reloaded to check the remembered choice.
 */
async function checkDocsSwitcher(browser) {
  const ORIGIN = "https://docs.gooseui.test"
  const bundle = await build({
    stdin: {
      contents: `import { NextIntlClientProvider } from "next-intl"
import { createRoot } from "react-dom/client"
import { CodeInstallView, UsageCodeView } from "./components/docs/usage-code.client"
const c = window.__CASE__
createRoot(document.querySelector("main")).render(
  <NextIntlClientProvider locale={c.locale} messages={{}} timeZone="UTC">
    <section data-test="install"><CodeInstallView slug={c.slug} snippet={c.snippet} draft={c.draft} /></section>
    <section data-test="usage"><UsageCodeView slug={c.slug} react={c.react} snippet={c.snippet} draft={c.draft} /></section>
  </NextIntlClientProvider>,
)`,
      resolveDir: process.cwd(),
      loader: "tsx",
    },
    jsx: "automatic",
    format: "esm",
    define: { "process.env.NODE_ENV": '"production"' },
    bundle: true,
    write: false,
    outdir: "test",
    logLevel: "error",
  })
  const app = bundle.outputFiles.find((f) => f.path.endsWith(".js")).text
  const styles = bundle.outputFiles.find((f) => f.path.endsWith(".css")).text
  const scripted = Object.keys(HTML_SNIPPETS).find((slug) => HTML_SNIPPETS[slug].js && !HTML_SNIPPETS[slug].module)
  const react = (slug) => `import { Thing } from "@/components/ui/${slug}"\n\nexport function Example() {\n  return <Thing />\n}`
  const draft = {
    html: '<main id="example"></main>',
    plainCss: "main { color: CanvasText; }",
    docs: "/docs/components/demo",
    example: "<DemoExample />",
    files: [{ target: "components/ui/demo/demo.tsx", content: "export function Demo() {}" }],
  }
  const cases = {
    switch: { locale: "en", slug: "switch", snippet: HTML_SNIPPETS.switch, react: react("switch") },
    "switch-ru": { locale: "ru", slug: "switch", snippet: HTML_SNIPPETS.switch, react: react("switch") },
    scripted: { locale: "en", slug: scripted, snippet: HTML_SNIPPETS[scripted], react: react(scripted) },
    draft: { locale: "en", slug: "demo", draft, react: react("demo") },
    published: { locale: "ru", slug: "demo", draft: { ...draft, published: true }, react: react("demo") },
    plain: { locale: "en", slug: "plain", react: react("plain") },
  }
  assert(HTML_SNIPPETS.switch.module, "Switch keeps its published CSS Module")
  assert(scripted, "an export with a script and without a CSS Module")

  const context = await browser.newContext()
  try {
    await context.grantPermissions(["clipboard-read", "clipboard-write"], { origin: ORIGIN })
    let pen = null
    await context.route("**/*", (route) => route.abort())
    await context.route(`${ORIGIN}/**`, (route) => {
      const url = new URL(route.request().url())
      if (url.pathname === "/app.js") return route.fulfill({ contentType: "text/javascript", body: app })
      const c = cases[url.searchParams.get("case")]
      if (!c) return route.fulfill({ status: 404, body: "" })
      const data = JSON.stringify(c).replaceAll("<", "\\u003c")
      return route.fulfill({ contentType: "text/html", body: `<!doctype html><meta charset="utf-8"><style>${styles}</style><script>window.__CASE__ = ${data}</script><main></main><script type="module" src="/app.js"></script>` })
    })
    await context.route("https://codepen.io/**", (route) => {
      pen = JSON.parse(new URLSearchParams(route.request().postData()).get("data"))
      return route.fulfill({ contentType: "text/html", body: "pen" })
    })
    const page = await context.newPage()
    const errors = []
    page.on("pageerror", (e) => errors.push(e.message))
    const visit = async (name) => {
      await page.goto(`${ORIGIN}/?case=${name}`)
      await page.locator("[data-test=usage] [data-slot=code-block], [data-test=install] [data-slot]").first().waitFor()
      await page.waitForTimeout(50)
    }
    const tabs = () => page.$$eval("[data-code-tab]", (all) => all.map((el) => el.dataset.codeTab + (el.checked ? "*" : "")).join(" "))
    const pick = (tab) => page.locator(`label:has(> [data-code-tab="${tab}"])`).click()
    const text = (section) => page.locator(`[data-test=${section}]`).innerText()
    const titles = () => page.$$eval("[data-test=usage] [data-code-title]", (all) => all.map((el) => el.textContent))
    const saved = () => page.evaluate(() => JSON.parse(localStorage.getItem("gooseui-code-choice") ?? "null"))
    const noDeadUi = async (where) => {
      const dashed = await page.locator("main .border-dashed").count()
      assert.equal(dashed, 0, `${where}: no empty placeholder panels`)
      const disabled = await page.locator("main button:disabled, main input:disabled").count()
      assert.equal(disabled, 0, `${where}: no disabled controls`)
    }

    // A fresh visitor: React + Tailwind, both switches because Switch has HTML and a CSS Module.
    await visit("switch")
    await page.evaluate(() => localStorage.clear())
    await visit("switch")
    assert.equal(await tabs(), "react* html tailwind* css", "Switch: React + Tailwind by default")
    assert.equal(await page.locator("[data-test=usage]").innerText().then((t) => t.includes('@/components/ui/switch"')), true, "React usage")
    await noDeadUi("switch react")

    // React + CSS Modules: the published module, its files and its install command.
    await pick("css")
    assert.equal(await tabs(), "react* html tailwind css*")
    assert.deepEqual(await titles(), ["components/ui/switch/switch.tsx", "components/ui/switch/switch.module.css"], "CSS Module files")
    assert((await text("install")).includes("@gooseui/switch-css"), "CSS Module install command")
    assert((await text("usage")).includes('@/components/ui/switch/switch"'), "usage imports the module folder")

    // HTML: one format, no Styles switch, standalone HTML and CSS, nothing about Tailwind.
    await pick("html")
    assert.equal(await tabs(), "react html*", "HTML has no Styles switch")
    assert.deepEqual(await saved(), { framework: "html", styles: "css" }, "choice saved, React styles kept")
    assert.deepEqual(await titles(), ["HTML", "CSS"], "HTML usage blocks")
    for (const section of ["install", "usage"])
      assert.doesNotMatch((await text(section)).replace(/(no|без) Tailwind/gi, ""), /tailwind/i, `${section}: no Tailwind option for HTML`)
    assert((await text("usage")).includes("No script needed."), "no script note")
    assert((await page.locator("[data-test=usage] [data-slot=code-block]").first().innerText()).includes("goose-switch"), "readable HTML in the block")
    await noDeadUi("switch html")

    const copyCard = page.getByRole("button", { name: "Copy everything" })
    const penCard = page.getByRole("button", { name: "Open in CodePen" })
    assert((await copyCard.innerText()).includes("HTML and CSS to clipboard"))
    assert((await penCard.innerText()).includes("Edit and run the example"))
    for (const width of [375, 1100]) {
      await page.setViewportSize({ width, height: 800 })
      const copyBox = await copyCard.boundingBox()
      const penBox = await penCard.boundingBox()
      if (width === 375) assert(copyBox.y + copyBox.height < penBox.y, "cards stack on phones")
      else assert(copyBox.x + copyBox.width < penBox.x, "cards share a row on desktop")
      assert.equal(copyBox.width, penBox.width, "equal card widths")
    }

    // Copy everything = htmlBundle; CodePen = the standalone payload, no React or Tailwind.
    await copyCard.focus()
    await page.keyboard.press("Space")
    await page.locator("[data-test=install] [data-copied]").waitFor()
    assert.equal(await page.evaluate(() => navigator.clipboard.readText()), htmlBundle("switch", HTML_SNIPPETS.switch), "copied bundle")
    await page.keyboard.press("Tab")
    assert(await penCard.evaluate((el) => el.matches(":focus-visible")), "keyboard focus moves to CodePen")
    const popup = context.waitForEvent("page")
    await page.keyboard.press("Enter")
    await (await popup).close()
    assert.deepEqual(pen, codePenPayload("switch", HTML_SNIPPETS.switch, false), "CodePen payload")
    assert.doesNotMatch(`${pen.html}\n${pen.js}\n${pen.css}`, /react|tailwind|esm\.sh|<script\b|@import/i, "CodePen without frameworks")

    // Another page with a script and no CSS Module: HTML is remembered; React shows no Styles switch.
    await visit("scripted")
    assert.equal(await tabs(), "react html*", `${scripted}: HTML remembered`)
    assert.deepEqual(await titles(), ["HTML", "CSS", "JavaScript"], `${scripted}: script block`)
    assert((await copyCard.innerText()).includes("HTML, CSS and JS to clipboard"))
    await pick("react")
    assert.equal(await tabs(), "react* html", `${scripted}: no CSS Modules option without a module`)
    assert.equal(await page.locator("[data-test=usage] [data-slot=code-block]").count(), 1, "React usage only")
    assert.deepEqual(await saved(), { framework: "react", styles: "css" }, "React styles survive a page without a module")
    await noDeadUi(scripted)

    // Back on Switch: CSS Modules come back.
    await visit("switch")
    assert.equal(await tabs(), "react* html tailwind css*", "Switch: remembered CSS Modules")

    // A draft CSS Module without HTML: only the Styles switch, the draft preview and its files.
    await visit("draft")
    assert.equal(await tabs(), "tailwind css*", "draft: Styles only")
    assert.equal(await page.locator("[data-module-draft=demo] iframe").count(), 1, "draft preview")
    assert.equal(await page.locator("[data-test=usage] summary").innerText(), "components/ui/demo/demo.tsx")
    assert.equal(await page.locator("[data-module-draft=demo] iframe").getAttribute("src"), "/r-drafts/demo-css.preview.html", "draft preview from r-drafts")
    assert.match(await text("install"), /Draft/, "draft marker")
    await pick("tailwind")
    assert((await text("install")).includes("@gooseui/demo"), "draft: Tailwind install")

    // A published CSS Module with a preview: the same tab without the draft marker,
    // installed from the public namespace, preview from /r.
    await visit("published")
    await pick("css")
    assert.equal(await tabs(), "tailwind css*", "published: Styles only")
    assert.equal(await page.locator("[data-module-draft]").count(), 0, "published: no draft marker attribute")
    assert.equal(await page.locator("[data-css-module=demo] iframe").getAttribute("src"), "/r/demo-css.preview.html", "published preview from /r")
    assert.doesNotMatch(await text("install"), /Draft|Черновик|r-drafts/, "published: no draft label or URL")
    assert((await text("install")).includes("@gooseui/demo-css"), "published: CSS Modules install")
    assert.equal(await page.locator("[data-test=usage] summary").innerText(), "components/ui/demo/demo.tsx", "published: source files")
    await pick("tailwind")

    // Nothing to choose: just the install command.
    await visit("plain")
    assert.equal(await tabs(), "", "no switches without HTML or a CSS Module")
    assert((await text("install")).includes("@gooseui/plain"))

    // Russian texts, a stale or broken saved choice falls back to the defaults.
    await page.evaluate(() => localStorage.setItem("gooseui-code-choice", JSON.stringify({ framework: "html", styles: "tailwind" })))
    await visit("switch-ru")
    assert.equal(await tabs(), "react html*")
    assert((await text("install")).includes("Скопировать всё"), "ru copy button")
    assert((await text("install")).includes("HTML и CSS в буфер обмена"), "ru copy hint")
    assert((await text("install")).includes("Изменить и запустить пример"), "ru CodePen hint")
    assert((await text("usage")).includes("Скрипт не нужен."), "ru no script note")
    await page.evaluate(() => localStorage.setItem("gooseui-code-choice", '{"framework":"vue","styles":"sass"}'))
    await visit("switch")
    assert.equal(await tabs(), "react* html tailwind* css", "unknown saved values fall back to React + Tailwind")

    assert.deepEqual(errors, [], "no page errors")
    console.log(`Docs switcher checked: React / HTML, Tailwind / CSS Modules, memory, copy, CodePen (${scripted} for the script case)`)
  } finally {
    await context.close()
  }
}

async function checkSwitch(page) {
  // Bundle the shipped module so the test uses real CSS Modules class names.
  const bundle = await build({
    stdin: {
      contents: `import { createRoot } from "react-dom/client"
import { Switch } from "./registry/gooseui/css/switch/switch"
createRoot(document.querySelector("main")).render(
  <>
    {["sm", "default", "lg"].map(size => <Switch key={size} size={size} aria-label={size} />)}
    <Switch disabled aria-label="disabled" />
  </>
)`,
      resolveDir: process.cwd(),
      loader: "tsx",
    },
    jsx: "automatic",
    define: { "process.env.NODE_ENV": '"production"' },
    bundle: true,
    write: false,
    outdir: "test",
  })
  const file = (ext) => bundle.outputFiles.find((f) => f.path.endsWith(ext)).text
  const css = readFileSync("registry/gooseui/css/switch/switch.module.css", "utf8")
  assert.equal(HTML_SNIPPETS.switch.module.css.trim(), css.trim(), "Switch docs out of date")
  assert.doesNotMatch(css, /\dpx\b|@(apply|tailwind|utility|theme|config)\b/)
  await page.goto("about:blank")
  await page.setViewportSize({ width: 800, height: 600 })
  await page.setContent(`<!doctype html><style>${file(".css")}</style><main></main>`)
  await page.addScriptTag({ content: file(".js") })
  await page.emulateMedia({ reducedMotion: "reduce" })
  const disabled = page.getByRole("switch", { name: "disabled" })
  assert.equal(await disabled.evaluate((el) => getComputedStyle(el).cursor), "not-allowed")
  const first = page.getByRole("switch", { name: "sm", exact: true })
  await page.keyboard.press("Tab")
  assert(await first.evaluate((el) => el.matches(":focus-visible")))
  await page.keyboard.press("Space")
  assert(await first.isChecked())
  for (const rootSize of [16, 20]) {
    await page.evaluate((n) => { document.documentElement.style.fontSize = n / 16 * 100 + "%" }, rootSize)
    for (const [size, height] of [["sm", 1.125], ["default", 1.5], ["lg", 2]]) {
      const input = page.getByRole("switch", { name: size, exact: true })
      assert.equal(await input.evaluate((el) => getComputedStyle(el).cursor), "pointer")
      for (const checked of [false, true]) {
        await input.setChecked(checked)
        const box = await input.evaluate((node) => {
          const [track, thumb] = [...node.parentElement.querySelectorAll("rect")].map((el) => el.getBoundingClientRect())
          return { height: track.height, gap: node.checked ? track.right - thumb.right : thumb.left - track.left }
        })
        assert(Math.abs(box.height - rootSize * height) < 0.1, size + " scale")
        assert(Math.abs(box.gap - box.height / 12) < 0.1, size + " thumb alignment")
      }
    }
  }
  console.log("Switch CSS Module checked at three sizes and two root font sizes")
}

const browser = await chromium.launch(process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : { channel: process.env.CHROME_CHANNEL || "chrome" })
try {
  const newPage = async () => {
    const page = await browser.newPage()
    await page.route("**/*", (route) => route.abort())
    return page
  }
  await checkExports(newPage)
  if (firstShard) {
    const page = await newPage()
    await compareWithOld(page)
    await checkSwitch(page)
    await checkDocsSwitcher(browser)
  }
} finally {
  await browser.close()
}
