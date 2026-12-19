// Run against the docs dev server. Exercise the actual Tailwind build and the
// controlled dialog case where an application clears its selection on close.
import assert from "node:assert/strict"
import { createRequire } from "node:module"
import { chromium } from "playwright-core"

const base = process.argv[2] || "http://localhost:3003"
const require = createRequire(import.meta.url)
const { build } = createRequire(require.resolve("tsx/package.json"))("esbuild")
const fixture = await build({
  stdin: {
    resolveDir: process.cwd(),
    loader: "tsx",
    contents: `
    import {useState} from "react"
    import {createRoot} from "react-dom/client"
    import {Dialog,DialogContent,DialogTitle,DialogDescription,DialogTrigger,DialogClose} from "@/registry/gooseui/ui/dialog"
    function Test(){
      const [item,select]=useState(null)
      return <Dialog open={item!==null} onOpenChange={open=>select(open?"Item":null)}>
        <DialogTrigger>Open</DialogTrigger>
        <DialogContent>{item && <>
          <DialogTitle>{item}</DialogTitle>
          <DialogDescription style={{minHeight:"12rem"}}>Details</DialogDescription>
          <DialogClose>Done</DialogClose>
        </>}</DialogContent>
      </Dialog>
    }
    createRoot(document.querySelector("main")).render(<Test/>)
  `,
  },
  bundle: true,
  write: false,
  jsx: "automatic",
  define: { "process.env.NODE_ENV": '"production"' },
})

async function checkAccordionFocus(summary) {
  const before = await summary.evaluate((el) => el.offsetHeight)
  await summary.press("Enter")
  const state = await summary.evaluate((el) => {
    const css = getComputedStyle(el)
    const inset = -parseFloat(css.outlineOffset)
    const width = parseFloat(css.outlineWidth)
    const answer = getComputedStyle(el.nextElementSibling)
    return {
      focused: el.matches(":focus-visible"),
      outline: css.outlineStyle !== "none" && width > 0 && inset > width,
      space: Math.min(parseFloat(css.paddingLeft), parseFloat(css.paddingRight)) - inset >= 8,
      aligned: css.paddingInlineStart === answer.paddingInlineStart,
      height: el.offsetHeight,
    }
  })
  assert.deepEqual(state, {
    focused: true, outline: true, space: true, aligned: true, height: before,
  })
}

async function checkRoundClose(button) {
  const shape = await button.evaluate((el) => {
    const css = getComputedStyle(el)
    const radii = [css.borderTopLeftRadius, css.borderTopRightRadius,
      css.borderBottomLeftRadius, css.borderBottomRightRadius]
    return {
      square: el.offsetWidth > 0 && el.offsetWidth === el.offsetHeight,
      round: radii.every((r) =>
        parseFloat(r) >= (r.endsWith("%") ? 50 : el.offsetWidth / 2),
      ),
      cursor: css.cursor,
    }
  })
  assert.deepEqual(shape, { square: true, round: true, cursor: "pointer" })
}

