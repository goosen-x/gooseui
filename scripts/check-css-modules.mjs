// React + CSS Modules end to end. By default it checks the published modules
// (<slug>-css in registry.json, files in public/r): run it after pnpm registry:build
// with the site on the given URL (pnpm dev, or next start for the production build).
// `--drafts` checks the drafts instead (after pnpm registry:build:drafts, pnpm dev).
// Capture CodePen's actual form fields without submitting anything to a third party.
// `--static` skips the docs pages and serves public/r (or public/r-drafts) itself: it
// checks the registry files, the CodePen payload file and both previews without Next.
//   node scripts/check-css-modules.mjs [--drafts] [URL] [slug ...]
//   node scripts/check-css-modules.mjs --static [--drafts] [slug ...]
// SHARD=2/3 checks a part of the modules, see scripts/shard.mjs.
import assert from "node:assert/strict"
import { existsSync, readFileSync } from "node:fs"
import { createServer } from "node:http"
import { extname, join, normalize } from "node:path"
import { createRequire } from "node:module"
import { chromium } from "playwright-core"
import { examples } from "./css-module-examples.mjs"
import { inParallel, shard } from "./shard.mjs"

const argv = process.argv.slice(2)
const staticMode = argv.includes("--static")
const draftMode = argv.includes("--drafts")
const args = argv.filter((a) => a !== "--static" && a !== "--drafts")
// Where the registry item, the CodePen payload and the preview live
const DIR = draftMode ? "r-drafts" : "r"
let server
if (staticMode) {
  const types = { ".html": "text/html", ".js": "text/javascript", ".json": "application/json" }
  server = createServer((req, res) => {
    const path = normalize(decodeURIComponent(new URL(req.url, "http://x").pathname))
    const file = join("public", path)
    if (path === "/favicon.ico") {
      res.writeHead(204).end()
      return
    }
    if (!path.startsWith(`/${DIR}/`) || !existsSync(file)) {
      res.writeHead(404).end()
      return
    }
    res.writeHead(200, { "content-type": types[extname(file)] ?? "text/plain" })
    res.end(readFileSync(file))
  })
  await new Promise((done) => server.listen(0, "127.0.0.1", done))
}
const base = new URL(
  staticMode
    ? `http://127.0.0.1:${server.address().port}`
    : args[0] || "http://localhost:3003",
)
let axe = null
try {
  axe = createRequire(import.meta.url).resolve("axe-core/axe.min.js")
} catch {}
const read = (file) => JSON.parse(readFileSync(file, "utf8"))
const browser = await chromium.launch(
  process.env.CHROME_PATH
    ? { executablePath: process.env.CHROME_PATH }
    : { channel: process.env.CHROME_CHANNEL || "chrome" },
)
const failures = []
const publishedItems = read("registry.json").items
const published = new Set(publishedItems.map((item) => item.name))
const drafts = new Set(
  read("registry.drafts.json").items.map((item) => item.name),
)
// Names in the built index that the shadcn CLI and the MCP server read
const builtIndex = draftMode
  ? new Set()
  : new Set(read("public/r/registry.json").items.map((item) => item.name))

/**
 * Brings the example to a readable phase for the contrast audit. Entrance
 * animations and transitions fade text in from opacity 0, so every short one
 * (and any that changes colour, opacity or visibility) is awaited. A long
 * animation that only drives geometry is an autoplay timer, such as the
 * TestimonialRotator ring whose animationend shows the next quote: waiting for
 * it would start the next fade, and axe would measure half-transparent text.
 * Timers are paused instead, after the awaited ones end and nothing new has
 * started, so the measured frame stays put. The next step reloads the page.
 */
async function readablePhase(page) {
  const unsettled = await page.evaluate(async () => {
    const SHORT_MS = 2000
    const DEADLINE = performance.now() + 15000
    const colour =
      /^(opacity|color|background|filter|backdropFilter|visibility|display|contentVisibility|clipPath|mask|webkitTextFillColor|textShadow|mixBlendMode)/
    const camel = (p) => p.replace(/-([a-z])/g, (_, c) => c.toUpperCase())
    const props = (a) =>
      a.transitionProperty
        ? [camel(a.transitionProperty)]
        : a.effect.getKeyframes().flatMap((k) => Object.keys(k))
    const left = (a) =>
      (a.effect.getComputedTiming().endTime - (a.currentTime ?? 0)) / Math.abs(a.playbackRate || 1)
    const frames = () => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)))
    for (;;) {
      // Let an animationend handler apply its change before looking again
      await frames()
      const running = document.getAnimations().filter((a) => {
        const timing = a.effect?.getComputedTiming()
        // A paused animation (a timer waiting for play) never finishes
        return a.playState === "running" && timing && Number.isFinite(timing.endTime) && !(typeof ScrollTimeline !== "undefined" && a.timeline instanceof ScrollTimeline)
      })
      const awaited = running.filter((a) => left(a) <= SHORT_MS || props(a).some((p) => colour.test(p)))
      if (!awaited.length) {
        for (const timer of running) timer.pause()
        return null
      }
      const rest = DEADLINE - performance.now()
      if (rest <= 0)
        return awaited.map((a) => `${a.animationName ?? a.transitionProperty} on ${a.effect.target?.outerHTML.slice(0, 80)}`)
      await Promise.race([
        Promise.all(awaited.map((a) => a.finished.catch(() => {}))),
        new Promise((r) => setTimeout(r, rest)),
      ])
    }
  })
  assert.equal(unsettled, null, "animations still change the text: " + unsettled)
}

async function focusRings(page) {
  await page.reload()
  await page.waitForSelector("#example [data-slot]", { state: "attached" })
  // Every element reached with Tab shows a focus indicator of its own.
  for (let step = 0; step < 6; step++) {
    await page.keyboard.press("Tab")
    const focus = await page.evaluate(() => {
      const el = document.activeElement
      if (!el || el === document.body || !el.closest("#example")) return null
      const own = getComputedStyle(el)
      const ring = (s) =>
        (s.outlineStyle !== "none" && Number.parseFloat(s.outlineWidth) > 0) ||
        s.boxShadow !== "none"
      // A focused native input may draw the ring on a styled wrapper
      // (:focus-within, :has(:focus-visible)) a few levels up.
      const wrappers = []
      for (let p = el.parentElement; p && p.id !== "example" && wrappers.length < 4; p = p.parentElement)
        wrappers.push(p)
      return {
        tag: el.outerHTML.slice(0, 80),
        visible: el.matches(":focus-visible"),
        range: el.matches("input[type=range]"),
        // A fan keeps each hit target still and outlines its moving artwork.
        // Check the actual outline, not the permanent shadow under every card.
        ring:
          (el.closest('[data-slot="card-fan"]') && [...el.querySelectorAll("span")].some((layer) => {
            const style = getComputedStyle(layer)
            return style.outlineStyle === "solid" && Number.parseFloat(style.outlineWidth) >= 2 &&
              style.outlineColor !== "transparent" && layer.getBoundingClientRect().width > 0
          })) ||
          ring(own) ||
          wrappers.some((p) => ring(getComputedStyle(p))) ||
          [...el.parentElement.children].some(
            (s) => s !== el && ring(getComputedStyle(s)),
          ),
      }
    })
    if (!focus) break
    if (!focus.ring && focus.range) {
      // A range input draws its ring on the thumb, which getComputedStyle
      // cannot read: compare the pixels with and without focus instead.
      const el = await page.evaluateHandle(() => document.activeElement)
      const focused = await el.screenshot()
      await el.evaluate((node) => node.blur())
      const blurred = await el.screenshot()
      await el.focus()
      focus.ring = !focused.equals(blurred)
    }
    assert(focus.ring, "no focus ring on " + focus.tag)
  }
}

