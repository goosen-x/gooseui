import assert from "node:assert/strict"
import { createRequire } from "node:module"
import { mkdtemp, writeFile, rm } from "node:fs/promises"
import { tmpdir } from "node:os"
import { dirname, join, resolve } from "node:path"
import { pathToFileURL } from "node:url"

const root = process.cwd()
const require = createRequire(join(root, "package.json"))
const esbuild = createRequire(join(dirname(require.resolve("tsx/package.json")), "index.js"))("esbuild")
const { chromium } = require("playwright-core")
const tailwindRequire = createRequire(require.resolve("@tailwindcss/postcss"))
const postcss = tailwindRequire("postcss")
const tailwind = require("@tailwindcss/postcss")
let stylesheet

async function css() {
  stylesheet ??= postcss([tailwind({ base: root })]).process(`
@import "tailwindcss";
@source "${root}/registry/gooseui/ui";
@source "${root}/review/shadcn";
@theme inline {
  --color-background: var(--background); --color-foreground: var(--foreground);
  --color-card: var(--card); --color-card-foreground: var(--foreground);
  --color-popover: var(--popover); --color-popover-foreground: var(--foreground);
  --color-muted: var(--muted); --color-muted-foreground: var(--muted-foreground);
  --color-primary: var(--primary); --color-primary-foreground: var(--primary-foreground);
  --color-secondary: var(--secondary); --color-secondary-foreground: var(--foreground);
  --color-accent: var(--accent); --color-accent-foreground: var(--foreground);
  --color-border: var(--border); --color-input: var(--border); --color-ring: var(--primary);
  --color-destructive: #dc2626;
  --radius-sm: .25rem; --radius-md: .375rem; --radius-lg: .5rem; --radius-xl: .75rem;
}
:root { --background:#fff; --foreground:#171717; --card:#fff; --popover:#fff; --muted:#f5f5f5; --muted-foreground:#737373; --secondary:#f5f5f5; --accent:#f0f0f0; --primary:#059669; --primary-foreground:#fff; --border:#d4d4d4; --radius:.5rem; font-family:system-ui; }
body { margin:0; padding:2rem; background:var(--background); color:var(--foreground); }
`, { from: join(root, "review/shadcn/fixture.css") }).then(result => result.css)
  return stylesheet
}

/** contents imports real components and defines function Fixture(). */
export async function withFixture(contents, check, options = {}) {
  const directory = await mkdtemp(join(tmpdir(), "goose-component-"))
  let browser
  try {
    const result = await esbuild.build({
      stdin: {
        contents: `import * as React from "react"; import { createRoot } from "react-dom/client";\n${contents}\ncreateRoot(document.getElementById("root")).render(<Fixture/>);`,
        resolveDir: root, loader: "tsx",
      },
      bundle: true, write: false, platform: "browser", format: "iife", jsx: "automatic",
      define: { "process.env.NODE_ENV": '"development"' },
      plugins: [{ name: "root-alias", setup(build) {
        build.onResolve({ filter: /^@\// }, args => build.resolve(resolve(root, args.path.slice(2)), { kind: args.kind, resolveDir: root }))
      } }],
    })
    await writeFile(join(directory, "fixture.js"), result.outputFiles[0].text)
    await writeFile(join(directory, "index.html"), `<!doctype html><html lang="en"><head><meta charset="utf-8"><style>${await css()}${options.css ?? ""}</style></head><body><main id="root"></main><script src="./fixture.js"></script></body></html>`)
    browser = await chromium.launch({ headless: true })
    const page = await browser.newPage({ viewport: { width: options.width ?? 1000, height: options.height ?? 800 }, reducedMotion: options.motion ? "no-preference" : "reduce", timezoneId: options.timezoneId ?? "UTC" })
    page.setDefaultTimeout(5000)
    const errors = []
    page.on("pageerror", error => errors.push(error.message))
    await page.goto(pathToFileURL(join(directory, "index.html")).href)
    await page.waitForFunction(() => document.getElementById("root")?.childElementCount > 0)
    await check(page)
    assert.deepEqual(errors, [], "Fixture must not produce browser errors")
  } finally {
    await browser?.close()
    await rm(directory, { recursive: true, force: true })
  }
}
