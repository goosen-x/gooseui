import assert from "node:assert/strict"
import test from "node:test"
import { withFixture } from "./browser-fixture.mjs"

test("attachment upload progress, states and independent actions", async () => {
  await withFixture(
    `import {Attachment, AttachmentTitle, AttachmentAction} from "@/registry/gooseui/ui/attachment";
function Fixture(){const [status,setStatus]=React.useState("uploading");return <><Attachment status={status} progress={145} progressLabel="Upload design" error="Network unavailable"><AttachmentTitle>design.pdf</AttachmentTitle><AttachmentAction aria-label="Cancel design" onClick={()=>setStatus("error")}>Cancel</AttachmentAction></Attachment><button onClick={()=>setStatus("done")}>Finish</button></>}`,
    async (page) => {
      assert.equal(
        await page
          .getByRole("progressbar", { name: "Upload design" })
          .getAttribute("value"),
        "100",
      )
      assert.equal(
        await page
          .locator('[data-slot="attachment"]')
          .getAttribute("aria-busy"),
        "true",
      )
      await page.getByRole("button", { name: "Cancel design" }).click()
      assert.equal(
        await page.getByText("Network unavailable").isVisible(),
        true,
      )
      assert.equal(
        await page
          .locator('[data-slot="attachment"]')
          .getAttribute("data-status"),
        "error",
      )
      await page.getByRole("button", { name: "Finish" }).click()
      assert.equal(
        await page
          .locator('[data-slot="attachment"]')
          .getAttribute("data-status"),
        "done",
      )
      assert.equal(await page.getByRole("progressbar").count(), 0)
    },
  )
})

test("bubble reactions toggle and caller can control pressed state", async () => {
  await withFixture(
    `import {Bubble,BubbleContent,BubbleReaction} from "@/registry/gooseui/ui/bubble";
function Fixture(){const [pressed,setPressed]=React.useState(false);return <Bubble align="end"><BubbleContent>Shipped</BubbleContent><BubbleReaction aria-label="Like" defaultPressed>Like</BubbleReaction><BubbleReaction aria-label="Helpful" pressed={pressed} onPressedChange={setPressed}>Helpful</BubbleReaction><button onClick={()=>setPressed(false)}>Reset</button></Bubble>}`,
    async (page) => {
      const like = page.getByRole("button", { name: "Like", exact: true })
      assert.equal(await like.getAttribute("aria-pressed"), "true")
      await like.press("Space")
      assert.equal(await like.getAttribute("aria-pressed"), "false")
      await page.getByRole("button", { name: "Helpful", exact: true }).click()
      assert.equal(
        await page
          .getByRole("button", { name: "Helpful", exact: true })
          .getAttribute("aria-pressed"),
        "true",
      )
      await page.getByRole("button", { name: "Reset" }).click()
      assert.equal(
        await page
          .getByRole("button", { name: "Helpful", exact: true })
          .getAttribute("aria-pressed"),
        "false",
      )
      assert.equal(
        await page.locator('[data-slot="bubble"]').getAttribute("data-align"),
        "end",
      )
    },
  )
})

test("message preserves author content action order and end alignment", async () => {
  await withFixture(
    `import {Message,MessageAvatar,MessageHeader,MessageAuthor,MessageContent,MessageFooter,MessageActions,MessageAction} from "@/registry/gooseui/ui/message";
function Fixture(){const [copied,setCopied]=React.useState(false);return <Message side="end"><MessageAvatar aria-label="Alex">A</MessageAvatar><div><MessageHeader><MessageAuthor>Alex</MessageAuthor></MessageHeader><MessageContent>Ready to review</MessageContent><MessageFooter><MessageActions><MessageAction aria-label="Copy message" onClick={()=>setCopied(true)}>Copy</MessageAction></MessageActions>{copied&&<span>Copied</span>}</MessageFooter></div></Message>}`,
    async (page) => {
      const message = page.locator('[data-slot="message"]')
      assert.equal(await message.getAttribute("data-side"), "end")
      assert.match(
        await message.innerText(),
        /A\s+Alex\s+Ready to review\s+Copy/,
      )
      assert.equal(
        await message.evaluate((el) => getComputedStyle(el).flexDirection),
        "row-reverse",
      )
      await page.getByRole("button", { name: "Copy message" }).click()
      assert.equal(
        await page.getByText("Copied", { exact: true }).isVisible(),
        true,
      )
    },
  )
})