async function exercise(page, slug) {
  await page.waitForSelector("#example [data-slot]", { state: "attached" })
  const geometry = await page.evaluate(() => {
    const root = document.querySelector("#example [data-slot]")
    const buttons = [
      ...document.querySelectorAll(
        "button:enabled, a[href],input[type=checkbox]:enabled, input[type=radio]:enabled, summary",
      ),
    ]
    return {
      overflow: document.documentElement.scrollWidth > innerWidth,
      wrongCursor: buttons
        .filter(
          (x) =>
            x.getClientRects().length &&
            // aria-disabled controls stay focusable and show not-allowed
            x.getAttribute("aria-disabled") !== "true" &&
            getComputedStyle(x).cursor !== "pointer",
        )
        .map((x) => x.outerHTML.slice(0, 100)),
      hasCSS: [...document.styleSheets].some(
        (sheet) => sheet.cssRules.length > 5,
      ),
      // The root may be display: contents (Hint) or a closed popover (Tooltip):
      // the example as a whole must render.
      visible:
        Boolean(root) &&
        document.querySelector("#example").getBoundingClientRect().height > 0,
    }
  })
  assert.deepEqual(geometry, {
    overflow: false,
    wrongCursor: [],
    hasCSS: true,
    visible: true,
  })
  const click = (selector) => page.locator(selector).first().click()
  const wait = (selector) =>
    page.waitForSelector(selector, { state: "visible" })
  switch (slug) {
    case "card-fan": {
      const deck = page.locator('[data-slot="card-fan"]')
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
      break
    }
    case "star-field": {
      const field = page.locator('[data-slot="star-field"]')
      assert.equal(await field.getAttribute("aria-hidden"), "true")
      assert.equal(await field.evaluate((el) => getComputedStyle(el).colorScheme), "dark")
      assert.equal(await field.locator("span").count(), 12)
      assert.equal(await field.evaluate((el) => getComputedStyle(el).pointerEvents), "none")
      assert.equal(await field.evaluate((el) =>
        el.getAnimations({ subtree: true }).length ===
        (matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 12)
      ), true)
      break
    }
    case "slide-to-confirm":
      await page.locator("button").press("Enter")
      await wait('[data-status="done"]')
      break
    case "loading-overlay":
      await wait("[data-slot=loading-overlay-layer]")
      assert.equal(await page.locator("[inert]").count(), 1)
      break
    case "date-picker":
      await click("[data-date-picker-trigger]")
      await click("[data-day]:not([aria-disabled=true])")
      await wait('[data-slot=date-picker] button[aria-label*="Clear"]')
      break
    case "hover-card":
      await page.keyboard.press("Tab")
      await wait("[popover]:popover-open")
      await page.keyboard.press("Escape")
      break
    case "bubble":
      await click("button")
      await wait("button[aria-pressed=true]")
      break
    case "trace":
      await page.locator("summary").press("Enter")
      await wait("details[open] [data-slot=trace-content]")
      break
    case "message-scroller":
      await click("[data-slot=message-scroller-jump]")
      await page.waitForFunction(
        () =>
          document.querySelector("[data-slot=message-scroller-viewport]")
            .scrollTop > 0,
      )
      break
    case "questionnaire":
      await click("label")
      await click("[type=submit]")
      await wait("[role=status]:not(:empty)")
      break
    case "code-block":
      await click("[data-slot=copy-button]")
      await wait("[data-copied]")
      break
    case "split-button":
      await click("[aria-haspopup=menu]")
      await click("[role=menuitem]")
      await wait("[role=status]:not(:empty)")
      break
    case "weekly-hours":
      await click("button[aria-haspopup=dialog]")
      await click("[data-unit=hours] [role=option]")
      await page.keyboard.press("Escape")
      await click("[role=switch]")
      assert(await page.locator("[role=combobox]").first().isDisabled())
      break
    case "dynamic-grid-gallery":
      await page.keyboard.press("Tab")
      await page.waitForFunction(
        () =>
          document.querySelector('[data-cell="0"]').clientWidth >
          document.querySelector('[data-cell="1"]').clientWidth,
      )
      break
    case "empty":
      await wait("[data-animated-icon]")
      break
    case "attachment":
      await wait("a[download]")
      break
    case "message":
      await wait("[data-slot=message-content]")
      break
    case "checkbox":
      await click("label")
      assert(await page.locator("input[type=checkbox]").first().isChecked() === false)
      break
    case "toggle":
      await click("[data-slot=toggle]")
      await wait("[data-slot=toggle][aria-pressed=true]")
      break
    case "category-hero": {
      const group = page.locator('[data-slot="category-hero"] [role=radiogroup]')
      const aligned = await group.evaluate((el) => {
        const labels = el.querySelectorAll("label")
        const copies = el.querySelectorAll(":scope > [aria-hidden=true] > span")
        el.dataset.sliding = ""
        const matches = copies.length === labels.length && [...copies].every((copy, i) => {
          const a = copy.getBoundingClientRect()
          const b = labels[i].getBoundingClientRect()
          return a.left === b.left && a.width === b.width && a.height === b.height
        })
        delete el.dataset.sliding
        return matches
      })
      assert(aligned, "highlight must match label bounds without a global reset")
      await group.locator("label").evaluateAll(([read, listen]) => {
        listen.click()
        read.click()
      })
      await page.waitForTimeout(400)
      assert.equal(await group.locator("input:checked").inputValue(), "read")
      await click('label:has-text("Listen")')
      await wait('[data-slot="category-hero"][data-value="listen"]')
      await page.keyboard.press("ArrowLeft")
      await wait('[data-slot="category-hero"][data-value="read"]')
      break
    }
    case "value-diff": {
      const table = page.locator("[data-slot=value-diff]")
      assert.equal(await table.locator("tbody tr").count(), 3)
      assert.equal(await table.locator("tbody tr").first().getAttribute("data-kind"), "changed")
      // Blocks in a narrow container, columns in a wide one
      const look = (width) =>
        table.evaluate((el, size) => {
          el.parentElement.style.inlineSize = size
          const { display } = getComputedStyle(el)
          el.parentElement.style.inlineSize = ""
          return display
        }, width)
      assert.equal(await look("360px"), "block")
      assert.equal(await look("800px"), "table")
      break
    }
    case "repeater":
      await click("button[aria-label='Move down: Spring auction']")
      await wait("[role=status]:has-text('Price guide, Spring auction, Dealer')")
      await click("[data-slot=repeater-row] >> nth=2 >> [aria-expanded]")
      await wait("[data-slot=repeater-row] >> nth=2 >> input:visible")
      break
    case "filter-builder":
      await click("button:has-text('Condition') >> nth=0")
      await wait("[role=status]:has-text('price gte 100 and title contains')")
      await page.getByLabel("Value: Status").selectOption("published")
      await wait("[role=status]:has-text('or status is published')")
      await click("button[aria-label='Remove condition: Price']")
      await wait("[role=status]:text-is('status is draft')")
      break
    case "announcement-bar": {
      const bar = page.locator("[data-slot=announcement-bar]").first()
      const timer = bar.locator("[role=timer]")
      // The time in words is for screen readers and changes once a minute
      assert.match(await timer.locator(":scope > span").last().innerText(), /^Time left: 2 days 14 hours \d+ minutes?$/)
      const width = () => timer.evaluate((el) => el.getBoundingClientRect().width)
      const before = [await timer.innerText(), await width()]
      await page.waitForTimeout(1100)
      const after = [await timer.innerText(), await width()]
      assert.notEqual(after[0], before[0], "countdown ticks")
      assert.equal(after[1], before[1], "countdown keeps its width")
      // Bringing the bar back while it is still closing turns it around
      await bar.evaluate((el) => {
        el.querySelector("[data-slot=announcement-bar-close]").click()
        localStorage.removeItem(el.dataset.storageKey)
        window.dispatchEvent(new StorageEvent("storage", { key: el.dataset.storageKey }))
      })
      await page.waitForTimeout(400)
      assert.equal(await bar.isVisible(), true, "a reopened bar stays open")
      // Closing collapses the height, leaves the layout and is remembered
      await bar.getByRole("button", { name: "Close announcement" }).click()
      await bar.waitFor({ state: "hidden" })
      await page.waitForFunction(() => document.querySelector("[data-slot=announcement-bar]").hidden)
      await page.reload()
      await page.waitForSelector("[data-slot=announcement-bar]", { state: "attached" })
      assert.equal(await bar.isVisible(), false, "a closed bar stays closed")
      // The next theme run loads the page again: start without a stored choice
      await page.evaluate(() => localStorage.removeItem("css-preview-bar"))
      break
    }
    case "status-headline": {
      const headlines = page.locator("[data-slot=status-headline]")
      // The meaning does not rest on colour: a word before the title, read aloud
      assert.deepEqual(
        await page.locator("h2, h3").evaluateAll((all) => all.map((el) => el.textContent.split(":")[0])),
        ["Good", "Problem", "Warning", "Question", "Not yet"],
      )
      const [icon, text, action] = await headlines.nth(1).evaluate((el) => {
        const line = el.querySelector("h2").getClientRects()[0]
        const link = el.querySelector("a").getBoundingClientRect()
        const mark = el.querySelector("svg").getBoundingClientRect()
        return [
          { middle: mark.top + mark.height / 2 },
          { top: line.top, bottom: el.querySelector("h2").parentElement.getBoundingClientRect().bottom, right: el.querySelector("h2").parentElement.getBoundingClientRect().right },
          { top: link.top, left: link.left },
        ]
      })
      assert(Math.abs(icon.middle - text.top - 16) < 1, "the icon stays with the first line of a long title")
      if (page.viewportSize().width < 600) assert(action.top >= text.bottom, "the action is under the text on a phone")
      else assert(action.left >= text.right && action.top < text.bottom, "the action is beside the text")
      break
    }
    case "attention-list": {
      const rows = page.locator("[data-slot=attention-item]")
      const wide = page.viewportSize().width > 600
      const hash = () => page.evaluate(() => location.hash)
      assert.equal(await rows.filter({ visible: true }).count(), 3, "limit keeps three rows")
      // The whole row is the link: a click in its corner, away from the title
      for (const [i, target] of [[0, "#newsletter"], [1, "#supplies"]]) {
        const box = await rows.nth(i).boundingBox()
        await page.mouse.click(box.x + box.width - 6, box.y + box.height - 6)
        assert.equal(await hash(), target)
      }
      assert.deepEqual(
        await rows.nth(2).evaluate((el) => [el.querySelectorAll("a, svg").length, getComputedStyle(el).cursor]),
        [1, "auto"],
        "a row without a link has no arrow and no hand",
      )
      // The tone is a part of the link name, and the button of a row takes its clicks
      for (const name of ["Urgent: The newsletter did not go out", "Warning: The ceramics workshop is running out of clay"])
        assert.equal(await page.getByRole("link", { name, exact: true }).count(), 1, name)
      await rows.nth(2).getByRole("button", { name: "Try again" }).click({ trial: true })
      const width = await page.locator("[data-slot=attention-list]").evaluate((el) => {
        el.parentElement.style.inlineSize = "fit-content"
        const found = el.offsetWidth
        el.parentElement.style.inlineSize = ""
        return found
      })
      assert(width > 300, `a parent as wide as its content squeezes the list to ${width}px`)
      assert.equal(await page.getByText("Newsletter", { exact: true }).isVisible(), wide, "a narrow list keeps only the arrow")
      const more = page.locator("summary")
      assert.equal((await more.innerText()).trim(), "Show 2 more")
      await more.press("Enter")
      assert.equal((await more.innerText()).trim(), "Show less")
      assert.equal(await rows.filter({ visible: true }).count(), 5, "the rest opens without JavaScript")
      break
    }
    case "stat-card": {
      const cards = page.locator("[data-slot=stat-card]")
      const text = async (i) => (await cards.nth(i).innerText()).replace(/\s+/g, " ")
      assert.match(await text(0), /1,284 \+12% vs last week/)
      assert.match(await text(1), /9 \+50%/)
      assert.match(await text(2), /\$1,284,567\.00 −2%/, "a real minus")
      assert.match(await text(4), /No data The report comes at 18:00/)
      assert.match(await text(5), /Refunds today 0 −2 since yesterday/, "zero is a number")
      // Good and bad have a colour, a small change and goodWhen="none" are grey
      const colours = await cards.evaluateAll((all) => [0, 1, 2, 5].map((i) => {
        const probe = document.body.appendChild(document.createElement("i"))
        const token = (name) => ((probe.style.color = `var(--${name})`), getComputedStyle(probe).color)
        const names = ["success", "destructive", "muted-foreground"].map((name) => [token(name), name])
        probe.remove()
        const change = [...all[i].querySelectorAll("span")].find((el) => /^[+−]/.test(el.textContent) && el.querySelector("svg"))
        return Object.fromEntries(names)[getComputedStyle(change).color]
      }))
      assert.deepEqual(colours, ["success", "destructive", "muted-foreground", "muted-foreground"])
      // The number arrives and nothing jumps: loading, a number and no data are of one height
      const heights = await cards.evaluateAll((all) => {
        all[0].parentElement.style.alignItems = "start"
        const found = [1, 3, 4].map((i) => all[i].getBoundingClientRect().height)
        all[0].parentElement.style.alignItems = ""
        return found
      })
      assert.equal(new Set(heights).size, 1, "heights " + heights)
      assert.equal(await cards.nth(3).getAttribute("aria-busy"), "true")
      // A long number stays on one line and gets smaller in a narrow card
      const long = await cards.nth(2).evaluate((el) => {
        el.style.inlineSize = "9rem"
        const [number, ...more] = el.querySelector("bdi").getClientRects()
        const over = number.right - el.getBoundingClientRect().right + 16
        el.style.inlineSize = ""
        return [more.length, over < 1]
      })
      assert.deepEqual(long, [0, true], "the number breaks or sticks out")
      // The whole card is the link, only a chart that takes focus keeps its own clicks
      const hash = () => page.evaluate(() => location.hash)
      const chart = cards.first().locator("svg[role=img]")
      const at = await chart.boundingBox()
      await chart.evaluate((el) => (el.tabIndex = 0))
      await page.mouse.click(at.x + at.width / 2, at.y + at.height / 2)
      assert.equal(await hash(), "", "a click on the chart stays on the page")
      await page.mouse.click(at.x + at.width / 2, at.y - 4)
      assert.equal(await hash(), "#orders", "a click beside the chart opens the page")
      await chart.evaluate((el) => {
        el.removeAttribute("tabindex")
        history.replaceState(null, "", location.pathname)
      })
      await page.mouse.click(at.x + at.width / 2, at.y + at.height / 2)
      assert.equal(await hash(), "#orders", "a picture is a part of the link")
      break
    }
    case "sparkline": {
      const charts = page.locator("[data-slot=sparkline]")
      const tip = page.locator("[data-slot=sparkline-tip]")
      const said = async () => ((await tip.count()) ? (await tip.innerText()).replace(/\s+/g, " ") : null)
      assert.equal(await charts.first().getAttribute("aria-label"), "Visits: first 820 (Mon), last 1,040 (Fri)")
      assert.equal(await charts.nth(3).getAttribute("aria-label"), "Refunds: 2 (Mon)")
      const heights = await charts.evaluateAll((all) => all.map((el) => el.getBoundingClientRect().height))
      assert.equal(new Set(heights).size, 1, "an empty chart keeps the height: " + heights)
      assert.equal(await charts.last().textContent(), "Orders: No data")
      // Under the mouse the number follows the nearest point and stays inside the chart
      const box = await charts.first().boundingBox()
      for (const [part, words] of [[0.02, "820 Mon"], [0.52, "870 Wed"], [0.98, "1,040 Fri"]]) {
        await page.mouse.move(box.x + box.width * part, box.y + box.height / 2)
        assert.equal(await said(), words)
        const at = await tip.boundingBox()
        assert(at.x >= box.x - 1 && at.x + at.width <= box.x + box.width + 1, "the number sticks out of the chart")
      }
      const plot = await charts.first().locator("svg").boundingBox()
      for (const [shift, words] of [[-2, "820 Mon"], [2, "910 Tue"]]) {
        await page.mouse.move(plot.x + plot.width / 8 + shift, box.y + 20)
        assert.equal(await said(), words, "the nearest point and not its neighbour")
      }
      await page.mouse.move(1, 1)
      assert.equal(await said(), null, "the number leaves with the mouse")
      await page.mouse.move(plot.x, box.y + 20)
      await charts.first().dispatchEvent("pointercancel")
      assert.equal(await said(), null, "the number leaves when a finger scrolls the page")
      await page.mouse.move(1, 1)
      // The keyboard: the last point first, then the arrows
      await page.keyboard.press("Tab")
      await page.keyboard.press("Tab")
      assert.equal(await said(), "20.2 °C Sat")
      for (const [key, words] of [["ArrowLeft", "20.6 °C Fri"], ["ArrowLeft", "No data Thu"], ["Home", "20.4 °C Mon"], ["ArrowLeft", "20.4 °C Mon"], ["End", "20.2 °C Sat"]]) {
        await page.keyboard.press(key)
        assert.equal(await said(), words, key)
      }
      await page.keyboard.press("Control+Home")
      assert.equal(await said(), "20.2 °C Sat", "Ctrl and Home belong to the browser")
      await page.keyboard.press("Escape")
      assert.equal(await said(), null, "Escape hides the number")
      // The gaps split the line in three, the day between them is a dot
      const parts = await charts.nth(1).locator("path").last().getAttribute("d")
      assert.equal(parts.match(/M/g).length, 3)
      break
    }
    case "contact-popover": {
      const panel = page.locator("[data-slot=popover-content]")
      const field = (name) => panel.locator(`[name=${name}]`)
      const focused = () => page.evaluate(() => document.activeElement.getAttribute("name"))
      const size = () => panel.evaluate((el) => [el.offsetWidth, el.offsetHeight])
      const settled = () => page.waitForTimeout(450)
      await click("[data-slot=popover-trigger]")
      await wait("[data-slot=popover-content]:popover-open")
      await settled()
      assert.equal(await focused(), "name", "focus moves to the first field")
      if (page.viewportSize().width < 640) {
        const box = await panel.boundingBox()
        assert.deepEqual([box.x, box.width, box.y + box.height], [0, page.viewportSize().width, 720], "a sheet at the bottom of a phone")
        assert.equal(await field("phone").evaluate((el) => getComputedStyle(el).fontSize), "16px", "iOS must not zoom in")
      }
      await page.keyboard.press("Enter")
      await wait("[name=phone][aria-invalid=true]")
      assert.equal(await focused(), "phone", "focus moves to the first mistake")
      assert.equal(await panel.locator("[aria-invalid=true]").count(), 2)
      await field("phone").fill("+1 555 0100")
      await field("name").fill("fail")
      await page.keyboard.press("Escape")
      await page.waitForSelector("[data-slot=popover-content]:popover-open", { state: "detached" })
      await page.waitForFunction(() => document.activeElement.matches("[data-slot=popover-trigger]"))
      await page.keyboard.press("Enter")
      await wait("[data-slot=popover-content]:popover-open")
      assert.equal(await field("phone").inputValue(), "+1 555 0100", "typed text survives closing")
      await field("consent").press("Space")
      await field("phone").press("Enter")
      await wait("[role=alert]:has-text('not sent')")
      assert.equal(await field("phone").inputValue(), "+1 555 0100", "a failed form stays filled in")
      await settled()
      assert(!(await panel.evaluate((el) => el.innerHTML)).includes("555 0100"), "values stay out of the markup")
      const before = await size()
      await field("name").fill("Dana")
      await click("button:has-text('Try again')")
      await wait("[data-slot=contact-popover-sent]:not([inert])")
      await settled()
      assert.deepEqual(await size(), before, "the panel keeps its size")
      assert.equal(await field("phone").inputValue(), "", "the form is cleared")
      assert.equal(await page.evaluate(() => document.activeElement.textContent), "Close")
      await page.keyboard.press("Enter")
      await page.waitForSelector("[data-slot=popover-content]:popover-open", { state: "detached" })
      // The trap for bots is not sent while it is empty.
      await wait("[role=status]:text-is('Sent: name, phone, consent')")
      await click("[data-slot=popover-trigger]")
      await wait("[data-slot=contact-popover-form]:not([inert])")
      await page.waitForFunction(() => document.activeElement.getAttribute("name") === "name")
      await page.keyboard.press("Escape")
      break
    }
    case "infinite-grid": {
      const grid = page.locator('[data-slot="infinite-grid"]')
      const stage = grid.locator(":scope > [aria-hidden=true]")
      const offset = () =>
        stage.evaluate((el) => getComputedStyle(el).translate.split(" ").map(Number.parseFloat))
      const cell = await stage.locator(":scope > div").first().evaluate((el) => Number.parseFloat(getComputedStyle(el).width))
      await grid.focus()
      await page.keyboard.press("ArrowRight")
      await page.waitForTimeout(2500)
      assert(Math.abs((await offset())[0] + cell) < 1, "arrow moves by one cell")
      // A drag over a link moves the grid and does not open the link.
      const box = await grid.boundingBox()
      const x = box.x + box.width / 2
      const y = box.y + box.height / 2
      await page.mouse.move(x, y)
      await page.mouse.down()
      await page.mouse.move(x - 300, y - 60, { steps: 8 })
      await page.waitForTimeout(120)
      await page.mouse.up()
      assert(Math.abs((await offset())[0] + cell + 300) < 1, "drag follows the pointer")
      assert.equal(new URL(page.url()).hash, "", "drag must not open a link")
      const covered = await stage.locator(":scope > div").evaluateAll((all) => {
        const r = all.map((el) => el.getBoundingClientRect())
        return [Math.min(...r.map((b) => b.left)), Math.max(...r.map((b) => b.right))]
      })
      assert(covered[0] <= box.x && covered[1] >= box.x + box.width, "cells cover the grid")
      await grid.locator("li a").nth(3).focus()
      await page.waitForTimeout(2500)
      const centred = await stage.locator("[data-active]").boundingBox()
      assert(Math.abs(centred.x + centred.width / 2 - x) < 2, "focused item moves to the centre")
      break
    }
    case "3d-decorations":
      await wait('picture[data-shape="trefoil"] img')
      break
    case "toggle-group":
      await click("label:has-text('Day')")
      await wait("[role=status]:has-text('Range: day')")
      break
    case "badge":
      await click("[data-slot=badge-remove]")
      await wait("[role=status]:not(:empty)")
      break
    case "button":
      await click("button")
      await wait("[role=status]:not(:empty)")
      break
    case "field":
      await page.locator("input").fill("x")
      await page.locator("input").blur()
      await wait("[data-slot=field-error]")
      break
    case "form":
      assert(await page.locator("form").evaluate((form) => form.noValidate))
      await click("[type=submit]")
      await wait("[data-slot=field-error]")
      await wait("input[aria-invalid=true]:focus")
      await page.locator("input").fill("Al")
      await click("[type=submit]")
      await wait("[role=status]:not(:empty)")
      break
    case "input-group":
      await click("[data-slot=input-group-button]")
      await wait("[role=status]:not(:empty)")
      break
    case "button-group":
      await click("button >> nth=1")
      await wait("[role=status]:has-text('Next')")
      break
    case "collapsible":
      await click("[data-slot=collapsible-trigger]")
      await wait("[data-slot=collapsible-content][data-state=open]")
      break
    case "tabs":
      await click("label:has-text('Password')")
      await wait("[data-slot=tabs-content]:has-text('Update your password')")
      await page.keyboard.press("ArrowRight")
      await wait("[data-slot=tabs-content]:has-text('Invite people')")
      break
    case "tooltip":
      await page.locator("button").focus()
      await wait("[role=tooltip]:popover-open")
      await page.keyboard.press("Escape")
      await page.waitForSelector("[role=tooltip]", { state: "hidden" })
      break
    case "hint":
      await page.locator("span[tabindex]").focus()
      await wait("[role=tooltip] >> nth=1")
      await page.keyboard.press("Escape")
      await page.waitForSelector("[role=tooltip] >> nth=1", { state: "hidden" })
      break
    case "dropdown-menu":
      await click("button:has-text('Open menu')")
      await wait("[role=menu]:popover-open")
      await click("[role=menuitem]:has-text('Settings')")
      await wait("[role=status]:has-text('Settings')")
      await page.waitForSelector("[role=menu]", { state: "hidden" })
      break
    case "dialog":
    case "sheet":
    case "drawer":
      await click("button[aria-haspopup], button[aria-expanded]")
      await wait("dialog[open]")
      await wait("[role=status]:has-text('Opened')")
      if (slug === "dialog" || slug === "sheet") {
        const close = page.locator("dialog[open] > button:has(svg)").last()
        await close.hover()
        assert(await close.evaluate((el) =>
          el.offsetWidth > 0 && el.offsetHeight === el.offsetWidth &&
          getComputedStyle(el).borderRadius === "50%",
        ), slug)
      }
      await page.keyboard.press("Escape")
      await page.waitForSelector("dialog[open]", { state: "detached" })
      await wait("[role=status]:has-text('Closed')")
      break
    case "cart-popover": {
      const panel = page.locator("[data-slot=cart-popover-panel]")
      const phone = page.viewportSize().width < 640
      await click("[data-slot=cart-popover-trigger]")
      await wait("[data-slot=cart-popover-panel]")
      // A sheet on a phone is modal, the popover on a wide screen is not
      assert.equal(await panel.evaluate((el) => el.matches(":modal")), phone)
      await click("button[aria-label='Increase quantity of Podcast Workbook']")
      await wait("[data-slot=cart-popover-trigger][aria-label='Cart, 4 items']")
      await wait("[data-slot=cart-popover-panel]:has-text('$252.30')")
      // The focus goes on to the next item, then to the empty cart
      const focused = () => page.evaluate(() => document.activeElement.getAttribute("aria-label") ?? document.activeElement.dataset.slot)
      await page.locator("button[aria-label^='Remove Web']").press("Enter")
      assert.equal(await focused(), "Remove Podcast Workbook")
      await page.keyboard.press("Enter")
      await wait("[data-cart-empty]")
      assert.equal(await focused(), "cart-popover-panel")
      await page.keyboard.press("Escape")
      await page.waitForSelector("[data-slot=cart-popover-panel]", { state: "hidden" })
      assert.equal(await focused(), "Cart, 0 items")
      await wait("[role=status]:has-text('podcast: removed')")
      break
    }
    case "popover":
      await click("[data-slot=popover-trigger]")
      await wait("[role=dialog]:popover-open")
      await click("button:has-text('Done')")
      await wait("[role=status]:has-text('Closed')")
      break
    case "alert-dialog":
      await click("[data-slot=alert-dialog-trigger]")
      await wait("dialog[open]")
      await click("[data-slot=alert-dialog-action]")
      await page.waitForSelector("dialog[open]", { state: "detached" })
      await wait("[role=status]:has-text('Deleted')")
      break
    case "hover-scroll-screenshot":
      await page.locator("[data-slot=hover-scroll-screenshot]").focus()
      await page.waitForFunction(
        () =>
          matchMedia("(prefers-reduced-motion: reduce)").matches ||
          getComputedStyle(
            document.querySelector("[data-slot=hover-scroll-screenshot] > div"),
          ).translate !== "none",
      )
      break
    case "step-progress":
      await wait("[role=progressbar][aria-valuenow='40']")
      break
    case "scroll-progress":
      await page.locator("[tabindex='0']").evaluate((el) => {
        el.scrollTop = el.scrollHeight
      })
      break
    case "relative-time":
      await wait("time:has-text('3 minutes ago')")
      await wait("time[data-stale]")
      await wait("time:has-text('in 2 weeks')")
      break
    case "sliding-number":
      await click("[aria-label=Increase]")
      await wait("[data-slot=sliding-number]:has-text('135')")
      break
    case "paint-roller-loader":
    case "ripple-loader":
      await wait("[role=status]:has-text('Loading')")
      break
    case "copy-button":
      await click("[data-slot=copy-button] >> nth=0")
      await wait("[role=status]:has-text('npm i gooseui')")
      await wait("[data-slot=copy-button][data-copied]")
      break
    case "copy-field":
      await click("[data-slot=copy-button] >> nth=0")
      await wait("[role=status]:has-text('prj_8Kq2xV1Lm9')")
      break
    case "animated-timer":
      await wait("[data-slot=animated-timer][data-ready]")
      await page.waitForFunction(() =>
        /^\d\d:\d\d:\d\d$/.test(document.querySelector("[data-text]").textContent),
      )
      break
    case "digital-clock":
      await wait("[role=timer][aria-label^='Current time']")
      break
    case "stacking-cards":
      await page.locator("[tabindex='0']").evaluate((el) => {
        el.scrollTop = el.scrollHeight
      })
      await page.waitForFunction(() => {
        const cards = [...document.querySelectorAll("[data-slot=stacking-card]")]
        const tops = cards.map((c) => c.getBoundingClientRect().top)
        return tops[3] - tops[0] > 20 && tops[3] - tops[0] < 60
      })
      break
    case "silhouette-reveal":
      await click("[data-slot=silhouette-reveal]")
      await page.waitForFunction(
        () =>
          getComputedStyle(document.querySelector("[data-slot=silhouette-reveal] img")).opacity === "1",
      )
      break
    case "range-slider":
      await page.locator("input[type=range] >> nth=0").focus()
      await page.keyboard.press("ArrowRight")
      await wait("[role=status]:has-text('$90 – $320')")
      break
    case "language-switcher":
      await click("[aria-label=Language] >> nth=0")
      await wait("[role=menu]:popover-open")
      await click("[role=menu]:popover-open [role=menuitem][lang=de]")
      await wait("[aria-label=Language] >> nth=0 >> text=de")
      break
    case "progress-ring":
      await click("button:has-text('+25%')")
      await wait("[role=progressbar][aria-valuenow='60']")
      break
    case "rating":
      await click("[role=radiogroup] label:has(input[value='4'])")
      await wait("[role=status]:has-text('4 of 5')")
      break
    case "rating-breakdown":
      await wait("[data-slot=rating-breakdown] [role=img][aria-label='Average 4.5 out of 5']")
      break
    case "marquee":
      await page.waitForSelector("[data-slot=marquee] [data-clone]", { state: "attached" })
      break
    case "theme-toggle":
      await click("[data-slot=theme-toggle] >> nth=0")
      await wait("[role=status]:has-text('dark')")
      await wait("[data-slot=theme-toggle][aria-label='Switch to light mode'] >> nth=0")
      break
    case "details-accordion":
      await page.locator("summary:has-text('Do you offer refunds?')").first().press("Enter")
      assert(await page.locator("summary:focus-visible").first().evaluate((el) => {
        const css = getComputedStyle(el)
        const inset = -parseFloat(css.outlineOffset)
        return css.outlineStyle !== "none" && inset > parseFloat(css.outlineWidth) &&
          Math.min(parseFloat(css.paddingLeft), parseFloat(css.paddingRight)) - inset >= 8
      }), "Visible, inset accordion focus with space around the label and icon")
      await wait("details[open]:has-text('Within 14 days')")
      assert(!(await page.locator("details:has-text('Can I change') >> nth=0").getAttribute("open") !== null))
      break
    case "pagination":
      await click("a[rel=next]")
      await wait("a[aria-current=page]:has-text('5')")
      break
    case "compare-slider":
      await page.waitForSelector("[data-slot=compare-slider][data-ready]", { state: "attached" })
      await page.locator("input[type=range]").focus()
      await page.keyboard.press("ArrowRight")
      await wait("[role=status]:has-text('Divider at 55%')")
      break
    case "slider":
      await page.locator("input[aria-label=Volume]").focus()
      await page.keyboard.press("ArrowRight")
      await wait("[role=status]:has-text('Volume 41%')")
      break
    case "burger-button":
      await click("button[data-slot=burger-button] >> nth=0")
      await wait("button[data-state=open][aria-expanded=true]")
      await click("button[popovertarget]")
      await wait("#burger-demo-menu:popover-open")
      await wait("button[popovertarget][data-state=open]")
      break
    case "scroll-spy":
      await wait("[data-slot=scroll-spy][data-visible]")
      await click("a[href='#spy-pricing']")
      await wait("[role=status]:has-text('Jumped to spy-pricing')")
      await wait("a[href='#spy-pricing'][aria-current=location]")
      break
    case "fade-scroller":
      await page.locator("[role=region][aria-label=Categories]").evaluate((el) => {
        el.scrollLeft = 60
      })
      await page.waitForFunction(() =>
        Number.parseFloat(
          getComputedStyle(document.querySelector("[data-slot=fade-scroller]")).getPropertyValue("--fs-start"),
        ) > 0,
      )
      break
    case "auth-panel":
      await page.locator("[data-slot=auth-panel] input").fill("demo@example.com")
      await page.keyboard.press("Enter")
      await wait("[role=status]:has-text('Email format verified locally.')")
      break
    case "otp-input":
      await page.locator("[data-slot=input-otp-input]").focus()
      await page.keyboard.type("123456")
      await wait("[role=status]:has-text('Verified')")
      await wait("[data-status=success]")
      break
    case "install-command":
      await click("label:has-text('pnpm')")
      await click("[data-slot=copy-button]")
      await wait("[role=status]:has-text('Copied: pnpm dlx shadcn@latest add @gooseui/button')")
      break
    case "gauge":
      await wait("[role=meter][aria-label='Battery health'][aria-valuenow='72']")
      await click("button:has-text('Change value')")
      await wait("[role=meter][aria-label='Battery health'][aria-valuenow='92']")
      break
    case "stat-counter":
      await wait("[data-slot=stat-counter] >> text=12,480")
      break
    case "floating-label-input":
      await page.locator("input[name=email]").fill("ann@example.com")
      await click("button[type=submit]")
      await wait("[role=status]:has-text('Sent from ann@example.com')")
      break
    case "select":
      await page.locator("select >> nth=0").selectOption("dub")
      await wait("[role=status]:has-text('Region: dub')")
      break
    case "resizable":
      await wait("[aria-label='Resize sidebar'][aria-valuenow='30']")
      await page.locator("[aria-label='Resize sidebar']").focus()
      await page.keyboard.press("ArrowRight")
      await wait("[aria-label='Resize sidebar'][aria-valuenow='35']")
      break
    case "video-dialog":
      await click("[data-slot=video-dialog-trigger]")
      await wait("dialog[open]")
      await page.keyboard.press("Escape")
      await page.waitForSelector("dialog[open]", { state: "detached" })
      break
    case "notification-prompt":
      await wait("[data-slot=notification-prompt][data-open=true] >> nth=1")
      await click("[data-slot=notification-prompt] >> nth=0 >> button:has-text('Not now')")
      await wait("[role=status]:has-text('Dismissed')")
      break
    case "toc-scrollspy":
      await click("a[href='#toc-a11y']")
      await wait("[role=status]:has-text('Jumped to toc-a11y')")
      await wait("a[href='#toc-a11y'][aria-current=location]")
      break
    case "responsive-hint":
      await page.locator("[data-slot=responsive-hint][data-mode=tooltip] button").focus()
      await page.keyboard.press("Shift+Tab")
      await page.keyboard.press("Tab")
      await page.waitForFunction(
        () =>
          getComputedStyle(
            document.querySelector("[data-slot=responsive-hint][data-mode=tooltip] [role=tooltip]"),
          ).visibility === "visible",
      )
      await click("[data-slot=responsive-hint][data-mode=sheet] > button")
      await wait("[data-slot=responsive-hint][data-mode=sheet] [role=dialog]:popover-open")
      await page.keyboard.press("Escape")
      break
    case "testimonial-rotator":
      await wait("figure[data-current]:has-text('Ann Lee')")
      await click("label:has(input[aria-label='Show testimonial from Kim Park'])")
      await wait("figure[data-current]:has-text('Kim Park')")
      break
    case "add-to-calendar":
      await click("[data-slot=add-to-calendar] >> nth=0 >> button")
      await wait("[popover]:popover-open a:has-text('Google Calendar')")
      await wait("[popover]:popover-open a[download='design-review.ics']")
      await page.keyboard.press("Escape")
      break
    case "option-picker":
      await click("label:has-text('Yearly')")
      await wait("[role=status]:has-text('Billing: year')")
      await click("[data-variant=slider] label:has-text('L') >> nth=0")
      await page.waitForFunction(() => document.querySelector("[data-variant=slider] :checked")?.value === "l")
      break
    case "timeline":
      await wait("[data-slot=timeline-item][aria-current=step]:has-text('Out for delivery')")
      await wait("[data-slot=timeline-item][data-status=completed] >> nth=1")
      break
    case "corner-badge":
      await wait("[data-slot=corner-badge][data-corner-photo]")
      await page.waitForFunction(() =>
        getComputedStyle(document.querySelector("[data-slot=corner-badge][data-shape=circle]").parentElement).maskImage.includes("radial-gradient"),
      )
      break
    case "scroll-to-top":
      await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight))
      await page.waitForFunction(
        () => getComputedStyle(document.querySelector("[data-slot=scroll-to-top]")).visibility === "visible",
      )
      await click("[data-slot=scroll-to-top]")
      await page.waitForFunction(() => window.scrollY === 0)
      break
    case "share-buttons":
      await wait("a[aria-label='Share on Telegram'][href^='https://t.me/share/url?url=https%3A%2F%2Fgooseui.pro']")
      await wait("button[aria-label='Copy link']")
      await click("[data-slot=share-buttons] >> nth=2 >> button[popovertarget]")
      await wait("[popover]:popover-open a:has-text('LinkedIn')")
      await page.keyboard.press("Escape")
      break
    case "baseline-status":
      await wait("[data-slot=baseline-status][aria-label='Baseline Widely available since 2020']")
      await wait("[data-supported=true]:has-text('CSS grid')")
      break
    case "avatar-group":
      await wait("[data-slot=avatar-group-overflow]:has-text('+2')")
      await click("[data-slot=avatar-group-overflow]")
      await wait("[role=status]:has-text('Show all members')")
      await click("button:has([aria-label='Omar Diaz (busy)'])")
      await wait("[role=status]:has-text('Open Omar Diaz')")
      break
    case "promo-banner":
      await wait("dialog[data-slot=promo-banner][open]")
      await click("dialog[data-slot=promo-banner] button[aria-label='Close banner']")
      await page.waitForSelector("dialog[data-slot=promo-banner][open]", { state: "detached" })
      await wait("[role=status]:has-text('Banner closed')")
      break
    case "signature-pad": {
      const box = await page.locator("[data-slot=signature-pad] canvas >> nth=0").boundingBox()
      await page.mouse.move(box.x + 30, box.y + 60)
      await page.mouse.down()
      await page.mouse.move(box.x + 120, box.y + 90, { steps: 8 })
      await page.mouse.move(box.x + 200, box.y + 50, { steps: 8 })
      await page.mouse.up()
      await wait("[role=status]:has-text('Strokes: 1')")
      break
    }
    case "scratch-card":
      await wait("[data-slot=scratch-card][data-ready] >> nth=0")
      await page.locator("[data-slot=scratch-card-reveal] >> nth=0").focus()
      await page.keyboard.press("Enter")
      await wait("[data-slot=scratch-card][data-state=revealed]")
      await wait("[role=status]:has-text('Revealed')")
      break
    case "toast":
      await click("button:has-text('Save')")
      await wait("[data-slot=toaster] li[data-type=success]:has-text('Your changes are live.')")
      await click("[data-slot=toaster] button:has-text('Undo')")
      await wait("[role=status]:has-text('Undone')")
      await click("button:has-text('Fail')")
      await wait("[data-slot=toaster] li[data-type=error][role=alert]")
      break
    case "device-frame":
      await wait("[data-slot=device-frame][data-model=foldable][data-folded=false]")
      await wait("[data-slot=device-frame-screen] >> text=Inner screen")
      break
    case "morphing-dialog":
      await click("[data-morphing-trigger]")
      await wait("dialog[data-morphing-dialog][open]")
      await click("dialog[data-morphing-dialog] button[aria-label='Close dialog']")
      await page.waitForSelector("dialog[data-morphing-dialog][open]", { state: "detached" })
      break
    case "searchbar":
      await page.locator("#city-search").fill("ber")
      await wait("[role=option]:has-text('Bergen')")
      await page.keyboard.press("ArrowDown")
      await page.keyboard.press("Enter")
      await wait("[role=status]:has-text('Picked Bern')")
      break
    case "tag-input":
      await page.locator("input[aria-label=Topics]").fill("ne")
      await wait("[role=option]:has-text('next')")
      await page.keyboard.press("ArrowDown")
      await page.keyboard.press("Enter")
      await wait("[role=status]:has-text('Tags: css, react, next')")
      break
    case "rotary-dial":
      await page.locator("[role=slider][aria-label=Size]").focus()
      await page.keyboard.press("ArrowRight")
      await wait("[role=slider][aria-label=Size][aria-valuetext=L]")
      await wait("[role=status]:has-text('Size index 3')")
      break
    case "video-synced-steps":
      await wait("[aria-current=step]:has-text('Pick a city')")
      await page.getByRole("button", { name: /Choose dates/ }).click()
      break
    case "radar-chart":
      await wait("[role=img][aria-label='Alpha, Speed: 80']")
      await wait("table th:has-text('Stamina')")
      break
    case "quantity-slider":
      await click("button[aria-label=Increase] >> nth=0")
      await wait("[role=status]:has-text('Quantity 5')")
      await click("label:has-text('kg')")
      await wait("input[type=number][value='1.5']")
      break
    case "activity-heatmap":
      await click("[role=gridcell][data-date='2026-06-30']")
      await wait("[role=status]:has-text('2026-06-30')")
      await page.keyboard.press("ArrowLeft")
      await wait("[role=gridcell][data-date='2026-06-23']:focus")
      break
    case "calendar":
      await click("[data-day='2026-03-18'] >> nth=0")
      await wait("[role=status]:has-text('Picked 2026-03-18')")
      await wait("[aria-multiselectable=true] [data-day='2026-03-11'][data-selected]")
      break
    case "menubar":
      await click("[data-slot=menubar-trigger]:has-text('File')")
      // Popovers open before the toggle event moves focus. Send keys only
      // when the intended menu receives them, including with reduced motion.
      await wait("[data-slot=menubar-content]:popover-open:focus-within")
      await page.keyboard.press("ArrowRight")
      await wait("[data-slot=menubar-content]:popover-open [role=menuitemradio]")
      await wait("[data-slot=menubar-content]:popover-open [role=menuitemcheckbox]:focus")
      await page.keyboard.press("ArrowLeft")
      await wait("[data-slot=menubar-content]:popover-open [role=menuitem]:focus:has-text('New tab')")
      await click("[role=menuitem]:has-text('New tab')")
      await wait("[role=status]:has-text('New tab')")
      break
    case "context-menu":
      await page.locator("[data-slot=context-menu-trigger]").click({ button: "right" })
      await wait("[data-slot=context-menu-content]:popover-open")
      await page.locator("[role=menuitem]:has-text('More tools')").hover()
      await wait("[data-context-menu-sub]:popover-open")
      await click("[role=menuitem]:has-text('Back')")
      await wait("[role=status]:has-text('Back')")
      break
    case "image-viewer":
      await click("button[aria-label='Zoom in']")
      await wait("output:has-text('125%')")
      await click("button:has-text('Open full screen')")
      await wait("dialog[open] [data-image-viewer-viewport]")
      await wait("[role=status]:has-text('Dialog open')")
      await page.keyboard.press("Escape")
      await wait("[role=status]:has-text('Dialog closed')")
      break
    case "chart":
      await page.locator("[role=group][aria-label='Desktop, Feb: 305']").focus()
      await wait("[role=group][aria-label='Desktop, Feb: 305']:focus-within [data-p]")
      await wait("[role=group][aria-label='Profit, Q2: -4k']")
      await wait("table th:has-text('Mobile')")
      break
    case "combobox":
      await page.locator("input[aria-label=Framework]").fill("re")
      await wait("[data-slot=combobox-content]:popover-open [role=option]:has-text('Remix')")
      await page.keyboard.press("ArrowDown")
      await page.keyboard.press("Enter")
      await wait("[role=status]:has-text('Framework remix')")
      await wait("[data-slot=combobox-chip]:has-text('Accessibility')")
      break
    case "cookie-consent":
      await click("summary:has-text('Customize')")
      await wait("[role=switch][name=analytics]:checked")
      await click("[role=switch][name=analytics]")
      await click("button[value=custom]")
      await wait("[role=status]:has-text('Saved custom, analytics false')")
      await page.waitForSelector("dialog[data-variant=card]:not([open])", { state: "attached" })
      // The next theme run loads the page again: start without a stored choice
      await page.evaluate(() => localStorage.removeItem("css-preview-cookies"))
      break
    case "step-wizard": {
      // transition="slide" shifts the incoming step sideways: at phone width
      // the page must not widen on load or after Next while it moves in.
      const viewport = page.viewportSize()
      const reduce = await page.evaluate(() => matchMedia("(prefers-reduced-motion: reduce)").matches)
      await page.setViewportSize({ width: 375, height: 720 })
      await page.emulateMedia({ reducedMotion: "no-preference" })
      const widest = () =>
        page.evaluate(
          () =>
            new Promise((done) => {
              const start = performance.now()
              let extra = 0
              let moved = false
              let quiet = 0
              const tick = () => {
                extra = Math.max(extra, document.documentElement.scrollWidth - innerWidth)
                const moving = document
                  .querySelector("#example")
                  ?.getAnimations({ subtree: true })
                  .some((a) => a.playState === "running")
                moved ||= Boolean(moving)
                quiet = moving ? 0 : quiet + 1
                if ((moved && quiet > 2) || performance.now() - start > 3000) done({ extra, moved })
                else requestAnimationFrame(tick)
              }
              tick()
            }),
        )
      await page.reload({ waitUntil: "commit" })
      assert.deepEqual(await widest(), { extra: 0, moved: true }, "slide widens the page on load")
      await page.locator("input[aria-label=Email]").fill("ann@example.com")
      const moving = widest()
      await click("[data-slot=step-wizard-step]:nth-of-type(2) > summary")
      assert.deepEqual(await moving, { extra: 0, moved: true }, "slide widens the page after Next")
      await page.setViewportSize(viewport)
      await page.emulateMedia({ reducedMotion: reduce ? "reduce" : "no-preference" })
      await page.reload()
      await wait("[data-slot=step-wizard] button[disabled]:has-text('Next')")
      await page.locator("input[aria-label=Email]").fill("ann@example.com")
      await click("[data-slot=step-wizard-step]:nth-of-type(2) > summary")
      await wait("[data-slot=step-wizard-step]:nth-of-type(2)[open]")
      await click("[data-slot=step-wizard-step]:nth-of-type(3) > summary")
      await click("[data-slot=step-wizard-finish]")
      await wait("[role=status]:has-text('Sent for ann@example.com')")
      break
    }
    case "dropzone":
      await page.locator("input[type=file][aria-label=Attachments]").setInputFiles({ name: "photo.txt", mimeType: "text/plain", buffer: Buffer.from("goose") })
      await wait("[role=status]:has-text('2 file(s): release-notes.txt, photo.txt')")
      await click("button[aria-label='Remove release-notes.txt']")
      await wait("[role=status]:has-text('1 file(s): photo.txt')")
      break
    case "sidebar":
      if (await page.locator("input[aria-label='Open sidebar']").isVisible()) {
        // Narrow container: the sidebar is an off-canvas panel
        await click("input[aria-label='Open sidebar']")
        await click("[data-slot=gooseui-sidebar-menu-button]:has-text('Inbox')")
        await wait("[role=status]:has-text('Inbox')")
        // The panel covers the middle of the backdrop: click its far edge
        const backdrop = page.locator("[data-slot=gooseui-sidebar-backdrop]")
        const box = await backdrop.boundingBox()
        await backdrop.click({ position: { x: box.width - 8, y: 8 } })
        await page.waitForSelector("[data-slot=gooseui-sidebar]", { state: "hidden" })
      } else {
        await click("[data-slot=gooseui-sidebar-menu-button]:has-text('Inbox')")
        await wait("[role=status]:has-text('Inbox')")
        await click("input[aria-label='Collapse sidebar']")
        await page.waitForFunction(() => document.querySelector("[data-slot=gooseui-sidebar]").getBoundingClientRect().width < 60)
        await click("input[aria-label='Collapse sidebar']")
      }
      break
    case "phone-input":
      await page.locator("#css-phone").fill("30 123456")
      await wait("[role=status]:has-text('+4930123456')")
      await click("[data-slot=phone-input] button[aria-haspopup=listbox]")
      await page.locator("input[role=combobox]").fill("united states")
      await page.keyboard.press("Enter")
      await wait("[data-slot=phone-input] button[aria-label*='+1']")
      break
    case "prompt-input":
      await page.locator("[data-slot=prompt-input] input[type=file]").setInputFiles({ name: "brief.txt", mimeType: "text/plain", buffer: Buffer.from("goose") })
      await wait("[data-slot=prompt-attachment]:has-text('brief.txt')")
      await page.locator("[data-slot=prompt-input-textarea]").fill("Hello goose")
      await page.keyboard.press("Enter")
      await wait("[role=status]:has-text('Sent: Hello goose (1 files)')")
      break
    case "video-hover-preview":
      await wait("[data-slot=video-hover-preview][data-mode=idle]")
      await click("button[aria-label='Play video: Studio tour']")
      await wait("[role=status]:has-text('Mode playing')")
      await wait("[data-slot=video-hover-preview][data-mode=playing] [role=slider][aria-label=Seek]")
      break
    case "carousel":
      await wait("[data-slot=carousel-next]:enabled")
      await click("[data-slot=carousel-next]")
      await wait("[data-carousel-current]:has-text('2')")
      await click("[data-slot=carousel-dots] [data-carousel-dot='3']")
      await wait("[data-carousel-current]:has-text('4')")
      break
    case "github-star-dialog":
      await click("button:has-text('Support the project')")
      await wait("dialog[open] h2:has-text('Be the 1,249th')")
      await wait("dialog[open] [role=progressbar][aria-valuenow='1248']")
      await click("dialog[open] button:has-text('Maybe later')")
      await wait("[role=status]:has-text('Dialog closed')")
      break
    case "booking-calendar":
      await click("[data-slot=booking-calendar] label[for$='2026-03-12']")
      await wait("[role=status]:has-text('Day 2026-03-12')")
      await click("[role=radiogroup]:visible label:has-text('14:00')")
      await click("[data-slot=booking-calendar] button[type=submit]")
      await wait("[role=status]:has-text('Booked 2026-03-12 14:00')")
      await click("label:has-text('Next month') >> visible=true")
      await wait("h3:visible:has-text('April 2026')")
      break
    case "gantt-chart":
      await wait("[data-slot=gantt-chart] summary:has-text('Build')")
      assert.equal(await page.locator("[data-slot=gantt-chart] details[open]").count(), 1)
      await click("summary:has-text('Release')")
      await wait("[data-slot=gantt-chart] details[open] summary:has-text('Release')")
      await wait("[data-slot=gantt-chart] :text('Production')")
      await page.locator("summary:has-text('Build')").press("Enter")
      await page.waitForFunction(() => document.querySelectorAll("[data-slot=gantt-chart] details[open]").length === 1)
      break
    case "story-player":
      await wait("[data-slot=story-player] button[aria-label='Play story']")
      await click("[data-slot=story-player] button[aria-label='Next slide']")
      await wait("[role=status]:has-text('Slide 2')")
      await click("[data-slot=story-player] button[aria-label='Play story']")
      await wait("[data-slot=story-player] button[aria-label='Pause story']")
      // The 1.5 s fill of slide 2 ends and advances through animationend
      await page.waitForSelector("[role=status]:has-text('Slide 3')", { timeout: 6000 })
      await click("[data-slot=story-player] button[aria-label='Pause story']")
      await click("[data-slot=story-player] button[aria-label='Previous slide']")
      await wait("[role=status]:has-text('Slide 2')")
      break
    case "theme-customizer":
      await click("button[aria-label='Choose color']")
      await wait("[data-slot=theme-customizer] [id] button[data-color='blue']")
      await click("[data-slot=theme-customizer] [id] button[data-color='blue']")
      await wait("[role=status]:has-text('Color blue')")
      // Every variant marks the same color from <html data-theme-color>
      await wait("[data-slot=theme-customizer] button[data-color='blue'][aria-pressed=true]")
      await page.keyboard.press("Escape")
      await page.waitForSelector("[data-slot=theme-customizer] [id] button[data-color]", { state: "detached" })
      await click("button[aria-label='Open color picker']")
      await click("button[aria-label='Back']")
      await click("button[aria-label='Theme settings']")
      await wait("[data-slot=theme-customizer] [id] button[data-color='pink']")
      await click("[data-slot=theme-customizer] [id] button[data-color='pink']")
      await wait("[role=status]:has-text('Color pink')")
      // The next theme run starts from the default color again
      await page.evaluate(() => {
        localStorage.removeItem("theme-color")
        document.documentElement.removeAttribute("data-theme-color")
      })
      break
    case "data-table":
      await click("[data-sort-column=amount]")
      await wait("[role=status]:has-text('Sorted amount asc')")
      await wait("tbody tr:first-child:has-text('INV-005')")
      await click("[data-page-step='1']")
      await wait("[role=status]:has-text('Page 2')")
      await page.locator("input[data-table-search]").fill("maps")
      await wait("tbody tr:visible:has-text('Arkelmo Maps')")
      assert.equal(await page.locator("tbody tr[data-slot=data-table-row]:visible").count(), 1)
      // The checkbox mark is drawn over the input: toggle it from the keyboard
      await page.locator("tbody tr:visible input[data-row-select]").focus()
      await page.keyboard.press("Space")
      await wait("[role=status]:has-text('Selected 1')")
      await wait("[data-selection-only]:visible:has-text('1 selected')")
      await page.locator("input[data-table-search]").fill("zzz")
      await wait("[data-slot=data-table-no-match]:visible")
      break
    case "search-panel":
      await click("input[aria-label='Search components']")
      await wait("[data-search-panel-item] button:has-text('date picker')")
      await page.locator("input[aria-label='Search components']").fill("bu")
      await wait("[data-search-panel-item] mark:has-text('Bu')")
      await page.keyboard.press("ArrowDown")
      await page.keyboard.press("Enter")
      await wait("[role=status]:has-text('Picked Button')")
      await click("button:has-text('Search docs')")
      await wait("dialog[open] input[aria-label='Type a command or search']")
      await page.keyboard.type(">tog")
      await click("dialog[open] [data-search-panel-item] button:has-text('Toggle theme')")
      await wait("[role=status]:has-text('Ran toggle theme')")
      await page.waitForSelector("dialog[open]", { state: "detached" })
      break
    case "marker":
      await wait("[data-slot=marker-content]")
      break
  }
}

