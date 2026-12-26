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

const wide = `<NavigationMenu aria-label="Main navigation"><NavigationMenuList>
  <NavigationMenuItem value="products"><NavigationMenuTrigger>Products</NavigationMenuTrigger><NavigationMenuContent className="w-[30rem]"><NavigationMenuLink href="#overview">Overview</NavigationMenuLink><NavigationMenuLink href="#pricing">Pricing</NavigationMenuLink><NavigationMenuLink href="#team">Team</NavigationMenuLink></NavigationMenuContent></NavigationMenuItem>
  <NavigationMenuItem value="resources"><NavigationMenuTrigger>Resources</NavigationMenuTrigger><NavigationMenuContent><NavigationMenuLink href="#docs">Documentation</NavigationMenuLink></NavigationMenuContent></NavigationMenuItem>
  <NavigationMenuItem value="contact"><NavigationMenuLink href="#contact">Contact</NavigationMenuLink></NavigationMenuItem>
</NavigationMenuList></NavigationMenu><button style={{marginTop:"20rem"}}>Outside navigation</button>`
const panel = '[data-slot="navigation-menu-content"]:not([inert])'
const box = page => page.locator(panel).evaluate(node => { const r = node.getBoundingClientRect(); return { x: r.x, y: r.y, width: r.width, height: r.height } })
// Stops the clock of every animation on the page at the given millisecond
const freeze = (page, time) => page.evaluate(time => document.getAnimations().forEach(run => { run.pause(); run.currentTime = time }), time)

test("NavigationMenu opens under a mouse, switches without a click and closes when the mouse leaves", async () => {
  await withFixture(`${imports}function Fixture(){return <>${wide}</>}`, async page => {
    const products = page.getByRole("button", { name: "Products", exact: true })
    const resources = page.getByRole("button", { name: "Resources", exact: true })
    await products.hover()
    await page.getByRole("link", { name: "Overview" }).waitFor()
    await products.click()
    assert.equal(await products.getAttribute("aria-expanded"), "true", "a click right after the hover keeps the panel")
    await resources.hover()
    await page.getByRole("link", { name: "Documentation" }).waitFor()
    assert.equal(await products.getAttribute("aria-expanded"), "false")
    await page.getByRole("link", { name: "Documentation" }).hover()
    await page.waitForTimeout(400)
    assert.equal(await resources.getAttribute("aria-expanded"), "true", "the way from the button to the panel does not close it")
    await page.getByRole("button", { name: "Outside navigation" }).hover()
    await page.waitForFunction(() => !document.querySelector('[aria-expanded="true"]'))
  })
})

test("NavigationMenu does not open under a mouse with openOnHover off", async () => {
  await withFixture(`${imports}function Fixture(){return <>${wide.replace("<NavigationMenu ", "<NavigationMenu openOnHover={false} ")}</>}`, async page => {
    const products = page.getByRole("button", { name: "Products", exact: true })
    await products.hover()
    await page.waitForTimeout(400)
    assert.equal(await products.getAttribute("aria-expanded"), "false")
    await products.click()
    assert.equal(await products.getAttribute("aria-expanded"), "true")
  })
})

test("NavigationMenu moves one popover between the items", async () => {
  await withFixture(`${imports}function Fixture(){return <>${wide}</>}`, async page => {
    await page.getByRole("button", { name: "Products", exact: true }).click()
    await page.waitForFunction(() => !document.getAnimations().length)
    const first = await box(page)
    await page.getByRole("button", { name: "Resources", exact: true }).click()
    await freeze(page, 0)
    const start = await box(page)
    for (const key of ["x", "y", "width", "height"]) assert.ok(Math.abs(start[key] - first[key]) < 1, `${key}: the next panel starts in place of the last one`)
    assert.equal(await page.locator('[data-slot="navigation-menu-content"]:not([hidden])').count(), 2, "the old text is still fading")
    await freeze(page, 130)
    const half = await box(page)
    assert.ok(half.width < first.width && half.width > 288, "the width is on its way")
    await page.evaluate(() => document.getAnimations().forEach(run => run.finish()))
    await page.waitForFunction(() => document.querySelectorAll('[data-slot="navigation-menu-content"]:not([hidden])').length === 1)
    const last = await box(page)
    const item = await page.getByRole("button", { name: "Resources", exact: true }).boundingBox()
    assert.ok(Math.abs(last.x - item.x) < 1 && Math.abs(last.width - 288) < 1, "the panel stands under its button")
    assert.equal(await page.locator(panel).evaluate(node => node.style.overflow + node.firstElementChild.style.width), "")
  }, { motion: true })
})

test("NavigationMenu survives quick changes and never leaves two panels", async () => {
  await withFixture(`${imports}function Fixture(){return <>${wide}</>}`, async page => {
    const products = page.getByRole("button", { name: "Products", exact: true })
    const resources = page.getByRole("button", { name: "Resources", exact: true })
    await products.click()
    await page.waitForFunction(() => !document.getAnimations().length)
    const rest = await box(page)
    for (const button of [resources, products, resources, products]) { await button.click(); await page.waitForTimeout(60) }
    await page.waitForFunction(() => !document.getAnimations().some(run => run.playState === "running"))
    await page.waitForFunction(() => document.querySelectorAll('[data-slot="navigation-menu-content"]:not([hidden])').length === 1)
    assert.deepEqual(await box(page), rest)
    await products.click()
    await page.waitForFunction(() => !document.querySelector('[data-slot="navigation-menu-content"]:not([hidden])'))
    await products.click()
    await page.waitForFunction(() => !document.getAnimations().length)
    assert.deepEqual(await box(page), rest)
  }, { motion: true })
})

test("NavigationMenu labels stay still and on one layer while a panel opens", async () => {
  await withFixture(`${imports}function Fixture(){return <>${wide}</>}`, async page => {
    const labels = () => page.locator('[data-slot="navigation-menu-item"]').evaluateAll(nodes => nodes.map(node => { const r = node.getBoundingClientRect(); return [r.x, r.y, r.width, r.height] }))
    const before = await labels()
    await page.getByRole("button", { name: "Products", exact: true }).click()
    const moving = await page.evaluate(() => document.getAnimations().filter(run => !run.effect.target.closest('[data-slot="navigation-menu-content"]')).map(run => run.transitionProperty))
    assert.deepEqual(moving.filter(name => /^(transform|rotate|scale|translate|opacity|filter)$/.test(name)), [], "nothing beside the labels may get its own layer")
    await freeze(page, 80)
    assert.deepEqual(await labels(), before)
  }, { motion: true })
})