test("marker announcements require caller opt-in", async () => {
  await withFixture(
    `import {Marker,MarkerContent} from "@/registry/gooseui/ui/marker";
function Fixture(){return <><Marker><MarkerContent>Earlier today</MarkerContent></Marker><Marker variant="border" role="status"><MarkerContent>Connection restored</MarkerContent></Marker><Marker variant="separator">Unread messages</Marker></>}`,
    async (page) => {
      assert.equal(await page.getByRole("status").count(), 1)
      assert.equal(
        await page.locator('[data-slot="marker"]').first().getAttribute("role"),
        null,
      )
      assert.equal(
        await page.getByRole("status").innerText(),
        "Connection restored",
      )
    },
  )
})

test("trace native disclosure keyboard opening and closing preserves safe error text", async () => {
  await withFixture(
    `import {Trace,TraceItem,TraceTrigger,TraceTitle,TraceDescription,TraceContent} from "@/registry/gooseui/ui/trace";
function Fixture(){return <Trace><TraceItem status="error"><TraceTrigger><TraceTitle>Fetch source</TraceTitle><TraceDescription>Request failed</TraceDescription></TraceTrigger><TraceContent><p>{"<script>not executable</script>"}</p><a href="#retry">Retry request</a></TraceContent></TraceItem></Trace>}`,
    async (page) => {
      const trigger = page.locator("summary")
      assert.equal(await page.locator("details").getAttribute("open"), null)
      await trigger.focus()
      await trigger.press("Enter")
      assert.equal(
        await page.locator("details").evaluate((el) => el.open),
        true,
      )
      assert.equal(
        await page
          .getByText("<script>not executable</script>", { exact: true })
          .isVisible(),
        true,
      )
      await page.getByRole("link", { name: "Retry request" }).focus()
      assert.equal(
        await page
          .getByRole("link", { name: "Retry request" })
          .evaluate((el) => el === document.activeElement),
        true,
      )
      await trigger.press("Space")
      assert.equal(
        await page.locator("details").evaluate((el) => el.open),
        false,
      )
      assert.equal(
        await page
          .getByText("<script>not executable</script>", { exact: true })
          .isVisible(),
        false,
      )
    },
  )
})

test("trace animates native disclosure in both directions and respects reduced motion", async () => {
  await withFixture(
    `import {Trace,TraceItem,TraceTrigger,TraceTitle,TraceContent} from "@/registry/gooseui/ui/trace";
function Fixture(){return <Trace><TraceItem status="running"><TraceTrigger><TraceTitle>Fetch source</TraceTitle></TraceTrigger><TraceContent><p>Fetching the source.</p></TraceContent></TraceItem></Trace>}`,
    async (page) => {
      await page.emulateMedia({ reducedMotion: "no-preference" })
      const step = page.locator("details")
      const chevron = step.locator('[data-slot="trace-chevron"]')
      const rotation = () => chevron.evaluate(el => getComputedStyle(el).transform)
      assert.equal(await rotation(), "none")
      const heightSamples = () =>
        step.evaluate(el => new Promise(resolve => {
          const heights = [el.getBoundingClientRect().height]
          const started = performance.now()
          el.querySelector("summary").click()
          const sample = () => {
            heights.push(el.getBoundingClientRect().height)
            if (performance.now() - started < 450) requestAnimationFrame(sample)
            else resolve(heights)
          }
          requestAnimationFrame(sample)
        }))

      for (const action of ["opening", "closing"]) {
        const heights = await heightSamples()
        const min = Math.min(heights[0], heights.at(-1))
        const max = Math.max(heights[0], heights.at(-1))
        assert.ok(new Set(heights.filter(height => height > min + 1 && height < max - 1)).size > 2, `${action} passes through intermediate row heights`)
        assert.equal(await step.evaluate(el => el.open), action === "opening")
        assert.equal(await rotation(), action === "opening" ? "matrix(0, 1, -1, 0, 0, 0)" : "none")
      }

      const spinner = step.locator('[data-slot="trace-indicator"] [data-slot="spinner"]')
      assert.equal(await spinner.isVisible(), true)
      assert.notEqual(await spinner.locator("svg").evaluate(el => getComputedStyle(el).animationName), "none")
      await page.emulateMedia({ reducedMotion: "reduce" })
      assert.equal(await spinner.locator("svg").evaluate(el => getComputedStyle(el).animationName), "none")
      assert.equal(await chevron.evaluate(el => getComputedStyle(el).transitionDuration), "0s")
      assert.equal(await step.evaluate(el => getComputedStyle(el, "::details-content").transitionDuration), "0s")
    },
  )
})

