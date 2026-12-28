// Requires a running local GooseUI editor and Google Chrome. The exported app
// is installed and served in a fresh temporary directory with no repo imports.
import assert from "node:assert/strict"
import { execFileSync, spawn } from "node:child_process"
import {
  existsSync,
  mkdtempSync,
  readdirSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from "node:fs"
import { createServer } from "node:net"
import { tmpdir } from "node:os"
import { join } from "node:path"
import { setTimeout as wait } from "node:timers/promises"
import { unzipSync } from "fflate"
import { chromium } from "playwright-core"
import { cli } from "../cli/helpers.mjs"

const base =
  process.argv[2] ??
  (existsSync(".next/dev/lock")
    ? JSON.parse(readFileSync(".next/dev/lock")).appUrl
    : "http://localhost:3000")
const tmp = mkdtempSync(join(tmpdir(), "gooseui-standalone-"))
const site = join(tmp, "site")
const errors = []
const title = "Кофе, чай и пирог"
let server, browser
function watch(page) {
  page.setDefaultTimeout(18000)
  page.on("pageerror", (e) => errors.push(e.message))
  page.on("response", (r) => {
    if (r.status() >= 400 && !r.url().includes("/api/builder/export"))
      errors.push(r.status() + " " + r.url())
  })
}
const button = (p, name) => p.getByRole("button", { name, exact: true })
async function editor(colorScheme, width) {
  const p = await browser.newPage({
    viewport: { width, height: 860 },
    colorScheme,
  })
  watch(p)
  await p.goto(new URL("/ru/constructor", base).href, {
    waitUntil: "domcontentloaded",
    timeout: 90000,
  })
  const frame = p.frameLocator("iframe")
  await frame.locator("h1").waitFor()
  if (width < 600)
    await p.getByRole("radio", { name: "Свойства", exact: true }).press("Space")
  await p.locator('[data-field="title"]').fill(title)
  const trigger = button(p, "Экспорт в Next.js")
  await trigger.click()
  const dialog = p.getByRole("dialog")
  await dialog.getByText(/yandex.ru/).waitFor()
  assert(await dialog.evaluate((el) => el.scrollWidth <= el.clientWidth))
  await p.keyboard.press("Escape")
  await dialog.waitFor({ state: "hidden" })
  assert(await trigger.evaluate((el) => document.activeElement === el))
  await trigger.press("Enter")
  if (width < 600) {
    await p.route(
      "**/api/builder/export",
      (route) =>
        route.fulfill({ status: 500, json: { code: "export_failed" } }),
      { times: 1 },
    )
    await button(p, "Скачать ZIP").click()
    await dialog.getByRole("alert").waitFor()
  }
  const result = p.waitForEvent("download")
  await button(p, "Скачать ZIP").click()
  const dl = await result
  assert.equal(dl.suggestedFilename(), "gooseui-next.zip")
  await dialog.waitFor({ state: "hidden" })
  const zip = unzipSync(readFileSync(await dl.path()))
  assert.equal(
    JSON.parse(Buffer.from(zip["gooseui.project.json"])).content.start.title,
    title,
  )
  await button(p, "Просмотр").click()
  await frame.locator('[data-mode="preview"]').waitFor()
  await frame.getByRole("heading", { name: title, exact: true }).waitFor()
  return { p, frame, zip }
}
function compareFiles(zip) {
  const project = join(tmp, "gooseui.project.json")
  writeFileSync(project, zip["gooseui.project.json"])
  const args = ["export", "--project", project, "--out", site]
  const dry = cli(0, ...args, "--dry-run")
  assert(!existsSync(site))
  assert.deepEqual(dry.data.files, Object.keys(zip))
  cli(0, ...args)
  const paths = readdirSync(site, { recursive: true, withFileTypes: true })
    .filter((e) => e.isFile())
    .map((e) =>
      join(e.parentPath, e.name)
        .slice(site.length + 1)
        .replaceAll("\\", "/"),
    )
    .sort()
  assert.deepEqual(paths, Object.keys(zip))
  for (const path of paths)
    assert(readFileSync(join(site, path)).equals(zip[path]), path)
  console.log(paths.length, "files identical across Builder, dry run and CLI")
}
async function standalone() {
  const env = { ...process.env, NEXT_TELEMETRY_DISABLED: "1" }
  delete env.NODE_PATH
  for (const args of [["install", "--prefer-offline"], ["build"]]) {
    execFileSync("pnpm", args, {
      cwd: site,
      env,
      timeout: 180000,
      stdio: "inherit",
    })
  }
  const reserve = createServer()
  await new Promise((resolve, reject) =>
    reserve.once("error", reject).listen(0, "127.0.0.1", resolve),
  )
  const port = reserve.address().port
  await new Promise((resolve) => reserve.close(resolve))
  const url = "http://127.0.0.1:" + port
  server = spawn(
    process.execPath,
    [
      "node_modules/next/dist/bin/next",
      "start",
      "--hostname",
      "127.0.0.1",
      "--port",
      String(port),
    ],
    { cwd: site, env, stdio: "inherit" },
  )
  for (let i = 0; i < 120 && server.exitCode === null; i++) {
    if (
      await fetch(url).then(
        (r) => r.ok,
        () => false,
      )
    )
      return url
    await wait(250)
  }
  throw new Error("Standalone server did not start")
}
async function view(scope) {
  return scope.locator("h1").evaluate(async (title) => {
    const d = title.ownerDocument
    await d.fonts.ready
    const style = getComputedStyle(title)
    const box = title.getBoundingClientRect()
    const root = d.querySelector("[data-theme]")
    return {
      title: title.textContent,
      heading: [
        box.width,
        box.height,
        style.fontSize,
        style.fontFamily,
        style.color,
      ],
      background: getComputedStyle(root).backgroundColor,
      links: [...root.querySelectorAll("a")].map((a) => a.getAttribute("href")),
      dark: d.documentElement.classList.contains("dark"),
    }
  })
}
async function inspect(url, { p, frame }, scheme) {
  const size = await frame.locator("body").evaluate((el) => ({
    width: el.ownerDocument.defaultView.innerWidth,
    height: el.ownerDocument.defaultView.innerHeight,
  }))
  const page = await browser.newPage({ viewport: size, colorScheme: scheme })
  watch(page)
  await page.route("**/*", (route) => {
    const target = new URL(route.request().url())
    if (
      target.origin !== url &&
      ["http:", "https:"].includes(target.protocol)
    ) {
      errors.push("Unexpected request to " + target.hostname)
      return route.abort()
    }
    return route.continue()
  })
  await page.goto(url, { waitUntil: "networkidle" })
  const actual = await view(page)
  assert.equal(actual.dark, scheme === "dark")
  assert.deepEqual(actual, await view(frame))
  // Below-the-fold images can still be lazy on short phone viewports.
  // Decode their actual URLs without changing the rendered page.
  await page.locator("img").evaluateAll((items) =>
    Promise.all(
      items.map((image) => {
        if (image.loading !== "lazy") return image.decode()
        const asset = new Image()
        asset.src = image.currentSrc || image.src
        return asset.decode()
      }),
    ),
  )
  if (size.width < 600)
    await page.locator("header button:visible").first().click()
  await page
    .getByRole("link", { name: "Зёрна", exact: true })
    .filter({ visible: true })
    .first()
    .click()
  await page.waitForURL(url + "/#beans")
  await page.getByRole("link", { name: "Открыть меню", exact: true }).click()
  await page.waitForURL(url + "/#menu")
  console.log(
    scheme,
    size.width,
    "preview matches, menu, anchors and offline assets OK",
  )
  await page.close()
  await p.close()
}
try {
  browser = await chromium.launch({ channel: "chrome" })
  const desktop = await editor("light", 1440)
  compareFiles(desktop.zip)
  const mobile = await editor("dark", 390)
  for (const [name, file] of Object.entries(desktop.zip))
    assert(Buffer.from(file).equals(mobile.zip[name]), name)
  const url = await standalone()
  await inspect(url, desktop, "light")
  await inspect(url, mobile, "dark")
  assert.deepEqual(errors, [])
  console.log("Standalone Next.js export passed")
} finally {
  await browser?.close()
  if (server && server.exitCode === null) {
    const closed = new Promise((resolve) => server.once("exit", resolve))
    server.kill("SIGTERM")
    await closed
  }
  rmSync(tmp, { recursive: true, force: true })
}