/**
 * Where the item lives and what its registry file ships. A published module is in
 * registry.json only (never also a draft), built into public/r and listed in the built
 * index, and installs from the public registry: no r-drafts URL anywhere in it.
 * A draft stays out of registry.json and public/r.
 */
function registryChecks(slug, name) {
  if (draftMode) {
    assert(drafts.has(name), `${name} is not in registry.drafts.json`)
    assert(!published.has(name), `${name} is also in registry.json`)
    assert(!existsSync("public/r/" + name + ".json"), `public/r/${name}.json exists for a draft`)
  } else {
    assert(published.has(name), `${name} is not in registry.json`)
    assert(!drafts.has(name), `${name} is still in registry.drafts.json`)
    assert.equal(publishedItems.filter((item) => item.name === name).length, 1, `${name} is listed twice in registry.json`)
    assert(builtIndex.has(name), `${name} is missing from public/r/registry.json`)
    const source = publishedItems.find((item) => item.name === name)
    assert(!JSON.stringify(source).includes("r-drafts"), `${name}: r-drafts in registry.json`)
    for (const dep of source.registryDependencies ?? []) {
      const ref = /^@gooseui\/(.+)$/.exec(dep)
      if (ref) assert(published.has(ref[1]), `${name}: ${dep} is not published`)
    }
    for (const ext of [".pen.json", ".preview.js", ".preview.html"])
      assert(existsSync(`public/r/${name}${ext}`), `public/r/${name}${ext} is missing`)
  }
  const item = read(`public/${DIR}/${name}.json`)
  if (!draftMode)
    assert(!JSON.stringify(item).includes("r-drafts"), `public/r/${name}.json mentions r-drafts`)
  const { files } = item
  assert(files.some((f) => f.target?.endsWith("/" + slug + ".module.css")))
  for (const file of files) {
    assert(typeof file.content === "string" && file.content.length > 0, file.path)
    assert(
      !/tailwind|@apply|@\/lib\/utils|@\/registry\/gooseui\/ui\//i.test(
        file.content,
      ),
      file.path,
    )
    if (file.path.endsWith(".css"))
      assert(!/\dpx\b/.test(file.content), file.path)
  }
}

