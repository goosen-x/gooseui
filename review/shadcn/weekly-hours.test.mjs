import assert from "node:assert/strict"
import test from "node:test"
import { withFixture } from "./browser-fixture.mjs"

test("weekly hours uses a themed time dialog with keyboard navigation and no native time picker", async () => {
  await withFixture(
    `import {WeeklyHours} from "@/registry/gooseui/ui/weekly-hours";
function Fixture(){return <form><WeeklyHours name="hours"/></form>}`,
    async (page) => {
      const field = page.getByLabel("Monday opening time", { exact: true })
      assert.equal(await field.getAttribute("type"), "text", "the browser time picker is replaced")
      const trigger = page.getByRole("button", { name: "Monday opening time: Choose time", exact: true })
      await trigger.click()
      const dialog = page.getByRole("dialog", { name: "Monday opening time: Choose time", exact: true })
      await dialog.waitFor({ state: "visible" })
      const hours = dialog.getByRole("listbox", { name: "Hours", exact: true })
      const minutes = dialog.getByRole("listbox", { name: "Minutes", exact: true })
      await hours.getByRole("option", { name: "14", exact: true }).click()
      await minutes.getByRole("option", { name: "35", exact: true }).click()
      await dialog.getByRole("button", { name: "Done", exact: true }).click()
      await dialog.waitFor({ state: "hidden" })
      assert.equal(await field.inputValue(), "14:35")
      assert.equal(JSON.parse(await page.locator('input[name="hours"]').inputValue())[0].start, "14:35")
      await trigger.click()
      const selected = hours.getByRole("option", { name: "14", exact: true })
      await selected.focus()
      await selected.press("ArrowUp")
      assert.equal(await field.inputValue(), "13:35")
      await page.keyboard.press("Escape")
      await dialog.waitFor({ state: "hidden" })
      assert.equal(await trigger.evaluate(el => el === document.activeElement), true)
      assert.equal(await page.getByRole("button", { name: "Saturday opening time: Choose time", exact: true }).isDisabled(), true)
      await field.fill("99:99")
      assert.equal(await field.evaluate(el => el.checkValidity()), false)
    },
  )
})

test("weekly hours edits days independently and honors an externally controlled week", async () => {
  await withFixture(
    `import {WeeklyHours} from "@/registry/gooseui/ui/weekly-hours";
function Fixture(){const [hours,setHours]=React.useState([]);return <form><WeeklyHours name="hours" value={hours} onValueChange={setHours}/><button type="button" onClick={()=>setHours([{day:"monday",enabled:true,start:"12:00",end:"19:00"}])}>External update</button></form>}`,
    async (page) => {
      await page.getByLabel("Monday opening time", { exact: true }).fill("10:30")
      assert.equal(await page.getByLabel("Monday opening time", { exact: true }).inputValue(), "10:30")
      assert.equal(await page.getByLabel("Friday opening time", { exact: true }).inputValue(), "09:00")
      assert.equal(await page.getByRole("button", { name: /Copy to open days/ }).count(), 0)
      assert.equal(await page.getByLabel("Saturday opening time", { exact: true }).inputValue(), "09:00")
      assert.equal(await page.getByLabel("Saturday opening time", { exact: true }).isDisabled(), true)
      await page.getByRole("button", { name: "External update" }).click()
      assert.equal(await page.getByLabel("Monday opening time", { exact: true }).inputValue(), "12:00")
      const value = JSON.parse(await page.locator('input[name="hours"]').inputValue())
      assert.equal(value.length, 7)
      assert.equal(value[0].end, "19:00")
    },
  )
})

test("disabled and readonly schedules prevent edits without losing form semantics", async () => {
  await withFixture(
    `import {WeeklyHours} from "@/registry/gooseui/ui/weekly-hours";
function Fixture(){return <form><WeeklyHours name="disabled" disabled/><WeeklyHours name="readonly" readOnly/></form>}`,
    async (page) => {
      const schedules = page.locator('[data-slot="weekly-hours"]')
      assert.equal(await schedules.first().getByRole("switch").first().isDisabled(), true)
      assert.equal(await schedules.last().getByRole("switch").first().isDisabled(), true)
      assert.equal(await schedules.last().getByLabel("Monday opening time", { exact: true }).getAttribute("readonly"), "")
      const data = await page.locator("form").evaluate(form => [...new FormData(form).keys()])
      assert.deepEqual(data, ["readonly"])
    },
  )
})