test("trace skips closing content when tabbing immediately after collapse", async () => {
  const fixture = `import {Trace,TraceItem,TraceTrigger,TraceTitle,TraceContent} from "@/registry/gooseui/ui/trace";
function Fixture(){return <Trace><TraceItem open><TraceTrigger><TraceTitle>First step</TraceTitle></TraceTrigger><TraceContent><a href="#retry">Retry</a></TraceContent></TraceItem><TraceItem><TraceTrigger><TraceTitle>Second step</TraceTitle></TraceTrigger></TraceItem></Trace>}`
  for (const fallback of [false, true]) {
    await withFixture(fixture, async (page) => {
      if (fallback) {
        // Simulate a browser that uses native disclosure without animating height.
        await page.evaluate(() => {
          const traceStyles = [...document.querySelectorAll("style")].find(style =>
            style.textContent.includes('[data-slot="trace-item"]::details-content') &&
            style.textContent.includes("(interactivity: inert)"),
          )
          if (!traceStyles) throw new Error("Missing Trace focus fallback")
          traceStyles.textContent = traceStyles.textContent.replaceAll(
            "(interactivity: inert)",
            "(display: unsupported-value)",
          )
        })
      }
      await page.emulateMedia({ reducedMotion: "no-preference" })
      const first = page.locator("summary").filter({ hasText: "First step" })
      const next = page.locator("summary").filter({ hasText: "Second step" })
      await first.focus()
      await page.keyboard.press("Space")
      assert.equal(await first.locator("..").getAttribute("open"), null)
      await page.keyboard.press("Tab")
      assert.equal(await next.evaluate(el => el === document.activeElement), true, `fallback=${fallback}`)
    })
  }
})

test("trace wraps long titles and plain log lines within a narrow row", async () => {
  await withFixture(
    `import {Trace,TraceItem,TraceTrigger,TraceTitle,TraceContent} from "@/registry/gooseui/ui/trace";
function Fixture(){return <Trace><TraceItem open><TraceTrigger><TraceTitle>{"long_file_name_".repeat(20)}</TraceTitle></TraceTrigger><TraceContent><pre>{'{"url":"https://example.com/' + "longsegment".repeat(30) + '"}'}</pre></TraceContent></TraceItem></Trace>}`,
    async (page) => {
      for (const selector of ['[data-slot="trace-title"]', "pre"]) {
        assert.ok(
          await page.locator(selector).evaluate(el => el.scrollWidth <= el.clientWidth),
          `${selector} fits without horizontal scrolling`,
        )
      }
    },
    { width: 320 },
  )
})

test("attachment clamps lower progress and processing remains indeterminate", async () => {
  await withFixture(
    `import {Attachment} from "@/registry/gooseui/ui/attachment";
function Fixture(){return <><Attachment status="uploading" progress={-4} progressLabel="Below zero"/><Attachment status="processing" progress={70} progressLabel="Processing"/><Attachment status="idle" progress={20} /></>}`,
    async (page) => {
      assert.equal(
        await page
          .getByRole("progressbar", { name: "Below zero" })
          .getAttribute("value"),
        "0",
      )
      assert.equal(
        await page
          .getByRole("progressbar", { name: "Processing" })
          .getAttribute("value"),
        null,
      )
      assert.equal(await page.getByRole("progressbar").count(), 2)
      assert.equal(
        await page
          .locator('[data-slot="attachment"]')
          .last()
          .getAttribute("aria-busy"),
        "false",
      )
    },
  )
})

test("reaction prevents canceled updates and disabled actions remain disabled", async () => {
  await withFixture(
    `import {BubbleReaction} from "@/registry/gooseui/ui/bubble";
function Fixture(){return <><BubbleReaction aria-label="Canceled" onClick={e=>e.preventDefault()}>Canceled</BubbleReaction><BubbleReaction aria-label="Unavailable" disabled>Unavailable</BubbleReaction></>}`,
    async (page) => {
      await page.getByRole("button", { name: "Canceled" }).click()
      assert.equal(
        await page
          .getByRole("button", { name: "Canceled" })
          .getAttribute("aria-pressed"),
        "false",
      )
      assert.equal(
        await page.getByRole("button", { name: "Unavailable" }).isDisabled(),
        true,
      )
    },
  )
})

test("bubbles respect RTL logical alignment at narrow widths", async () => {
  await withFixture(
    `import {Bubble,BubbleContent,BubbleGroup} from "@/registry/gooseui/ui/bubble";
function Fixture(){return <BubbleGroup dir="rtl"><Bubble><BubbleContent>Start</BubbleContent></Bubble><Bubble align="end"><BubbleContent>End</BubbleContent></Bubble></BubbleGroup>}`,
    async (page) => {
      const start = await page.getByText("Start", { exact: true }).boundingBox()
      const end = await page.getByText("End", { exact: true }).boundingBox()
      assert.ok(
        start.x > end.x,
        "RTL start should be positioned to the right of end",
      )
      assert.equal(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= window.innerWidth,
        ),
        true,
      )
    },
    { width: 375 },
  )
})
