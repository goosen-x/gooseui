import assert from "node:assert/strict"
import test from "node:test"
import { withFixture } from "./browser-fixture.mjs"

test("attachment animates entry and hidden exit, with a reduced motion fallback", async () => {
  await withFixture(
    `import {Attachment,AttachmentTitle,AttachmentAction} from "@/registry/gooseui/ui/attachment";
function Fixture(){const [removed,setRemoved]=React.useState(false);return <><Attachment hidden={removed}><AttachmentTitle>brief.txt</AttachmentTitle><AttachmentAction aria-label="Remove file" onClick={()=>setRemoved(true)}>Remove</AttachmentAction></Attachment><button onClick={()=>setRemoved(false)}>Restore</button></>}`,
    async (page) => {
      const card = page.locator('[data-slot="attachment"]')
      await page.emulateMedia({ reducedMotion: "no-preference" })
      assert.match(await card.evaluate(el => getComputedStyle(el).animationName), /attachment-enter/)
      assert.match(await card.evaluate(el => getComputedStyle(el).transitionProperty), /display/)
      await page.getByRole("button", { name: "Remove file" }).click()
      await card.waitFor({ state: "hidden" })
      await page.getByRole("button", { name: "Restore", exact: true }).click()
      await card.waitFor({ state: "visible" })
      await page.emulateMedia({ reducedMotion: "reduce" })
      assert.equal(await card.evaluate(el => getComputedStyle(el).animationName), "none")
      assert.equal(await card.evaluate(el => getComputedStyle(el).transitionDuration), "0s")
    },
  )
})

test("message entrance can be disabled and respects reduced motion", async () => {
  await withFixture(
    `import {Message,MessageContent} from "@/registry/gooseui/ui/message";
function Fixture(){return <><Message><MessageContent>New message</MessageContent></Message><Message animated={false}><MessageContent>Static message</MessageContent></Message></>}`,
    async (page) => {
      await page.emulateMedia({ reducedMotion: "no-preference" })
      const messages = page.locator('[data-slot="message"]')
      assert.match(await messages.first().evaluate(el => getComputedStyle(el).animationName), /message-enter/)
      assert.equal(await messages.last().evaluate(el => getComputedStyle(el).animationName), "none")
      await page.emulateMedia({ reducedMotion: "reduce" })
      assert.equal(await messages.first().evaluate(el => getComputedStyle(el).animationName), "none")
    },
  )
})