const browser = await chromium.launch({
  channel: process.env.CHECK_BROWSER_CHANNEL ?? "chrome",
})
try {
  for (const width of [1280, 375]) {
    const page = await browser.newPage({
      viewport: { width, height: 820 },
      reducedMotion: "no-preference",
    })
    page.setDefaultTimeout(7500)
    const errors = []
    page.on("pageerror", (error) => errors.push(error.message))
    for (const [name, parent, child] of [
      ["details-accordion", ".gooseui-details > summary:visible", null],
      ["option-picker", ".op-track", ".op-pill"],
      [
        "tabs",
        '[data-slot="tabs-list"][data-variant="default"]',
        '[data-slot="tabs-indicator"]',
      ],
      [
        "toggle-group",
        '[data-slot="toggle-group"][data-variant="default"]',
        "label",
      ],
      ["select", "select[data-slot=select][data-size=md]", "option"],
      ["dialog", "button:visible:has(+ dialog[data-goose-dialog]:not([data-goose-sheet]))", null],
      ["sheet", "button:visible:has(+ dialog[data-goose-sheet])", null],
    ]) {
      const url = new URL(
        (width === 375 ? "/ru" : "") + "/docs/components/" + name,
        base,
      )
      const response = await page.goto(url.href, {
        waitUntil: "domcontentloaded",
      })
      assert.equal(response.status(), 200, url.href)
      const control = page.locator(parent).first()
      await control.waitFor({ state: "attached" })
      await page.evaluate(async () => {
        await document.fonts.ready
        document.documentElement.classList.toggle("dark", innerWidth === 375)
      })
      assert.equal(
        await page.evaluate(() => document.documentElement.scrollWidth),
        width,
        name,
      )
      if (name === "details-accordion") {
        await checkAccordionFocus(control)
        await control.press("Space")
        continue
      }
      if (!child) {
        await control.click()
        const close = page.locator("dialog[open][data-goose-dialog] > button:has(.sr-only)")
        await close.waitFor()
        await checkRoundClose(close)
        await close.hover()
        await checkRoundClose(close)
        await page.mouse.move(0, 0)
        await page.keyboard.press("Tab")
        await close.focus()
        assert(await close.evaluate((el) => el.matches(":focus-visible")))
        await checkRoundClose(close)
        await close.press("Enter")
        await page.locator("dialog[open][data-goose-dialog]").waitFor({ state: "detached" })
        continue
      }
      if (["option-picker", "tabs", "select"].includes(name)) {
        const dimensions = await control.evaluate((el) => {
          const read = () => [
            el.getBoundingClientRect().height,
            parseFloat(getComputedStyle(el).borderTopLeftRadius),
          ]
          const normal = read()
          el.parentElement.style.setProperty("--control-height", "2.75rem")
          el.parentElement.style.setProperty("--radius", "0.875rem")
          return [normal, read()]
        })
        assert.deepEqual(dimensions, [[36, 10], [44, 14]], name)
      }
      const samples = await control.evaluate((el, child) => {
        const isSelect = el.matches("select")
        const nested = el.querySelector(child)
        return [10, 16, 2].map((radius) => {
          el.style.setProperty("--radius", radius / 16 + "rem")
          const outer = getComputedStyle(
            el,
            isSelect ? "::picker(select)" : null,
          )
          const inner = getComputedStyle(nested)
          const r = parseFloat(outer.borderTopLeftRadius)
          const inset =
            parseFloat(outer.borderTopWidth) + parseFloat(outer.paddingTop)
          const result = {
            r,
            inset,
            inner: parseFloat(inner.borderTopLeftRadius),
          }
          return result
        })
      }, child)
      assert.deepEqual(
        samples.map((s) => s.r),
        [10, 16, 2],
        name,
      )
      for (const s of samples) {
        assert(s.inset > 0, name)
        assert.equal(s.inner, Math.max(0, s.r - s.inset), name)
      }
      if (name === "select") {
        const mark = await control.evaluate(
          (el) => getComputedStyle(el.options[0], "::checkmark").maskImage,
        )
        assert.match(mark, /image\/svg/, name)
      }
    }
    await page.goto("about:blank")
    await page.setContent("<main></main>")
    await page.addScriptTag({ content: fixture.outputFiles[0].text })
    const dialog = page.locator("dialog")
    const open = page.getByText("Open", { exact: true })
    for (const method of ["escape", "button", "rapid", "reduced"]) {
      await page.emulateMedia({
        reducedMotion: method === "reduced" ? "reduce" : "no-preference",
      })
      await open.click()
      await dialog.waitFor()
      await dialog.evaluate(async (el) => {
        await Promise.allSettled(el.getAnimations().map((a) => a.finished))
      })
      const before = await dialog.evaluate((el) => el.offsetHeight)
      if (method === "escape") await page.keyboard.press("Escape")
      else await page.getByText("Done", { exact: true }).click()
      if (method === "rapid") {
        await open.click()
        await page.waitForTimeout(300)
        assert.equal(
          await dialog.evaluate((el) => el.open && el.offsetHeight),
          before,
        )
        await page.keyboard.press("Escape")
      }
      const frames = await dialog.evaluate(async (el) => {
        const frames = []
        for (
          let frame = 0;
          frame < 100 && getComputedStyle(el).display !== "none";
          frame++
        ) {
          if (Number(getComputedStyle(el).opacity) > 0.01)
            frames.push([el.offsetHeight, !!el.querySelector("h2")])
          await new Promise((resolve) => requestAnimationFrame(resolve))
        }
        return frames
      })
      for (const frame of frames)
        assert.deepEqual(frame, [before, true], method)
      await dialog.locator("h2").waitFor({ state: "detached" })
      assert(await open.evaluate((el) => document.activeElement === el), method)
    }
    assert.deepEqual(errors, [])
    await page.close()
    console.log("OK geometry, checkmark and dialog exit", width)
  }
} finally {
  await browser.close()
}
