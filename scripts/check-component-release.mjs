import { existsSync, readFileSync, readdirSync } from "node:fs"
import { createRequire } from "node:module"
import { pathToFileURL } from "node:url"
import { examples } from "./css-module-examples.mjs"
import { fingerprint, isGoosePen } from "./codepen.mjs"

const require = createRequire(import.meta.url)
const { docsNavigation } = require("../lib/config/docs-navigation.ts")
const { REGISTRY_ITEMS } = require("../lib/config/registry.ts")
const { HTML_SNIPPETS } = require("../components/docs/html-snippets.generated.ts")
const text = (file) => readFileSync(file, "utf8")
const json = (file) => JSON.parse(text(file))
const docs = "app/[locale]/(docs)/docs/components"

// Pre-existing gaps at 5f62e01. Only the named check is exempt. Remove entries
// as old pages migrate. No future component may be added to these lists.
const outsideCatalog = new Set(["label", "textarea", "morphing-header", "github-stars", "mega-menu"])
const oldSources = new Set(["balanced-text", "css-theme-switcher", "curved-text", "glitch-text"])
const oldCards = new Set(
  `adaptive-grid animated-timer baseline-status button card checkbox digital-clock input
  morphing-dialog promo-banner scroll-to-top theme-customizer typography scroll-progress slider stacking-cards`.split(
    /\s+/,
  ),
)
const oldManifests = new Set(
  `adaptive-grid badge baseline-status breadcrumb button card collapsible corner-badge
  details-accordion dialog digital-clock dropdown-menu dropzone floating-label-input hint input kbd
  language-switcher paint-roller-loader progress-ring radio relative-time ripple-loader rotary-dial scroll-spy
  search-panel separator sheet signature-pad skeleton step-progress switch tabs toast toggle toggle-group
  tooltip typography scroll-progress stacking-cards switch-css`.split(/\s+/),
)

export function loadCatalog() {
  return {
    registry: json("registry.json").items,
    drafts: json("registry.drafts.json").items,
    decisions: json("review/decisions.json").items,
    nav: docsNavigation.find((s) => s.slug === "components").items.filter((n) => !n.isComingSoon),
    config: REGISTRY_ITEMS,
    snippets: HTML_SNIPPETS,
    pens: json("review/codepen.json"),
    built: json("public/r/registry.json").items,
  }
}

