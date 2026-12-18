import assert from "node:assert/strict"
import test from "node:test"
import { createRequire } from "node:module"
import { mkdtempSync, writeFileSync, rmSync } from "node:fs"
import { tmpdir } from "node:os"
import { dirname, join, resolve } from "node:path"
import { pathToFileURL } from "node:url"

const root = process.cwd()
const require = createRequire(join(root, "package.json"))
const esbuild = createRequire(join(dirname(require.resolve("tsx/package.json")), "index.js"))("esbuild")
const { chromium } = require("playwright-core")

test("closed Mega Menu links leave the accessibility tree after native disclosure closes", async () => {
  const result = await esbuild.build({
    stdin: { contents: `
      import { MegaMenu } from "./registry/gooseui/ui/mega-menu";
      import { createElement } from "react";
      import { renderToStaticMarkup } from "react-dom/server";
      export const html = renderToStaticMarkup(createElement(MegaMenu, {
        layout: "columns", trigger: "Resources",
        categories: [{ id: "design", label: "Design", links: [{ label: "Foundations", href: "#foundations" }] }]
      }));`, resolveDir: root, loader: "tsx" },
    bundle: true, write: false, platform: "node", format: "cjs", packages: "external", jsx: "automatic",
    plugins: [{ name: "root-alias", setup(build) {
      build.onResolve({ filter: /^@\// }, (args) => build.resolve(resolve(root, args.path.slice(2)), { kind: args.kind, resolveDir: root }))
    } }],
  })
  const module = { exports: {} }
  new Function("require", "module", "exports", result.outputFiles[0].text)(require, module, module.exports)
  const directory = mkdtempSync(join(tmpdir(), "goose-mega-menu-"))
  const file = join(directory, "index.html")
  writeFileSync(file, `<!doctype html><button id="outside">Outside menu</button><main style="padding:2rem;min-height:40rem">${module.exports.html}</main>`)
  const browser = await chromium.launch({ headless: true })
  try {
    const page = await browser.newPage({ viewport: { width: 1200, height: 900 }, reducedMotion: "reduce" })
    await page.goto(pathToFileURL(file).href)
    const link = page.getByRole("link", { name: "Foundations", exact: true })
    assert.equal(await link.count(), 0)
    const trigger = page.getByText("Resources", { exact: true })
    await trigger.click()
    await link.waitFor({ state: "visible" })
    await trigger.click()
    await page.getByRole("button", { name: "Outside menu" }).click()
    await link.waitFor({ state: "hidden" })
    assert.equal(await link.count(), 0)
  } finally {
    await browser.close()
    rmSync(directory, { recursive: true, force: true })
  }
})
