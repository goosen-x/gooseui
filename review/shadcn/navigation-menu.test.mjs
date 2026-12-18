import assert from "node:assert/strict"
import test from "node:test"
import { withFixture } from "./browser-fixture.mjs"

const imports = `import { NavigationMenu, NavigationMenuList, NavigationMenuItem, NavigationMenuTrigger, NavigationMenuContent, NavigationMenuLink } from "./registry/gooseui/ui/navigation-menu";`
const menu = `<NavigationMenu aria-label="Main navigation"><NavigationMenuList>
  <NavigationMenuItem value="products"><NavigationMenuTrigger>Products</NavigationMenuTrigger><NavigationMenuContent><NavigationMenuLink href="#overview">Overview</NavigationMenuLink><NavigationMenuLink href="#pricing">Pricing</NavigationMenuLink></NavigationMenuContent></NavigationMenuItem>
  <NavigationMenuItem value="disabled"><NavigationMenuTrigger disabled>Unavailable</NavigationMenuTrigger><NavigationMenuContent>Disabled content</NavigationMenuContent></NavigationMenuItem>
  <NavigationMenuItem value="resources"><NavigationMenuTrigger>Resources</NavigationMenuTrigger><NavigationMenuContent><NavigationMenuLink href="#docs">Documentation</NavigationMenuLink></NavigationMenuContent></NavigationMenuItem>
</NavigationMenuList></NavigationMenu><button>Outside navigation</button>`

test("NavigationMenu exposes only the open panel, switches items and dismisses outside", async () => {
  await withFixture(`${imports}function Fixture(){return <>${menu}</>}`, async page => {
    assert.equal(await page.getByRole("link", { name: "Overview" }).count(), 0)
    await page.getByRole("button", { name: "Products", exact: true }).click()
    assert.equal(await page.getByRole("link", { name: "Overview" }).isVisible(), true)
    await page.getByRole("button", { name: "Resources", exact: true }).click()
    assert.equal(await page.getByRole("link", { name: "Overview" }).count(), 0)
    assert.equal(await page.getByRole("link", { name: "Documentation" }).isVisible(), true)
    await page.getByRole("button", { name: "Outside navigation" }).click()
    assert.equal(await page.getByRole("link", { name: "Documentation" }).count(), 0)
  })
})

test("NavigationMenu arrows skip disabled triggers, enter panel and Escape restores trigger focus", async () => {
  await withFixture(`${imports}function Fixture(){return <>${menu}</>}`, async page => {
    const products = page.getByRole("button", { name: "Products", exact: true })
    const resources = page.getByRole("button", { name: "Resources", exact: true })
    await products.focus()
    await page.keyboard.press("ArrowRight")
    assert.equal(await resources.evaluate(n => document.activeElement === n), true)
    await page.keyboard.press("Home")
    assert.equal(await products.evaluate(n => document.activeElement === n), true)
    await page.keyboard.press("ArrowDown")
    await page.waitForFunction(() => document.activeElement?.textContent === "Overview")
    await page.keyboard.press("Escape")
    assert.equal(await products.evaluate(n => document.activeElement === n), true)
    assert.equal(await page.getByRole("link", { name: "Overview" }).count(), 0)
  })
})

test("NavigationMenu reads inherited RTL direction for horizontal arrows and closes on selection", async () => {
  await withFixture(`${imports}function Fixture(){return <div dir="rtl">${menu}</div>}`, async page => {
    await page.getByRole("button", { name: "Products", exact: true }).focus()
    await page.keyboard.press("ArrowLeft")
    assert.equal(await page.getByRole("button", { name: "Resources", exact: true }).evaluate(n => document.activeElement === n), true)
    await page.keyboard.press("ArrowDown")
    await page.getByRole("link", { name: "Documentation" }).click()
    assert.equal(await page.getByRole("link", { name: "Documentation" }).count(), 0)
  })
})

