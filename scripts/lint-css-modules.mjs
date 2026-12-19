// Static audit of registry/gooseui/css: every CSS Module is hand-written,
// scoped and token based, and every class it defines is used by its component.
// Usage: node scripts/lint-css-modules.mjs [folder ...]
import { readdirSync, readFileSync, statSync } from "node:fs"
import { createRequire } from "node:module"
import { join } from "node:path"

const root = "registry/gooseui/css"
const folders = process.argv.slice(2).length
  ? process.argv.slice(2)
  : readdirSync(root).filter((f) => statSync(join(root, f)).isDirectory())

const PHYSICAL =
  /^(?:width|height|min-width|min-height|max-width|max-height|top|left|right|bottom|margin-(?:left|right|top|bottom)|padding-(?:left|right|top|bottom)|border-(?:left|right|top|bottom)(?:-\w+)?|border-(?:top|bottom)-(?:left|right)-radius)$/
const problems = []
// Reviewed exceptions: code is always laid out left to right in code-block
// (see the comment above .fadeLeft), and the switch thumb width is SVG geometry.
const KNOWN = new Set([
  'code-block/code-block.module.css: physical "right" in .fadeRight',
  'code-block/code-block.module.css: physical "left" in .left',
  'code-block/code-block.module.css: physical "right" in .right',
  'switch/switch.module.css: physical "width" in .input:active:not(:disabled) ~ .icon &',
])
const report = (file, message) => {
  const line = `${file}: ${message}`
  if (!KNOWN.has(line.slice(root.length + 1))) problems.push(line)
}

/** Strip comments, remember which blocks carry an exemption comment. */
function blocks(css) {
  const out = []
  const re = /([^{}]*)\{([^{}]*)\}/g
  const clean = css.replace(/\/\*[\s\S]*?\*\//g, (c) =>
    /physical|SVG geometry|webkit/i.test(c) ? "/*EXEMPT*/" : "",
  )
  for (const m of clean.matchAll(re)) out.push({ selector: m[1], body: m[2] })
  return out
}

