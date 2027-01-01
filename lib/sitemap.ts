import { PUBLISHED_BLOCKS } from "@/lib/config/blocks-registry"
import {
  docsNavigation,
  filterDraftItems,
  type NavItem,
} from "@/lib/config/docs-navigation"

export const BASE_URL = "https://gooseui.pro"

/** Sections whose items and catalog pages go into the sitemap */
const ITEM_SECTIONS = ["components", "effects", "hooks"]

type ChangeFrequency = "weekly" | "monthly"

type SitemapEntry = {
  /** Path without a locale prefix, "" for the home page */
  path: string
  changeFrequency: ChangeFrequency
  priority: number
}

/**
 * Sitemap files in the order they appear in the index.
 * registry.directory reads at most three nested sitemaps and puts those with
 * "components" in the name first, so the Russian pages go fourth: otherwise
 * `/docs/components/button` and `/ru/docs/components/button` share the last
 * segment and the catalog drops the Preview link for both.
 */
export const SITEMAP_FILES = [
  { slug: "components", fileName: "sitemap-components.xml" },
  { slug: "effects", fileName: "sitemap-effects.xml" },
  { slug: "pages", fileName: "sitemap-pages.xml" },
  { slug: "ru", fileName: "sitemap-ru.xml" },
] as const

export type SitemapSlug = (typeof SITEMAP_FILES)[number]["slug"]

/** Pages once per language-neutral path: static, catalogs, items, blocks */
function collectEntries(): SitemapEntry[] {
  const entries: SitemapEntry[] = [
    { path: "", changeFrequency: "weekly", priority: 1 },
    { path: "/docs/installation", changeFrequency: "monthly", priority: 0.9 },
    { path: "/docs/starter", changeFrequency: "monthly", priority: 0.8 },
    { path: "/docs/core", changeFrequency: "monthly", priority: 0.8 },
    { path: "/docs/checks", changeFrequency: "monthly", priority: 0.8 },
    { path: "/docs/ai-skills", changeFrequency: "monthly", priority: 0.8 },
    { path: "/docs/cli", changeFrequency: "monthly", priority: 0.7 },
    {
      path: "/docs/frameworks/html-vite",
      changeFrequency: "monthly",
      priority: 0.7,
    },
    { path: "/docs/blocks", changeFrequency: "weekly", priority: 0.8 },
  ]

  // Catalog pages and their items: drafts and "coming soon" stay out
  const sections = filterDraftItems(docsNavigation).filter((section) =>
    ITEM_SECTIONS.includes(section.slug),
  )
  for (const section of docsNavigation) {
    if (!ITEM_SECTIONS.includes(section.slug) || !section.href) continue
    entries.push({
      path: section.href,
      changeFrequency: "weekly",
      priority: section.slug === "components" ? 0.9 : 0.7,
    })
  }
  for (const section of sections) {
    for (const item of section.items) {
      if ((item as NavItem).isComingSoon) continue
      entries.push({
        path: item.href,
        changeFrequency: "weekly",
        priority: 0.8,
      })
    }
  }

  for (const category of new Set(PUBLISHED_BLOCKS.map((b) => b.category))) {
    entries.push({
      path: `/docs/blocks/${category}`,
      changeFrequency: "weekly",
      priority: 0.7,
    })
  }
  for (const block of PUBLISHED_BLOCKS) {
    entries.push({
      path: `/docs/blocks/${block.category}/${block.slug}`,
      changeFrequency: "monthly",
      priority: 0.6,
    })
  }

  return entries
}

function isUnder(path: string, section: string) {
  const prefix = `/docs/${section}`
  return path === prefix || path.startsWith(`${prefix}/`)
}

function englishGroup(path: string): Exclude<SitemapSlug, "ru"> {
  if (isUnder(path, "components")) return "components"
  if (isUnder(path, "effects") || isUnder(path, "hooks")) return "effects"
  return "pages"
}

const escapeXml = (value: string) =>
  value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;")

/** Page URLs of one sitemap file, each with hreflang alternates for en and ru */
function renderUrlset(slug: SitemapSlug, lastModified: Date): string {
  const lastmod = lastModified.toISOString()
  const urls = collectEntries()
    .filter((entry) => slug === "ru" || englishGroup(entry.path) === slug)
    .map((entry) => {
      const en = `${BASE_URL}${entry.path}`
      const ru = `${BASE_URL}/ru${entry.path}`
      return [
        "<url>",
        `<loc>${escapeXml(slug === "ru" ? ru : en)}</loc>`,
        `<xhtml:link rel="alternate" hreflang="en" href="${escapeXml(en)}" />`,
        `<xhtml:link rel="alternate" hreflang="ru" href="${escapeXml(ru)}" />`,
        `<lastmod>${lastmod}</lastmod>`,
        `<changefreq>${entry.changeFrequency}</changefreq>`,
        `<priority>${entry.priority}</priority>`,
        "</url>",
      ].join("\n")
    })

  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">',
    ...urls,
    "</urlset>",
    "",
  ].join("\n")
}

/** Index of the sitemap files: this is what /sitemap.xml serves */
function renderIndex(lastModified: Date): string {
  const lastmod = lastModified.toISOString()
  const items = SITEMAP_FILES.map((file) =>
    [
      "<sitemap>",
      `<loc>${BASE_URL}/${file.fileName}</loc>`,
      `<lastmod>${lastmod}</lastmod>`,
      "</sitemap>",
    ].join("\n"),
  )

  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ...items,
    "</sitemapindex>",
    "",
  ].join("\n")
}

const XML_HEADERS = { "Content-Type": "application/xml; charset=utf-8" }

/** Route handler response for one sitemap file; the routes are prerendered */
export function sitemapResponse(slug: SitemapSlug): Response {
  return new Response(renderUrlset(slug, new Date()), { headers: XML_HEADERS })
}

export function sitemapIndexResponse(): Response {
  return new Response(renderIndex(new Date()), { headers: XML_HEADERS })
}
