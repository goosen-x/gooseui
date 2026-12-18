import assert from "node:assert/strict"
import test from "node:test"
import { withFixture } from "./browser-fixture.mjs"

for (const direction of ["ltr", "rtl"]) {
  test(`props table supports mouse scrolling and resizing in ${direction}`, async () => {
    await withFixture(`
import { PropsTableScroll } from "@/components/docs/props-table-scroll"
function Fixture() {
 return <div dir="${direction}" id="container" style={{width:"18rem"}}>
  <PropsTableScroll label="Properties" previous="Previous columns" next="Next columns">
   <table style={{minWidth:"60rem"}}><tbody><tr><td>Property</td><td>Description</td></tr></tbody></table>
  </PropsTableScroll>
 </div>
}`, async page => {
      const region = page.getByRole("region", { name: "Properties" })
      const next = page.getByRole("button", { name: "Next columns" })
      const previous = page.getByRole("button", { name: "Previous columns" })
      await next.waitFor({ state: "visible" })
      assert.equal(await previous.count(), 0)
      assert.equal(await region.evaluate(node => getComputedStyle(node).scrollbarWidth), "thin")
      assert.equal(await next.evaluate(node => getComputedStyle(node.parentElement).pointerEvents), "none")
      await next.click()
      await page.waitForFunction(() => Math.abs(document.querySelector('[data-slot="props-table-scroll"]').scrollLeft) > 0)
      await previous.waitFor({ state: "visible" })
      const offset = await region.evaluate(node => node.scrollLeft)
      assert.equal(direction === "rtl" ? offset < 0 : offset > 0, true)
      await region.evaluate((node, direction) => { node.scrollLeft = (direction === "rtl" ? -1 : 1) * node.scrollWidth }, direction)
      await next.waitFor({ state: "detached" })
      await previous.click()
      await next.waitFor({ state: "visible" })
      assert.equal(await region.evaluate(node => {
        const event = new WheelEvent("wheel", { deltaY: 100, cancelable: true, bubbles: true })
        node.dispatchEvent(event)
        return event.defaultPrevented
      }), false, "Do not hijack vertical wheel")
      await page.locator("#container").evaluate(node => { node.style.width = "80rem" })
      await previous.waitFor({ state: "detached" })
      await next.waitFor({ state: "detached" })
      await page.locator("#container").evaluate(node => { node.style.width = "18rem" })
      await next.waitFor({ state: "visible" })
    })
  })
}
