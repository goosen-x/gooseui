// CodePen payload (<name>.pen.json) and the isolated preview (<name>.preview.js/.html)
// of every React + CSS Modules example in scripts/css-module-examples.mjs:
// - published items (<slug>-css in registry.json) go to public/r, next to the files
//   `shadcn build` writes there; the docs serve them in production;
// - drafts (<slug>-css in registry.drafts.json) go to public/r-drafts, local only.
//   node scripts/build-css-pens.mjs [--published | --drafts] [slug ...]
// Without a flag both kinds are built. Run it after `shadcn build`.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs"
import { createRequire } from "node:module"
import { resolve } from "node:path"
import { examples, heights, usage } from "./css-module-examples.mjs"

const argv = process.argv.slice(2)
const kinds = argv.includes("--published")
  ? ["published"]
  : argv.includes("--drafts")
    ? ["drafts"]
    : ["published", "drafts"]
const only = argv.filter((a) => !a.startsWith("--"))
const unknown = only.filter((slug) => !(slug in examples))
if (unknown.length) throw new Error("No CSS Modules example for: " + unknown.join(", "))

const require = createRequire(import.meta.url)
const { build } = createRequire(require.resolve("tsx/package.json"))("esbuild")
const globals = readFileSync("app/globals.css", "utf8")
const tokens = [":root", ".dark"]
  .map((selector) => {
    const start = globals.indexOf("\n" + selector + " {")
    if (start < 0) throw new Error("Missing theme " + selector)
    return globals.slice(start + 1, globals.indexOf("\n}", start) + 2)
  })
  .join("\n\n")
const read = (file) => JSON.parse(readFileSync(resolve(file), "utf8"))
const registries = {
  published: { items: read("registry.json").items, dir: "public/r" },
  drafts: { items: read("registry.drafts.json").items, dir: "public/r-drafts" },
}
const html = '<main id="example"></main>'
const theme = `${tokens}

body {
  margin: 0;
  padding: 2rem 1rem;
  font: 1rem/1.5 system-ui, sans-serif;
  color: var(--foreground);
  background: var(--background);
}
#example {
  max-width: 32rem;
  margin-inline: auto;
}
.dark { color-scheme: dark; }`

// Resolve the exact same TSX entry for both targets. CodePen accepts browser
// JavaScript and regular CSS, so compile local names and JSX together.
//
// Every react / react-dom specifier must map to an ESM URL on the CDN. If one is
// missing (as "react-dom" was: createPortal etc.), esbuild bundles the CommonJS
// build from node_modules, and its require("react") becomes
// __require("https://esm.sh/react@…"), which throws "Dynamic require … is not
// supported" in the browser. react-dom always pins the same react through ?deps,
// so the page loads a single React instance.
const REACT_VERSION = "19.2.3"
const ESM = "https://esm.sh"
const reactDeps = `?deps=react@${REACT_VERSION}`
const react = {
  react: `${ESM}/react@${REACT_VERSION}`,
  "react/jsx-runtime": `${ESM}/react@${REACT_VERSION}/jsx-runtime`,
  "react/jsx-dev-runtime": `${ESM}/react@${REACT_VERSION}/jsx-dev-runtime`,
  "react-dom": `${ESM}/react-dom@${REACT_VERSION}${reactDeps}`,
  "react-dom/client": `${ESM}/react-dom@${REACT_VERSION}/client${reactDeps}`,
}

/** CDN URL for any react / react-dom specifier, including subpaths not listed above. */
function reactUrl(path) {
  if (react[path]) return react[path]
  const match = /^(react|react-dom)(\/.*)?$/.exec(path)
  if (!match) return undefined
  const [, pkg, subpath = ""] = match
  return `${ESM}/${pkg}@${REACT_VERSION}${subpath}${pkg === "react-dom" ? reactDeps : ""}`
}

/**
 * Fails the build when the CodePen bundle could not run in a browser: React code
 * from node_modules got bundled (the CDN mapping missed a specifier), or the output
 * still requires a CDN URL through esbuild's CommonJS shim.
 */
