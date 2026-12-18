import assert from "node:assert/strict"
import test from "node:test"
import { readFile } from "node:fs/promises"
import { withFixture } from "./browser-fixture.mjs"

test("existing empty keeps labelled content, decorative AnimatedIcon and keyboard actions", async () => {
  await withFixture(`import {Empty,EmptyHeader,EmptyTitle,EmptyDescription,EmptyMedia,EmptyIcon,EmptyContent} from "@/registry/gooseui/ui/empty";
function Fixture(){return <Empty role="region" aria-labelledby="empty-title" aria-describedby="empty-description"><EmptyHeader><EmptyMedia variant="icon"><EmptyIcon name="offline" animate="hover"/></EmptyMedia><EmptyTitle id="empty-title">No records</EmptyTitle><EmptyDescription id="empty-description">Create your first record</EmptyDescription></EmptyHeader><EmptyContent><button className="cursor-pointer" onClick={e=>e.currentTarget.textContent="Created"}>Create record</button></EmptyContent></Empty>}`,
    async page => {
      assert.equal(await page.getByRole("region",{name:"No records"}).isVisible(),true)
      const icon=page.locator('[data-animated-icon="wifi-off"]')
      assert.equal(await icon.getAttribute("aria-hidden"),"true")
      assert.equal(await icon.getAttribute("data-animate"),"hover")
      assert.equal(await icon.locator("path").first().evaluate(el=>getComputedStyle(el).animationName),"none")
      await page.getByRole("button",{name:"Create record"}).press("Enter")
      assert.equal(await page.getByRole("button",{name:"Created"}).isVisible(),true)
    })
  const source=await readFile("registry/gooseui/ui/empty.tsx","utf8")
  assert.match(source, /@\/registry\/gooseui\/ui\/animated-icon/)
})
