/**
 * Документация для языковых моделей по предложению llmstxt.org:
 * - /llms.txt — оглавление со ссылками на Markdown-версии страниц;
 * - /llms-full.txt — все страницы одним файлом;
 * - /docs/{components|effects|hooks}/<slug>.md — одна страница: описание, установка, исходники
 *   из реестра (public/r/<slug>.json), React + CSS Modules и самостоятельная HTML-версия, если они есть.
 * Всё собирается при сборке (force-static). В список попадает то же, что видно на проде:
 * без черновиков, «скоро» и компонентов, не принятых на ревью (как в proxy.ts).
 */
import { existsSync, readFileSync } from "node:fs"
import { join } from "node:path"
import { HTML_SNIPPETS } from "@/components/docs/html-snippets.generated"
import {
  docsNavigation,
  filterDraftItems,
  type NavItem,
  navTitle,
} from "@/lib/config/docs-navigation"
import decisions from "@/review/decisions.json"

export const SITE = "https://gooseui.pro"
export const KINDS = ["components", "effects", "hooks"] as const
export type Kind = (typeof KINDS)[number]

const fence = (lang: string, code: string) =>
  `\`\`\`${lang}\n${code.trimEnd()}\n\`\`\``

function published(item: NavItem) {
  if (item.isComingSoon) return false
  if (process.env.NODE_ENV !== "production") return true
  return (
    (decisions.items as Record<string, { status: string }>)[item.slug]
      ?.status === "accepted"
  )
}

export function llmsItems() {
  return filterDraftItems(docsNavigation)
    .filter((s) => (KINDS as readonly string[]).includes(s.slug))
    .map((s) => ({
      kind: s.slug as Kind,
      title: s.title.en,
      items: s.items.filter(published),
    }))
}

export function findItem(kind: string, slug: string) {
  return llmsItems()
    .find((s) => s.kind === kind)
    ?.items.find((i) => i.slug === slug)
}

type RegistryFile = { path: string; content?: string; target?: string }
function registryItem(name: string): {
  files: RegistryFile[]
  dependencies?: string[]
  registryDependencies?: string[]
} | null {
  const p = join(process.cwd(), "public/r", `${name}.json`)
  return existsSync(p) ? JSON.parse(readFileSync(p, "utf8")) : null
}

const lang = (path: string) => path.split(".").pop() ?? ""
const fileName = (f: RegistryFile) =>
  f.target ?? f.path.replace(/^registry\/gooseui\//, "components/")

/** Markdown одной страницы документации. */
export function pageMarkdown(kind: Kind, item: NavItem) {
  const title = navTitle(item, "en")
  const out = [`# ${title}`]
  if (item.description?.en) out.push(`> ${item.description.en}`)
  out.push(`Docs: ${SITE}${item.href}`)

  const reg = registryItem(item.slug)
  if (reg) {
    out.push(
      `## Installation (React + Tailwind CSS v4, shadcn CLI)`,
      fence("bash", `npx shadcn@latest add @gooseui/${item.slug}`),
    )
    const deps = reg.dependencies?.length
      ? `npm dependencies: ${reg.dependencies.join(", ")}.`
      : ""
    const regDeps = reg.registryDependencies?.length
      ? `Registry dependencies: ${reg.registryDependencies.join(", ")}.`
      : ""
    if (deps || regDeps) out.push([deps, regDeps].filter(Boolean).join(" "))
    out.push(`## Source`)
    for (const f of reg.files)
      if (f.content)
        out.push(`### ${fileName(f)}`, fence(lang(f.path), f.content))
  }

  const mod = registryItem(`${item.slug}-css`)
  if (mod) {
    out.push(
      `## React + CSS Modules`,
      fence("bash", `npx shadcn@latest add @gooseui/${item.slug}-css`),
    )
    for (const f of mod.files)
      if (f.content)
        out.push(`### ${fileName(f)}`, fence(lang(f.path), f.content))
  }

  // Hooks have no markup. Components and effects share one HTML format: standalone
  // HTML + CSS (+ vanilla JS where needed), the same text as "Copy everything" in the docs.
  const html = kind === "hooks" ? undefined : HTML_SNIPPETS[item.slug]
  if (html) {
    out.push(
      `## HTML + CSS${html.js ? " + JS" : ""} (standalone)`,
      'No Tailwind, no framework, no build step. The CSS includes the GooseUI color tokens and the dark theme (`class="dark"` on `<html>`).',
      fence("html", html.html),
      fence("css", html.css),
    )
    if (html.js) out.push(fence("js", html.js))
  }
  return `${out.join("\n\n")}\n`
}

const INTRO = `# GooseUI

> GooseUI is a component library for React, Next.js and plain HTML built on modern CSS: native HTML state (\`<details>\`, \`<dialog>\`, \`popover\`, \`:has()\`), scroll-driven animations, View Transitions, anchor positioning and OKLCH colors. Components are React Server Components by default; when a script is unavoidable it lives in a small \`*.client.tsx\` island, with no Radix or Motion. Components install with the shadcn CLI (\`npx shadcn@latest add @gooseui/<name>\`) and use the shadcn color tokens, so they fit any shadcn/ui project. Some components also ship as React + CSS Modules, and many as standalone HTML + CSS (vanilla JS only where needed) with no Tailwind and no framework.

- Build a complete site with the GooseUI skill: ${SITE}/gooseui.md
- GooseUI MCP server (Streamable HTTP): ${SITE}/api/mcp
- Setup instructions for agents: ${SITE}/setup.md
- Installation: ${SITE}/docs/installation
- CLI: ${SITE}/docs/cli
- Plain HTML with Vite, step by step: ${SITE}/docs/frameworks/html-vite
- Color tokens for the HTML versions (light and dark): ${SITE}/tokens.css
- Registry index (shadcn format): ${SITE}/r/registry.json
- Everything in one file: ${SITE}/llms-full.txt`

/** /llms.txt: оглавление со ссылками на .md-версии. */
export function llmsIndex() {
  const out = [INTRO]
  for (const s of llmsItems()) {
    out.push(
      `## ${s.title}`,
      s.items
        .map(
          (i) =>
            `- [${navTitle(i, "en")}](${SITE}${i.href}.md)${i.description?.en ? `: ${i.description.en}` : ""}`,
        )
        .join("\n"),
    )
  }
  return `${out.join("\n\n")}\n`
}

/** /llms-full.txt: все страницы подряд. */
export function llmsFull() {
  const pages = llmsItems().flatMap((s) =>
    s.items.map((i) => pageMarkdown(s.kind, i)),
  )
  return `${INTRO}\n\n---\n\n${pages.join("\n---\n\n")}`
}