async function check(slug, index) {
  const name = slug + "-css"
  registryChecks(slug, name)
  if (staticMode) return checkStatic(slug, name)
  const context = await browser.newContext({
    viewport: { width: 1100, height: 840 },
    permissions: ["clipboard-read", "clipboard-write"],
  })
  await context.addInitScript(() =>
    localStorage.setItem(
      "gooseui-code-choice",
      JSON.stringify({ framework: "react", styles: "css" }),
    ),
  )
  const page = await context.newPage()
  const errors = []
  page.on("pageerror", (error) => errors.push(error.message))
  page.setDefaultTimeout(7500)
  try {
    await page.goto(
      new URL((index % 2 ? "/ru" : "") + "/docs/components/" + slug, base).href,
      { waitUntil: "domcontentloaded", timeout: 45000 },
    )
    const block = page.locator(`[data-css-module="${slug}"]`)
    await block.waitFor()
    for (const style of ["tailwind", "css"]) {
      await page
        .locator('[data-code-tab="' + style + '"]')
        .locator("xpath=ancestor::label[1]")
        .click()
      await block.waitFor({ state: style === "css" ? "visible" : "hidden" })
    }
    const text = await block.innerText()
    if (draftMode) {
      assert.equal(await block.getAttribute("data-module-draft"), slug)
      assert(text.includes("/r-drafts/" + name + ".json"), "draft install by r-drafts URL")
    } else {
      // Public: no draft marker, the registry namespace, the preview from /r
      assert.equal(await block.getAttribute("data-module-draft"), null)
      assert(!/Draft|Черновик|r-drafts/.test(text), "published module shows a draft marker or URL")
      assert(text.includes("@gooseui/" + name), "install command @gooseui/" + name)
    }
    const frame = await block.locator("iframe").getAttribute("src")
    assert(frame.startsWith(`/${DIR}/${name}.preview.html`), "preview " + frame)
    // Usage lists the real source of every registry file
    const targets = read(`public/${DIR}/${name}.json`).files.map((f) => f.target ?? f.path)
    for (const target of targets)
      assert(await page.locator("summary", { hasText: target }).count(), "usage lacks " + target)
    const payload = await block.locator("form").evaluate((form) => {
      form.addEventListener("submit", (e) => e.preventDefault(), { once: true })
      form.requestSubmit()
      return JSON.parse(new FormData(form).get("data"))
    })
    assert.equal(payload.title, `GooseUI ${slug} · React + CSS Modules`)
    assert.equal(payload.description, `https://gooseui.pro/docs/components/${slug}`)
    assert(!/tailwind|@apply/i.test(payload.css + payload.html + payload.js))
    for (const local of [false, true]) {
      await page.setViewportSize({ width: local ? 860 : 375, height: 720 })
      await page.emulateMedia({
        reducedMotion: local ? "no-preference" : "reduce",
        colorScheme: local ? "light" : "dark",
      })
      if (local) {
        await page.goto(
          new URL(`/${DIR}/${name}.preview.html`, base).href,
        )
      } else {
        const url = new URL("/test-css-pen/" + name, base).href
        await page.route(url, (r) =>
          r.fulfill({
            contentType: "text/html",
            body: `<!doctype html><html class="dark"><meta charset="utf-8"><style>${payload.css}</style>${payload.html}<script type="module">${payload.js}</script></html>`,
          }),
        )
        await page.goto(url, { timeout: 30000 })
      }
      await exercise(page, slug)
    }
    assert.deepEqual(errors, [])
    console.log("OK", slug)
  } finally {
    await context.close()
  }
}