export function checkCatalog(catalog, draftSlug) {
  const { registry, drafts, decisions, nav, config, snippets, pens, built } = catalog
  const issues = []
  const check = (ok, slug, message) => {
    if (!ok) issues.push(slug + ": " + message)
  }
  const main = new Set(registry.map((item) => item.name))
  const pending = new Set(drafts.map((item) => item.name))
  const pages = new Map(nav.map((n) => [n.slug, n]))
  const cards = text("components/docs/card-previews.generated.tsx")
  const cardList = text("components/docs/card-previews.tsx")
  const slugs = new Set(pages.keys())
  // Discover omissions from independent sources, including a new item with
  // neither a navigation entry nor a single exported example.
  for (const item of [...registry, ...drafts]) {
    const name = item.name
    if (name.endsWith("-css")) slugs.add(name.slice(0, -4))
    else if (
      item.type === "registry:ui" &&
      !outsideCatalog.has(name) &&
      !item.files.some((f) => f.path.startsWith("registry/gooseui/effects/")) &&
      !(name === "animated-icon" && !main.has(name))
    )
      slugs.add(name)
  }
  for (const dir of readdirSync(docs, { withFileTypes: true })) {
    if (
      dir.isDirectory() &&
      !outsideCatalog.has(dir.name) &&
      existsSync(docs + "/" + dir.name + "/page.tsx")
    )
      slugs.add(dir.name)
  }
  const files = new Set([...registry, ...drafts].flatMap((item) => item.files.map((f) => f.path)))
  for (const file of readdirSync("registry/gooseui/ui")) {
    if (/^[a-z0-9-]+\.tsx$/.test(file) && !oldSources.has(file.slice(0, -4)))
      check(files.has("registry/gooseui/ui/" + file), file, "source missing from both registries")
  }
  if (draftSlug) {
    check(pending.has(draftSlug) && !main.has(draftSlug), draftSlug, "expected a local draft")
    slugs.add(draftSlug)
  }
  for (const slug of slugs) {
    const css = slug + "-css"
    const draft = (pending.has(slug) || draftSlug === slug) && !main.has(slug)
    const source = draft ? drafts : registry
    const dir = draft ? "public/r-drafts/" : "public/r/"
    const page = pages.get(slug)
    check(
      page?.href === "/docs/components/" + slug && page?.isDraft === draft,
      slug,
      "missing navigation or incorrect visibility",
    )
    check(
      page?.description?.en?.trim() && page?.description?.ru?.trim() && page.category,
      slug,
      "missing EN/RU description or group",
    )
    for (const name of [slug, css]) {
      const items = source.filter((entry) => entry.name === name)
      check(
        items.length === 1 && items[0].type === "registry:ui",
        name,
        "expected one registry:ui entry in " + (draft ? "drafts" : "production"),
      )
      if (!draft) {
        check(!pending.has(name), name, "also registered as draft")
        if (name !== "switch-css" || decisions[name])
          check(decisions[name]?.status === "accepted", name, "missing owner acceptance")
        check(
          built.some((item) => item.name === name),
          name,
          "missing from MCP / public/r/registry.json",
        )
        if (name !== "sliding-number" || config.some((i) => i.slug === name))
          check(
            config.some(
              (i) =>
                i.slug === name &&
                i.type === "component" &&
                i.variantOf === (name === css ? slug : undefined),
            ),
            name,
            "missing or incorrect lib/config/registry.ts entry",
          )
      } else {
        check(
          !main.has(name) &&
            !built.some((i) => i.name === name) &&
            !config.some((i) => i.slug === name) &&
            !existsSync("public/r/" + name + ".json"),
          name,
          "draft leaked into production",
        )
      }
      const manifest = "review/manifests/" + name + ".json"
      if (!oldManifests.has(name) || existsSync(manifest))
        check(
          existsSync(manifest) && json(manifest).slug === name,
          name,
          "missing or incorrect " + manifest,
        )
      const required =
        name === slug
          ? ["ui/" + slug + ".tsx"]
          : ["css/" + slug + "/" + slug + ".tsx", "css/" + slug + "/" + slug + ".module.css"]
      const output = dir + name + ".json"
      const pkg = (!draft || draftSlug === slug) && existsSync(output) ? json(output) : null
      for (const relative of required) {
        const path = "registry/gooseui/" + relative
        check(
          items[0]?.files.some((f) => f.path === path) && existsSync(path),
          name,
          "missing registry source " + path,
        )
        if (!draft || draftSlug === slug)
          check(
            pkg?.name === name && pkg.files.some((f) => f.path === path && f.content?.trim()),
            name,
            "missing " + path + " in " + output,
          )
      }
    }
    const root = docs + "/" + slug
    const code = existsSync(root + "/page.tsx") ? text(root + "/page.tsx") : ""
    check(
      code.includes("setRequestLocale") &&
        /\bru\s*:|locale === "ru"/.test(code) &&
        /[А-Яа-я]/.test(code),
      slug,
      "missing EN/RU docs",
    )
    check(code.includes("preview"), slug, "missing docs preview")
    for (const tag of ["CodeInstall", "UsageCode"]) {
      check(
        new RegExp("<" + tag + '\\s+slug="' + slug + '"').test(code),
        slug,
        "missing " + tag + " for this slug",
      )
    }
    if (!oldCards.has(slug) || existsSync(root + "/card-preview.tsx")) {
      check(
        existsSync(root + "/card-preview.tsx") &&
          cards.includes(root + "/card-preview") &&
          cardList.includes(JSON.stringify(slug)),
        slug,
        "missing catalog card or stale generate-card-previews output",
      )
    }
    check(
      snippets[slug]?.docs === "/docs/components/" + slug &&
        snippets[slug].html.trim() &&
        snippets[slug].css.trim(),
      slug,
      "missing standalone HTML + CSS",
    )
    if (slug === "switch")
      check(
        snippets[slug]?.module?.tsx && snippets[slug]?.module?.css,
        slug,
        "missing inline CSS Module",
      )
    else {
      check(Object.hasOwn(examples, slug), slug, "missing scripts/css-module-examples.mjs entry")
      if (!draft || draftSlug === slug)
        for (const ext of ["pen.json", "preview.html", "preview.js"])
          check(existsSync(dir + css + "." + ext), slug, "missing " + dir + css + "." + ext)
    }
  }

  const links = new Map()
  for (const [slug, snippet] of Object.entries(snippets)) {
    if (pending.has(slug) && !main.has(slug)) {
      check(!Object.hasOwn(pens, slug), slug, "draft should not have a public Pen")
      continue
    }
    const pen = pens[slug]
    if (!isGoosePen(pen?.url)) {
      issues.push(slug + ": missing public GooseLabs Pen in review/codepen.json")
      continue
    }
    check(!links.has(pen.url), slug, "duplicate Pen with " + links.get(pen.url))
    links.set(pen.url, slug)
    check(
      pen.sha256 === fingerprint(slug, pen.url, snippet),
      slug,
      "CodePen out of date, recheck saved HTML/CSS/JS with pnpm codepen:verify",
    )
  }
  for (const slug of Object.keys(pens))
    check(Object.hasOwn(snippets, slug), slug, "Pen without HTML export")
  return issues
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const args = process.argv.slice(2)
  if (args.length && (args.length !== 2 || args[0] !== "--draft" || !/^[a-z0-9-]+$/.test(args[1])))
    throw new Error("Usage: pnpm check:components [--draft slug]")
  const catalog = loadCatalog()
  const issues = checkCatalog(catalog, args[1])
  if (issues.length) {
    console.error(issues.join("\n"))
    process.exitCode = 1
  } else
    console.log(
      "Component checks passed for",
      catalog.nav.length,
      "catalog entries and",
      Object.keys(catalog.pens).length,
      "verified CodePen records",
    )
}