test("NavigationMenu horizontal keys include top-level links and exclude panel links", async () => {
  await withFixture(`${imports}function Fixture(){return <NavigationMenu aria-label="Main"><NavigationMenuList><NavigationMenuItem value="products"><NavigationMenuTrigger>Products</NavigationMenuTrigger><NavigationMenuContent><NavigationMenuLink href="#inside">Inside panel</NavigationMenuLink></NavigationMenuContent></NavigationMenuItem><NavigationMenuItem value="docs"><NavigationMenuLink href="#docs">Docs</NavigationMenuLink></NavigationMenuItem><NavigationMenuItem value="resources"><NavigationMenuTrigger>Resources</NavigationMenuTrigger><NavigationMenuContent>Resources panel</NavigationMenuContent></NavigationMenuItem></NavigationMenuList></NavigationMenu>}`, async page => {
    const products = page.getByRole("button", { name: "Products", exact: true })
    const docs = page.getByRole("link", { name: "Docs", exact: true })
    await products.click()
    await page.keyboard.press("ArrowRight")
    assert.equal(await docs.evaluate(node => document.activeElement === node), true)
    assert.equal(await products.getAttribute("aria-expanded"), "false")
    await page.keyboard.press("End")
    assert.equal(await page.getByRole("button", { name: "Resources", exact: true }).evaluate(node => document.activeElement === node), true)
    await page.keyboard.press("Home")
    assert.equal(await products.evaluate(node => document.activeElement === node), true)
  }, { width: 375 })
})

test("NavigationMenu panels stay below wrapped top-level links and inside navigation bounds", async () => {
  await withFixture(`${imports}function Fixture(){return <NavigationMenu aria-label="Wrapped navigation" style={{width:"15rem"}}><NavigationMenuList><NavigationMenuItem value="components"><NavigationMenuTrigger>Components</NavigationMenuTrigger><NavigationMenuContent><NavigationMenuLink href="#button">Button</NavigationMenuLink></NavigationMenuContent></NavigationMenuItem><NavigationMenuItem value="resources"><NavigationMenuTrigger>Resources</NavigationMenuTrigger><NavigationMenuContent>Resources</NavigationMenuContent></NavigationMenuItem><NavigationMenuItem value="installation"><NavigationMenuLink href="#installation">Installation</NavigationMenuLink></NavigationMenuItem></NavigationMenuList></NavigationMenu>}`, async page => {
    await page.getByRole("button", { name: "Components", exact: true }).click()
    const nav = await page.getByRole("navigation").boundingBox()
    const panel = await page.locator('[data-slot="navigation-menu-content"]:not([hidden])').boundingBox()
    assert.ok(panel.y >= nav.y + nav.height, "Panel must not cover wrapped top-level links")
    assert.ok(panel.x >= nav.x && panel.x + panel.width <= nav.x + nav.width + 1)
    await page.setViewportSize({width:1280,height:800})
    await page.keyboard.press("Escape")
    assert.equal(await page.getByRole("button", { name: "Components", exact: true }).evaluate(node => document.activeElement === node), true)
  }, {width:375})
})

test("NavigationMenu repositions an open panel when its container resizes without window resize", async () => {
 for (const initialOpen of [false, true]) {
  await withFixture(`${imports}function Fixture(){return <NavigationMenu ${initialOpen ? 'defaultValue="components"' : ""} aria-label="Resizable navigation" style={{width:"30rem"}}><NavigationMenuList><NavigationMenuItem value="components"><NavigationMenuTrigger>Components</NavigationMenuTrigger><NavigationMenuContent><NavigationMenuLink href="#button">Button</NavigationMenuLink></NavigationMenuContent></NavigationMenuItem><NavigationMenuItem value="resources"><NavigationMenuTrigger>Resources</NavigationMenuTrigger><NavigationMenuContent>Resources</NavigationMenuContent></NavigationMenuItem><NavigationMenuItem value="installation"><NavigationMenuLink href="#installation">Installation</NavigationMenuLink></NavigationMenuItem></NavigationMenuList></NavigationMenu>}`, async page => {
    if (!initialOpen) await page.getByRole("button", { name: "Components", exact: true }).click()
    await page.getByRole("navigation").evaluate(node => { node.style.width = "12rem" })
    await page.waitForFunction(() => {
      const nav = document.querySelector("nav").getBoundingClientRect()
      const panel = document.querySelector('[data-slot="navigation-menu-content"]:not([hidden])').getBoundingClientRect()
      return panel.top >= nav.bottom && panel.left >= nav.left && panel.right <= nav.right + 1
    }, null, { timeout: 1000 })
    await page.getByRole("navigation").evaluate(node => { node.style.width = "30rem" })
    await page.waitForFunction(() => {
      const nav = document.querySelector("nav").getBoundingClientRect()
      const panel = document.querySelector('[data-slot="navigation-menu-content"]:not([hidden])').getBoundingClientRect()
      return panel.top >= nav.bottom && panel.top <= nav.bottom + 12
    })
  })
 }
})