/** Same registry and preview checks, without the docs page (no Next server). */
async function checkStatic(slug, name) {
  // registryChecks already ran in check()
  const payload = read(`public/${DIR}/${name}.pen.json`)
  assert(!/tailwind|@apply|--tw-/i.test(payload.plainCss + payload.html + payload.js))
  assert.equal(payload.docs, `/docs/components/${slug}`)
  assert(!JSON.stringify(payload).includes("r-drafts"), "pen mentions r-drafts")
  const context = await browser.newContext()
  const page = await context.newPage()
  const errors = []
  page.on("pageerror", (error) => errors.push(error.message))
  page.on("console", (m) => m.type() === "error" && errors.push(m.text()))
  page.setDefaultTimeout(7500)
  try {
    for (const local of [false, true]) {
      await page.setViewportSize({ width: local ? 860 : 375, height: 720 })
      await page.emulateMedia({
        reducedMotion: local ? "no-preference" : "reduce",
        colorScheme: local ? "light" : "dark",
      })
      await page.goto(
        new URL(`/${DIR}/${name}.preview.html` + (local ? "" : "?dark"), base).href,
      )
      await exercise(page, slug)
      if (axe) {
        await page.reload()
        await page.waitForSelector("#example [data-slot]", { state: "attached" })
        await readablePhase(page)
        await page.addScriptTag({ path: axe })
        const contrast = await page.evaluate(async () =>
          (await window.axe.run("#example", { runOnly: ["color-contrast"] })).violations.flatMap((v) =>
            v.nodes.map((n) => `${n.target.join(" ")} ${n.any[0]?.data?.contrastRatio ?? ""}`),
          ),
        )
        assert.deepEqual(contrast, [], `contrast (${local ? "light" : "dark"})`)
      }
      if (process.env.SHOTS)
        await page.screenshot({
          path: `${process.env.SHOTS}/${slug}-${local ? "light" : "dark"}.png`,
          fullPage: true,
        })
      await focusRings(page)
    }
    assert.deepEqual(errors, [])
    console.log("OK", slug)
  } finally {
    await context.close()
  }
}

