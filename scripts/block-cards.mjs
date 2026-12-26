// Pictures for the cards on /docs/blocks: public/blocks/cards/<id>.webp and <id>-dark.webp.
// Run after a block changes, against a running site that shows drafts:
//   node --import tsx scripts/block-cards.mjs http://localhost:3000 [block id ...]
import { mkdirSync } from "node:fs"
import { createRequire } from "node:module"
import { BLOCK_ITEMS } from "../lib/config/blocks-registry.ts"

const require = createRequire(import.meta.url)
const { chromium } = require("playwright-core")
const sharp = createRequire(require.resolve("next/package.json"))("sharp")

const [base = "http://localhost:3000", ...only] = process.argv.slice(2)
const OUT = "public/blocks/cards"
const RATIO = 426 / 720

// `width` is the browser width, `open` clicks a control, `x` moves the crop, `scroll` is a list of wheel steps.
const SCENES = {
  "header-04": { open: "Components" },
  "header-05": { open: "Explore" },
  "header-14": { open: "Services", x: 30 },
  "header-17": { width: 1300, open: "Settings", x: 560 },
  "header-23": { x: 140, scroll: [1100, -200] },
  "header-20": { open: "Course catalog" },
  "header-21": { width: 1280, open: "Sections", x: 170 },
  "cta-02": { width: 640 },
  "cta-03": { width: 700 },
  "faq-02": { width: 720 },
  "logos-01": { width: 820 },
  "logos-02": { width: 820 },
  "numbers-01": { width: 780 },
}
const CROP = 740

// A short block sits in the middle of the picture.
function center(height) {
  const root = document.querySelector(".min-h-screen")
  const boxes = [...root.querySelectorAll("*")]
    .filter((el) => !el.childElementCount)
    .map((el) => el.getBoundingClientRect())
    .filter((box) => box.width > 1 && box.height > 1)
  const top = Math.min(...boxes.map((box) => box.top))
  const bottom = Math.max(...boxes.map((box) => box.bottom))
  const shift = (height - (bottom - top)) / 2 - top
  if (bottom < height && shift > 0) root.style.translate = `0 ${shift}px`
}

// A header or a footer alone is a thin strip, so the rest of the page is sketched in grey.
function sketch(footer) {
  const root = document.querySelector("header, footer")?.closest(".min-h-screen")
  if (!root || root.querySelector("[data-demo-page]")) return
  const bar = (w, h, extra = "") =>
    `<div style="width:${w};height:${h}px;border-radius:8px;background:var(--muted);${extra}"></div>`
  const page = document.createElement("div")
  const dark = matchMedia("(prefers-color-scheme: dark)").matches
  page.style.cssText = `padding:56px 40px;display:grid;gap:18px;opacity:${dark ? 0.5 : 1}`
  page.innerHTML =
    bar("52%", 40) + bar("68%", 16, "opacity:.7") + bar("60%", 16, "opacity:.7") +
    `<div style="display:grid;grid-template-columns:repeat(3,1fr);gap:20px;margin-top:18px">${bar("100%", 190).repeat(3)}</div>`
  if (footer) root.prepend(page)
  else root.append(page)
}

const blocks = BLOCK_ITEMS.filter(
  (b) => b.blockId && !b.isComingSoon && (!only.length || only.includes(b.blockId)),
)
mkdirSync(OUT, { recursive: true })
const browser = await chromium.launch({ channel: process.env.CHECK_BROWSER_CHANNEL ?? "chrome" })

async function shoot({ blockId: id, category }, theme) {
  const bar = category === "headers" || category === "footers"
  const scene = { width: bar ? 1100 : 900, ...SCENES[id] }
  const crop = bar ? CROP : scene.width
  const height = Math.round(crop * RATIO)
  const context = await browser.newContext({
    viewport: { width: scene.width, height: Math.max(height, 620) },
    deviceScaleFactor: 2,
    colorScheme: theme,
    reducedMotion: "reduce",
  })
  const page = await context.newPage()
  try {
    const response = await page.goto(`${base}/blocks/preview/${id}`, { waitUntil: "load" })
    if (response.status() !== 200) throw new Error(`HTTP ${response.status()}`)
    await page.evaluate(() => document.fonts.ready)
    if (bar) await page.evaluate(sketch, category === "footers")
    else await page.evaluate(center, height)
    if (scene.open)
      await page
        .locator(`header :is(button, summary, a):is([aria-label^="${scene.open}"], :text-is("${scene.open}"))`)
        .first()
        .click({ timeout: 4000 })
    for (const step of scene.scroll ?? []) {
      await page.mouse.move(300, 300)
      await page.mouse.wheel(0, step)
      await page.waitForTimeout(500)
    }
    await page.waitForTimeout(700)
    if (category === "footers") await page.evaluate(() => scrollTo(0, document.body.scrollHeight))
    const view = page.viewportSize()
    const png = await page.screenshot({
      clip: {
        x: scene.x ?? 0,
        y: category === "footers" ? view.height - height : 0,
        width: crop,
        height,
      },
    })
    await sharp(png)
      .resize(720, 426)
      .webp({ quality: 74 })
      .toFile(`${OUT}/${id}${theme === "dark" ? "-dark" : ""}.webp`)
  } catch (error) {
    process.exitCode = 1
    console.error(id, theme, String(error).split("\n")[0])
  } finally {
    await context.close()
  }
}

const jobs = blocks.flatMap((block) => [[block, "light"], [block, "dark"]])
await Promise.all(
  Array.from({ length: 6 }, async () => {
    for (let job = jobs.shift(); job; job = jobs.shift()) await shoot(...job)
  }),
)
await browser.close()
console.log(`${blocks.length} blocks, two themes each → ${OUT}`)
