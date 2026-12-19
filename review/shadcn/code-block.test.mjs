import assert from "node:assert/strict"
import test from "node:test"
import { withFixture } from "./browser-fixture.mjs"

test("code remains text, safe line highlights and diff markers are separate from copied source", async () => {
  await withFixture(`import {CodeBlock} from "@/registry/gooseui/ui/code-block";
const source = '<script>window.executed = true</script>\\nconst safe = "<img src=x onerror=alert(1)>";\\n';
function Fixture(){return <CodeBlock code={source} title="example.ts" language="typescript" lineNumbers highlightedLines={[2]} diffLines={{1:"removed",2:"added"}} copyButtonProps={{onCopy:(value)=>{window.copied=value}}}/>}`,
    async page => {
      await page.evaluate(() => Object.defineProperty(navigator, "clipboard", {configurable:true,value:{writeText: async value => {window.clipboardValue=value}}}))
      assert.equal(await page.locator("code script, code img").count(), 0)
      assert.equal(await page.evaluate(() => window.executed), undefined)
      assert.match(await page.locator("code").textContent(), /<script>window.executed = true<\/script>/)
      assert.equal(await page.locator('[data-line="2"] [data-syntax-token="keyword"]').textContent(), "const")
      assert.ok(await page.locator('[data-line="2"] [data-syntax-token="string"]').count() > 0)
      assert.equal(await page.locator('[data-line="2"]').getAttribute("data-highlighted"), "true")
      assert.equal(await page.locator('[data-line="1"]').getAttribute("data-diff"), "removed")
      const button = page.getByRole("button", {name:"Copy code", exact:true})
      assert.equal(await button.evaluate(el => getComputedStyle(el).cursor), "pointer")
      await button.click()
      const expected = '<script>window.executed = true</script>\nconst safe = "<img src=x onerror=alert(1)>";\n'
      assert.equal(await page.evaluate(() => window.copied), expected)
      assert.equal(await page.evaluate(() => window.clipboardValue), expected)
    })
})

test("composable parts copy root source and wrap long text on narrow screens", async () => {
  await withFixture(`import {CodeBlock,CodeBlockHeader,CodeBlockTitle,CodeBlockActions,CodeBlockCopyButton,CodeBlockContent,CodeBlockFooter} from "@/registry/gooseui/ui/code-block";
function Fixture(){return <CodeBlock code={"long ".repeat(90)} wrap><CodeBlockHeader><CodeBlockTitle>Long text</CodeBlockTitle><CodeBlockActions><CodeBlockCopyButton disabled/></CodeBlockActions></CodeBlockHeader><CodeBlockContent aria-label="Source code"/><CodeBlockFooter>Plain text</CodeBlockFooter></CodeBlock>}`,
    async page => {
      assert.equal(await page.getByRole("button",{name:"Copy code"}).isDisabled(), true)
      assert.equal(await page.getByLabel("Source code").evaluate(el=>getComputedStyle(el).whiteSpace), "pre-wrap")
      assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth <= window.innerWidth), true)
    }, {width:375})
})

test("mouse scroll controls track overflow edges and resize without page overflow", async () => {
  await withFixture(`import {CodeBlock} from "@/registry/gooseui/ui/code-block";
function Fixture(){const [long,setLong]=React.useState(true);return <><CodeBlock code={long?"a very long code line ".repeat(40):"short"}/><button onClick={()=>setLong(false)}>Shorten source</button></>}`,
    async page => {
      const area=page.locator('pre')
      const right = page.getByRole("button", { name: "Scroll code right" })
      await right.waitFor()
      assert.equal(await right.locator("svg").count(), 1)
      assert.equal(await right.evaluate(el => getComputedStyle(el).cursor), "pointer")
      assert.ok((await right.boundingBox()).width >= 36)
      assert.equal(await page.getByRole("button",{name:"Scroll code left"}).count(),0)
      assert.equal(await area.evaluate(el=>getComputedStyle(el).scrollbarWidth),"thin")
      assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth <= window.innerWidth),true)
      await right.click()
      await page.getByRole("button",{name:"Scroll code left"}).waitFor()
      assert.ok(await area.evaluate(el=>el.scrollLeft>0))
      await page.setViewportSize({ width: 375, height: 800 })
      assert.equal(await page.getByRole("button", { name: /^Scroll code/ }).count(), 0)
      const before = await area.evaluate(el => el.scrollLeft)
      await area.focus()
      await page.keyboard.press("ArrowRight")
      await page.waitForFunction(x => document.querySelector("pre").scrollLeft > x, before)
      assert.equal(await page.getByRole("button", { name: /^Scroll code/ }).count(), 0)
      await page.setViewportSize({ width: 1200, height: 800 })
      await page.getByRole("button", { name: "Scroll code left" }).click()
      await page.waitForFunction(x => document.querySelector("pre").scrollLeft < x, before)
      await area.evaluate(el=>{el.scrollLeft=el.scrollWidth;el.dispatchEvent(new Event("scroll"))})
      await page.waitForFunction(()=>![...document.querySelectorAll('button')].some(el=>el.getAttribute('aria-label')==='Scroll code right'))
      await page.getByRole("button",{name:"Shorten source"}).click()
      await page.waitForFunction(()=>![...document.querySelectorAll('button')].some(el=>el.getAttribute('aria-label')?.startsWith('Scroll code')))
    },{width:1200})
})

test("code arrows animate until reduced motion is enabled", async () => {
  await withFixture(`import {CodeBlock} from "@/registry/gooseui/ui/code-block";
function Fixture(){return <CodeBlock code={"const example = 'long line'; ".repeat(20)} />}`,
    async page => {
      const pre = page.locator("pre")
      await page.emulateMedia({ reducedMotion: "no-preference" })
      await pre.evaluate(el => {
        window.positions = []
        el.addEventListener("scroll", () => window.positions.push(el.scrollLeft))
        el.addEventListener("scrollend", () => { window.finished = true }, { once: true })
      })
      await page.getByRole("button", { name: "Scroll code right" }).click()
      await page.waitForFunction(() => window.finished)
      assert(await pre.evaluate(el => window.positions.some(pos => pos > 0 && pos < el.scrollLeft)),
        "Expected an intermediate scroll position")
      await page.emulateMedia({ reducedMotion: "reduce" })
      await page.getByRole("button", { name: "Scroll code left" }).click()
      assert(await pre.evaluate(el => el.scrollLeft <= 1), "Reduced motion should return immediately")
    }, { width: 1200 })
})

test("string children remain escaped and clipboard errors reach caller without toasts", async () => {
  await withFixture(`import {CodeBlock} from "@/registry/gooseui/ui/code-block";
function Fixture(){const [error,setError]=React.useState("");return <><CodeBlock copyButtonProps={{onCopyError:error=>setError(error.message)}}>{"<svg onload='bad()'>"}</CodeBlock><output>{error}</output></>}`,
    async page => {
      await page.evaluate(()=>{
        Object.defineProperty(navigator,"clipboard",{configurable:true,value:{writeText:async()=>{throw new Error("Clipboard denied")}}})
        document.execCommand=()=>false
      })
      assert.equal(await page.locator("code svg").count(),0)
      await page.getByRole("button",{name:"Copy code"}).click()
      await page.waitForFunction(()=>document.querySelector('output').textContent.length>0)
      assert.equal(await page.getByRole("button",{name:"Copy code"}).isVisible(),true)
    })
})