function assertBrowserSafe(slug, js, metafile) {
  const problems = []
  const bundledReact = Object.keys(metafile.inputs).filter((input) =>
    /(^|\/)node_modules\/(react|react-dom|scheduler)\//.test(input),
  )
  if (bundledReact.length)
    problems.push(
      "React bundled from node_modules instead of the CDN:\n    " +
        bundledReact.join("\n    "),
    )
  const cdnRequire = js.match(
    /\b(?:__require|require)\(\s*["'`]https?:\/\/[^"'`]+["'`]\s*\)/g,
  )
  if (cdnRequire)
    problems.push(
      "CommonJS require of a CDN URL (fails in the browser):\n    " +
        [...new Set(cdnRequire)].join("\n    "),
    )
  if (problems.length)
    throw new Error(`CodePen bundle for ${slug}-css:\n  ${problems.join("\n  ")}`)
}

const built = { published: 0, drafts: 0 }
async function buildPen(slug) {
  const name = slug + "-css"
  const kind = kinds.find((k) =>
    registries[k].items.some((item) => item.name === name),
  )
  if (
    registries.published.items.some((item) => item.name === name) &&
    registries.drafts.items.some((item) => item.name === name)
  )
    throw new Error(`${name} is both in registry.json and registry.drafts.json`)
  if (!kind) return
  const entry = registries[kind].items.find((item) => item.name === name)
  const outDir = registries[kind].dir
  mkdirSync(outDir, { recursive: true })
  if (!existsSync(resolve(outDir, name + ".json")))
    console.warn(`${outDir}/${name}.json is missing: run shadcn build first`)
  const example = usage(slug)
  const contents = `import { createRoot } from "react-dom/client"
${example.replace('"use client"', "").replaceAll("@/components/ui/", "./registry/gooseui/css/")}
createRoot(document.getElementById("example")).render(<Example />)`
  const options = {
    stdin: {
      contents,
      loader: "tsx",
      resolveDir: process.cwd(),
      sourcefile: "example.tsx",
    },
    bundle: true,
    write: false,
    jsx: "automatic",
    format: "esm",
    define: { "process.env.NODE_ENV": '"production"' },
    outdir: "preview",
  }
  const pen = await build({
    ...options,
    metafile: true,
    plugins: [
      {
        name: "react-cdn",
        setup(builder) {
          builder.onResolve({ filter: /^react(-dom)?(\/|$)/ }, ({ path }) => {
            const url = reactUrl(path)
            if (url) return { path: url, external: true }
          })
        },
      },
    ],
  })
  const file = (result, extension) =>
    result.outputFiles.find((f) => f.path.endsWith(extension)).text
  const penJs = file(pen, ".js")
  assertBrowserSafe(slug, penJs, pen.metafile)
  const data = {
    docs: "/docs/components/" + slug,
    example,
    height: heights[slug],
    html,
    plainCss: theme + "\n\n" + file(pen, ".css"),
    js: penJs,
  }
  const path = resolve(outDir, name)
  writeFileSync(path + ".pen.json", JSON.stringify(data))
  // Use local React in the preview: the docs iframe never depends on the CDN.
  const local = await build({
    ...options,
    minifySyntax: true,
    minifyWhitespace: true,
  })
  writeFileSync(path + ".preview.js", file(local, ".js"))
  writeFileSync(
    path + ".preview.html",
    `<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>${entry.title}</title><style>${theme}\n${file(local, ".css")}</style>${html}<script>document.documentElement.classList.toggle("dark",location.search==="?dark")</script><script type="module" src="./${name}.preview.js"></script></html>`,
  )
  built[kind]++
}
// Example pictures live on the site, so an installed block must ask the site for them.
if (kinds.includes("published"))
  for (const { name } of registries.published.items) {
    const path = resolve("public/r", name + ".json")
    if (!existsSync(path)) continue
    const text = readFileSync(path, "utf8")
    const absolute = text.replaceAll('\\"/blocks/presets/', '\\"https://gooseui.pro/blocks/presets/')
    if (absolute !== text) writeFileSync(path, absolute)
  }

await Promise.all((only.length ? only : Object.keys(examples)).map(buildPen))
console.log(
  `CSS Modules pens: ${built.published} published → public/r, ${built.drafts} drafts → public/r-drafts`,
)
