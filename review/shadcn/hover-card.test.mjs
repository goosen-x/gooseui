import assert from "node:assert/strict"
import test from "node:test"
import { withFixture } from "./browser-fixture.mjs"

const fixture = `
import { HoverCard, HoverCardTrigger, HoverCardContent } from "./registry/gooseui/ui/hover-card";
function Fixture(){return <><HoverCard openDelay={30} closeDelay={100}><HoverCardTrigger asChild><a href="#profile">Alex Morgan</a></HoverCardTrigger><HoverCardContent><p>Product designer</p><button>View profile</button></HoverCardContent></HoverCard><button>Outside card</button></>}
`

test("HoverCard lets the pointer cross from trigger to panel without stealing keyboard focus", async () => {
  await withFixture(fixture, async page => {
    await page.getByRole("button", { name: "Outside card" }).focus()
    await page.getByRole("link", { name: "Alex Morgan" }).hover()
    const panel = page.locator('[data-slot="hover-card-content"]')
    await panel.waitFor({ state: "visible" })
    assert.equal(await page.evaluate(() => document.activeElement?.textContent), "Outside card")
    await panel.hover()
    await page.waitForTimeout(180)
    assert.equal(await panel.isVisible(), true)
    await page.mouse.move(950, 700)
    await panel.waitFor({ state: "hidden" })
  })
})

test("HoverCard opens on focus and Escape dismisses it without reopening on restored focus", async () => {
  await withFixture(fixture, async page => {
    const trigger = page.getByRole("link", { name: "Alex Morgan" })
    await trigger.focus()
    await page.getByRole("button", { name: "View profile" }).waitFor({ state: "visible" })
    await page.getByRole("button", { name: "View profile" }).focus()
    await page.keyboard.press("Escape")
    const panel = page.locator('[data-slot="hover-card-content"]')
    await panel.waitFor({ state: "hidden" })
    assert.equal(await trigger.evaluate(node => document.activeElement === node), true)
    await page.waitForTimeout(180)
    assert.equal(await panel.isVisible(), false)
  })
})

test("disabled HoverCard stays closed and an open card respects outside dismissal", async () => {
  await withFixture(`
    import { HoverCard, HoverCardTrigger, HoverCardContent } from "./registry/gooseui/ui/hover-card";
    function Fixture(){return <><HoverCard disabled><HoverCardTrigger>Disabled preview</HoverCardTrigger><HoverCardContent>Unavailable profile</HoverCardContent></HoverCard><HoverCard openDelay={0}><HoverCardTrigger>Active preview</HoverCardTrigger><HoverCardContent>Active profile</HoverCardContent></HoverCard><button>Outside</button></>}
  `, async page => {
    await page.getByRole("button", { name: "Disabled preview" }).hover()
    await page.getByRole("button", { name: "Disabled preview" }).focus()
    assert.equal(await page.getByText("Unavailable profile", { exact: true }).isVisible(), false)
    await page.getByRole("button", { name: "Active preview" }).focus()
    await page.getByText("Active profile", { exact: true }).waitFor({ state: "visible" })
    await page.getByRole("button", { name: "Outside", exact: true }).click()
    await page.getByText("Active profile", { exact: true }).waitFor({ state: "hidden" })
  })
})

test("HoverCardTrigger public ref follows a replaced keyed asChild host", async () => {
  await withFixture(`
    import { HoverCard,HoverCardTrigger,HoverCardContent } from "./registry/gooseui/ui/hover-card";
    function Fixture(){const [key,setKey]=React.useState(1);const ref=React.useRef(null);return <><HoverCard><HoverCardTrigger asChild ref={ref}><a key={key} href={"#profile-"+key}>Person {key}</a></HoverCardTrigger><HoverCardContent>Profile</HoverCardContent></HoverCard><button onClick={()=>setKey(2)}>Replace host</button><button onClick={()=>ref.current?.focus()}>Focus public ref</button></>}
  `, async page => {
    await page.getByRole("button", { name: "Replace host" }).click()
    await page.getByRole("button", { name: "Focus public ref" }).click()
    assert.equal(await page.getByRole("link", { name: "Person 2" }).evaluate(node => document.activeElement === node), true)
  })
})