for (const folder of folders) {
  const dir = join(root, folder)
  const files = readdirSync(dir)
  const sources = files
    .filter((f) => /\.tsx?$/.test(f))
    .map((f) => [f, readFileSync(join(dir, f), "utf8")])
  for (const [file, src] of sources) {
    const path = join(dir, file)
    if (/from "(?:@\/lib\/utils|@\/registry\/gooseui\/ui\/|[^"]*tailwind)/.test(src))
      report(path, "imports Tailwind helpers or Tailwind registry items")
    for (const m of src.matchAll(/className=(?:"([^"]+)"|\{`([^`]+)`\})/g)) {
      const value = m[1] ?? m[2]
      if (/\b(?:flex|grid|p[xy]?-\d|m[xy]?-\d|text-|bg-|rounded|gap-)/.test(value))
        report(path, `utility-like className "${value.slice(0, 60)}"`)
    }
    if (/Sparkles/.test(src)) report(path, "uses Sparkles")
  }
  for (const css of files.filter((f) => f.endsWith(".module.css"))) {
    const path = join(dir, css)
    const text = readFileSync(path, "utf8")
    if (/\d(?:\.\d+)?px\b/.test(text)) report(path, "px unit")
    if (/!important/.test(text) && !/prefers-reduced-motion/.test(text))
      report(path, "!important")
    if (/@apply|@layer|@tailwind|--tw-/.test(text)) report(path, "Tailwind syntax")
    if (/#[0-9a-f]{3,8}\b(?![\w-]*\s*\{)/i.test(text.replace(/\/\*[\s\S]*?\*\//g, "")))
      report(path, "raw hex colour")
    if (/@keyframes|animation:/.test(text) && !/prefers-reduced-motion/.test(text))
      report(path, "animation without prefers-reduced-motion")
    if (/transition:/.test(text) && !/prefers-reduced-motion/.test(text))
      report(path, "transition without prefers-reduced-motion")
    for (const { selector, body } of blocks(text)) {
      if (selector.includes("@keyframes") || /^\s*(?:from|to|\d+%)/.test(selector.trim().split("\n").pop()))
        continue
      const exempt = body.includes("/*EXEMPT*/") || selector.includes("/*EXEMPT*/")
      const seen = new Set()
      for (const decl of body.split(";")) {
        const prop = decl.split(":")[0].replace("/*EXEMPT*/", "").trim()
        if (!prop || prop.startsWith("--")) continue
        if (seen.has(prop))
          report(path, `"${prop}" repeated in ${selector.trim().slice(-60)}`)
        seen.add(prop)
        const value = decl.slice(decl.indexOf(":") + 1).trim()
        if (prop === "text-align" && /^(?:left|right)$/.test(value))
          report(path, `physical text-align in ${selector.trim().slice(-60)}`)
        if (!exempt && PHYSICAL.test(prop))
          report(path, `physical "${prop}" in ${selector.trim().slice(-60)}`)
      }
    }
    // Classes defined here must be read by a component of this folder or a dependant.
    const defined = new Set(
      [
        ...text
          .replace(/\/\*[\s\S]*?\*\//g, "")
          .replace(/url\([^)]*\)|"[^"]*"|'[^']*'/g, "")
          .matchAll(/\.(-?[_a-zA-Z][\w-]*)/g),
      ]
        .map((m) => m[1])
        .filter((c) => !/^\d/.test(c)),
    )
    const base = css.replace(/\.module\.css$/, "")
    const users = sources.filter(([, src]) =>
      src.includes(`./${base}.module.css`),
    )
    if (!users.length) report(path, "module not imported by any component")
    const used = new Set()
    for (const [, src] of users) {
      for (const m of src.matchAll(/styles\.([A-Za-z_]\w*)/g)) used.add(m[1])
      for (const m of src.matchAll(/styles\[["'`]([\w-]+)["'`]\]/g)) used.add(m[1])
      // Dynamic lookups such as styles[variant] are listed in a comment:
      // /* classes: a b c */
      for (const m of src.matchAll(/classes:\s*([\w\s-]+)\*\//g))
        for (const c of m[1].trim().split(/\s+/)) used.add(c)
    }
    for (const c of defined)
      if (!used.has(c) && !/^(?:\d|dark$)/.test(c))
        report(path, `class .${c} is never used`)
    for (const c of used)
      if (!defined.has(c)) report(path, `styles.${c} has no rule`)
  }
}

// Parse every module the way Turbopack does (lightningcss with CSS Modules).
// lightningcss is not a direct dependency: it comes with @tailwindcss/postcss.
let lightning = null
try {
  const require = createRequire(import.meta.url)
  lightning = createRequire(require.resolve("@tailwindcss/postcss"))("lightningcss")
} catch {
  console.warn("lightningcss not found: parse check skipped")
}
// Known: ::scroll-button is newer than lightningcss 1.30; the rule is kept
// as written (inside @supports selector(...)) and only warns.
const PARSE_WARN_OK = /'scroll-button' is not recognized as a valid pseudo-element/
if (lightning) {
  for (const folder of folders) {
    const dir = join(root, folder)
    for (const file of readdirSync(dir).filter((f) => f.endsWith(".module.css"))) {
      const path = join(dir, file)
      try {
        const { warnings } = lightning.transform({
          filename: path,
          code: readFileSync(path),
          cssModules: true,
          errorRecovery: false,
        })
        for (const w of warnings)
          if (!PARSE_WARN_OK.test(w.message)) report(path, `lightningcss: ${w.message}`)
      } catch (error) {
        report(path, `lightningcss: ${error.message}`)
      }
    }
  }
}

if (problems.length) {
  console.error(problems.join("\n"))
  console.error(`\n${problems.length} problem(s) in ${folders.length} folder(s)`)
  process.exit(1)
}
console.log(`CSS Modules lint: ${folders.length} folder(s), 0 problems`)