try {
  const list = staticMode ? args : args.slice(1)
  // By default every example of the chosen kind: all published modules (134 at the
  // 135-component release, Switch keeps its own test in check-html-exports), or all drafts.
  const pool = draftMode ? drafts : published
  const slugs = list.length
    ? list
    : Object.keys(examples).filter((slug) => pool.has(slug + "-css"))
  assert(slugs.length > 0, `No ${draftMode ? "draft" : "published"} CSS Modules to check`)
  const missing = list.filter((slug) => !(slug in examples))
  assert.deepEqual(missing, [], "No CSS Modules example for these slugs")
  if (!list.length && !draftMode) {
    // Every published -css item except Switch has an example, so none is skipped silently
    const untested = [...published].filter(
      (name) => name.endsWith("-css") && name !== "switch-css" && !slugs.includes(name.slice(0, -4)),
    )
    assert.deepEqual(untested, [], "Published CSS Modules without an example")
  }
  const part = shard(slugs)
  console.log(`Checking ${part.length} of ${slugs.length} ${draftMode ? "draft" : "published"} CSS Modules`)
  const queue = part.values()
  await inParallel(async () => {
    for (const slug of queue) {
      try {
        await check(slug, slugs.indexOf(slug))
      } catch (error) {
        failures.push(slug)
        console.error("FAIL", slug, error.message.slice(0, 1200))
      }
    }
  })
} finally {
  await browser.close()
  server?.close()
}
if (failures.length) throw Error("Failed components: " + failures.join(", "))
