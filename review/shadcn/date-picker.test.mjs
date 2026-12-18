import assert from "node:assert/strict"
import test from "node:test"
import { withFixture } from "./browser-fixture.mjs"

test("DatePicker selects an ISO date, serializes it and restores focus without timezone shifts", async () => {
  await withFixture(`
    import { DatePicker } from "./registry/gooseui/ui/date-picker";
    function Fixture() { return <form><DatePicker name="date" defaultMonth="2026-12" disabledDates={["2026-12-09"]}/></form> }
  `, async page => {
    const trigger = page.locator('[data-date-picker-trigger]')
    await trigger.click()
    const blocked = page.locator('[data-day="2026-12-09"]')
    assert.equal(await blocked.getAttribute("aria-disabled"), "true")
    await page.locator('[data-day="2026-12-10"]').click()
    await page.getByRole("dialog", { name: "Choose date" }).waitFor({ state: "hidden" })
    assert.equal(await page.locator('input[name="date"]').inputValue(), "2026-12-10")
    assert.match(await trigger.textContent(), /Dec 10, 2026/)
    await page.waitForFunction(() => document.activeElement?.hasAttribute("data-date-picker-trigger"))
    assert.deepEqual(await page.locator("form").evaluate(form => [...new FormData(form)]), [["date", "2026-12-10"]])
  }, { timezoneId: "America/Los_Angeles" })
})

test("DatePicker range waits for its second day, respects bounds and clears both form values", async () => {
  await withFixture(`
    import { DatePicker } from "./registry/gooseui/ui/date-picker";
    function Fixture() { return <form><DatePicker mode="range" name="stay" defaultMonth="2026-12" minDate="2026-12-11" maxDate="2026-12-20" clearable/></form> }
  `, async page => {
    await page.getByRole("button", { name: "Pick a date range", exact: true }).click()
    assert.equal(await page.locator('[data-day="2026-12-10"]').getAttribute("aria-disabled"), "true")
    await page.locator('[data-day="2026-12-11"]').click()
    assert.equal(await page.getByRole("dialog", { name: "Choose date" }).isVisible(), true)
    await page.locator('[data-day="2026-12-16"]').click()
    await page.getByRole("dialog", { name: "Choose date" }).waitFor({ state: "hidden" })
    assert.deepEqual(await page.locator("form").evaluate(form => [...new FormData(form)]), [["stay-from", "2026-12-11"], ["stay-to", "2026-12-16"]])
    await page.getByRole("button", { name: "Clear date range", exact: true }).click()
    assert.deepEqual(await page.locator("form").evaluate(form => [...new FormData(form)]), [["stay-from", ""], ["stay-to", ""]])
  })
})

test("DatePicker rejects impossible dates and ranges crossing an unavailable day", async () => {
  await withFixture(`
    import { DatePicker } from "./registry/gooseui/ui/date-picker";
    function Fixture() { return <><DatePicker defaultValue="2026-02-31" disabled/><DatePicker mode="range" name="range" defaultMonth="2026-12" disabledDates={["2026-12-12"]}/></> }
  `, async page => {
    assert.equal(await page.getByRole("button", { name: "Pick a date", exact: true }).isDisabled(), true)
    await page.getByRole("button", { name: "Pick a date range", exact: true }).click()
    const calendar = page.getByRole("dialog", { name: "Choose date" })
    await calendar.locator('[data-day="2026-12-11"]').click()
    await calendar.locator('[data-day="2026-12-13"]').click()
    assert.equal(await page.getByRole("dialog", { name: "Choose date" }).isVisible(), true)
    assert.equal(await page.getByRole("alert").textContent(), "This range includes an unavailable date.")
    assert.equal(await page.locator('input[name="range-to"]').inputValue(), "")
    await page.keyboard.press("Escape")
    await page.getByRole("dialog", { name: "Choose date" }).waitFor({ state: "hidden" })
  }, { timezoneId: "Pacific/Kiritimati" })
})

test("controlled DatePicker follows external updates and serializes into an associated external form", async () => {
  await withFixture(`
    import { DatePicker } from "./registry/gooseui/ui/date-picker";
    function Fixture() { const [value,setValue]=React.useState("2026-12-10");return <><form id="booking"/><DatePicker form="booking" name="day" value={value} onValueChange={setValue} defaultMonth="2026-12"/><button onClick={()=>setValue("2027-01-15")}>Change externally</button></> }
  `, async page => {
    await page.getByRole("button", { name: "Change externally" }).click()
    await page.locator('[data-date-picker-trigger]').click()
    const calendar = page.getByRole("dialog", { name: "Choose date" })
    assert.equal(await calendar.locator('[data-day="2027-01-15"]').getAttribute("data-selected"), "true")
    await calendar.locator('[data-day="2027-01-16"]').click()
    assert.deepEqual(await page.locator("form").evaluate(form => [...new FormData(form)]), [["day", "2027-01-16"]])
  })
})

test("DatePicker field and its anchored calendar stay still on hover", async () => {
  await withFixture(`
    import { DatePicker } from "./registry/gooseui/ui/date-picker";
    function Fixture() {return <DatePicker className="w-96" defaultMonth="2026-12"/>}
  `, async page => {
    const trigger = page.locator('[data-date-picker-trigger]')
    const before = await trigger.boundingBox()
    await trigger.hover()
    await page.waitForTimeout(220)
    const hovered = await trigger.boundingBox()
    for (const dimension of ["x", "y", "width", "height"])
      assert.ok(Math.abs(before[dimension] - hovered[dimension]) < 0.25, `Hover must not change ${dimension}`)
    await trigger.click()
    const panel = page.getByRole("dialog", { name: "Choose date" })
    await panel.waitFor({ state: "visible" })
    await page.mouse.move(900, 600)
    await page.waitForTimeout(220)
    const panelBefore = await panel.boundingBox()
    await trigger.hover()
    await page.waitForTimeout(220)
    const panelAfter = await panel.boundingBox()
    for (const dimension of ["x", "y", "width", "height"])
      assert.ok(Math.abs(panelBefore[dimension] - panelAfter[dimension]) < 0.25, `Hover must not move calendar ${dimension}`)
  })
})

test("DatePicker does not serialize initial or newly restricted ranges spanning disabled dates", async () => {
  await withFixture(`
    import { DatePicker } from "./registry/gooseui/ui/date-picker";
    function Fixture() { const [blocked,setBlocked]=React.useState([]);return <form><DatePicker mode="range" name="initial" defaultValue={{from:"2026-12-11",to:"2026-12-13"}} disabledDates={["2026-12-12"]}/><DatePicker mode="range" name="controlled" value={{from:"2026-12-11",to:"2026-12-13"}} disabledDates={blocked}/><button type="button" onClick={()=>setBlocked(["2026-12-12"])}>Block middle day</button></form> }
  `, async page => {
    assert.equal(await page.locator('input[name="initial-from"]').inputValue(), "")
    assert.equal(await page.locator('input[name="initial-to"]').inputValue(), "")
    assert.equal(await page.locator('input[name="controlled-to"]').inputValue(), "2026-12-13")
    await page.getByRole("button", { name: "Block middle day" }).click()
    assert.equal(await page.locator('input[name="controlled-from"]').inputValue(), "")
    assert.equal(await page.locator('input[name="controlled-to"]').inputValue(), "")
  })
})
