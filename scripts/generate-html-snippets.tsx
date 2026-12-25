/**
 * HTML-версии компонентов и эффектов для формата «HTML» в документации, CodePen и llms.txt.
 * Пишет components/docs/html-snippets.generated.ts и public/tokens.css (цвета всех HTML-версий одним
 * файлом, гайд /docs/frameworks/html-vite). `pnpm html:check` (в CI) падает, если они устарели.
 *
 * HTML-формат один: самостоятельные HTML + CSS + (если без него никак) vanilla JS. Источник —
 * только scripts/html-plain/<slug>.html, <slug>.css и необязательный <slug>.js, написанные руками:
 * классы по смыслу с префиксом goose-, rem, токены темы, тёмная тема через .dark на <html>.
 * React здесь не рендерится, Tailwind не нужен ни при сборке, ни у того, кто копирует.
 *
 * Скрипт добавляет к CSS только те токены темы из app/globals.css, которые пример реально читает,
 * и проверяет исходники (lintPlain в scripts/plain-css.ts). Для опубликованных React + CSS Modules
 * без примера в css-module-examples.mjs (Switch) рядом кладёт их исходники из registry/gooseui/css/<slug>/;
 * остальные модули документация берёт из public/r (build-css-pens.mjs).
 */
import { existsSync, readdirSync, readFileSync, writeFileSync } from "node:fs"
import { resolve } from "node:path"
import type { HtmlSnippet } from "@/components/docs/html-snippet"
import registry from "@/registry.json"
import { examples } from "./css-module-examples.mjs"
import { lintPlain, PLAIN_DIR, plainSource, themeTokens, undefinedTokens } from "./plain-css"

const GLOBALS = readFileSync(resolve(process.cwd(), "app/globals.css"), "utf8")
const published = new Set(registry.items.map(({ name }) => name))

const TOKENS_NOTE = `GooseUI colors for the HTML versions of the components. Light theme in :root, dark theme in .dark (class="dark" on <html>).
   Import this file after the CSS of the components: https://gooseui.pro/docs/frameworks/html-vite`

/** Слаги экспортов: по одному на пару <slug>.html + <slug>.css. Лишний файл без пары — ошибка. */
function exportSlugs() {
  const files = readdirSync(PLAIN_DIR)
  const slugs = files.filter((f) => f.endsWith(".html")).map((f) => f.slice(0, -5)).sort()
  const problems: string[] = []
  for (const f of files) {
    const m = f.match(/^(.+)\.(html|css|js)$/)
    if (!m) problems.push(`${f}: в scripts/html-plain только <slug>.html, .css и .js`)
    else if (!slugs.includes(m[1])) problems.push(`${f}: нет ${m[1]}.html`)
  }
  for (const slug of slugs) if (!files.includes(`${slug}.css`)) problems.push(`${slug}: нет ${slug}.css`)
  return { slugs, problems }
}

function moduleSources(slug: string) {
  // The generated snippets ship to production. Local CSS drafts stay in r-drafts.
  if (!published.has(`${slug}-css`)) return {}
  // Modules with an example in css-module-examples.mjs come to the docs with their own
  // preview, CodePen and every registry file (public/r/<slug>-css.pen.json, usage-code.tsx).
  // Only a module without one (Switch) keeps this single tsx + module.css form.
  if (slug in examples) return {}
  const dir = resolve(process.cwd(), `registry/gooseui/css/${slug}`)
  if (!existsSync(dir)) return {}
  const read = (f: string) => readFileSync(`${dir}/${f}`, "utf8")
  return { module: { tsx: read(`${slug}.tsx`), css: read(`${slug}.module.css`) } }
}

/** Путь страницы документации: эффекты живут в /docs/effects, остальное в /docs/components. */
function docsPath(slug: string) {
  const page = (kind: string) => resolve(process.cwd(), `app/[locale]/(docs)/docs/${kind}/${slug}/page.tsx`)
  if (existsSync(page("effects"))) return `/docs/effects/${slug}`
  if (existsSync(page("components"))) return `/docs/components/${slug}`
  throw new Error(`${slug}: нет страницы документации ни в components, ни в effects`)
}

/** Скопированный пример должен работать в чужом проекте: ссылки от корня сайта там не откроются. */
function portabilityProblems(html: string, js = "") {
  const problems: string[] = []
  const local = html.match(/\s(?:src|poster|srcset)="\/(?!\/)[^"]*"/)
  if (local) problems.push(`файл от корня сайта ${local[0].trim()}: у того, кто скопирует, его нет`)
  if (/<script\b[^>]*\bsrc=|<link\b[^>]*rel="stylesheet"/.test(html)) problems.push("внешний скрипт или стиль в разметке")
  if (/\bimport\s*[\s{*(]|\brequire\(/.test(js)) problems.push("import/require в скрипте: HTML-версия без сборки и зависимостей")
  return problems
}

function main() {
  const { slugs, problems } = exportSlugs()
  const snippets: Record<string, HtmlSnippet> = {}
  const allSources: string[] = []
  for (const slug of slugs) {
    const source = plainSource(slug)
    const issues = [...lintPlain(slug, source), ...portabilityProblems(source.html, source.js)]
    // Tokens can be referenced from inline styles in the markup and from the script
    // (chart series colours), not only from the stylesheet. --background and
    // --foreground are always included: the page around the export (CodePen body,
    // docs preview) paints with them, otherwise the dark theme sits on a light canvas.
    const tokenSources = `var(--background) var(--foreground)\n${source.css}\n${source.html}\n${source.js ?? ""}`
    const css = `${themeTokens(GLOBALS, tokenSources)}\n\n${source.css}`
    allSources.push(tokenSources)
    issues.push(...undefinedTokens(css, source))
    problems.push(...issues.map((p) => `${slug}: ${p}`))
    snippets[slug] = {
      html: source.html,
      css,
      ...(source.js ? { js: source.js } : {}),
      docs: docsPath(slug),
      ...moduleSources(slug),
    }
  }

  if (problems.length) {
    console.error(`scripts/html-plain: ${problems.length} problem(s)\n${problems.join("\n")}`)
    process.exit(1)
  }

  const snippetsText =
    `// Сгенерировано scripts/generate-html-snippets.tsx (pnpm html:build) из scripts/html-plain. Руками не править.\n` +
    `import type { HtmlSnippet } from "./html-snippet"\n\n` +
    `export const HTML_SNIPPETS: Record<string, HtmlSnippet> = ${JSON.stringify(snippets, null, 2)}\n`
  const outputs = {
    "components/docs/html-snippets.generated.ts": snippetsText,
    "public/tokens.css": `${themeTokens(GLOBALS, allSources.join("\n"), TOKENS_NOTE)}\n`,
  }

  if (process.argv.includes("--check")) {
    const stale = Object.entries(outputs).filter(([file, text]) => {
      const path = resolve(process.cwd(), file)
      return !existsSync(path) || readFileSync(path, "utf8") !== text
    })
    if (stale.length) {
      console.error(`${stale.map(([file]) => file).join(", ")}: устарело, поменялся scripts/html-plain, токены или модуль. Запусти pnpm html:build и закоммить результат.`)
      process.exit(1)
    }
    console.log(`html-snippets и tokens.css: актуальны (${slugs.length})`)
    return
  }
  for (const [file, text] of Object.entries(outputs)) writeFileSync(resolve(process.cwd(), file), text)
  console.log(`html-snippets: ${slugs.length} → ${Object.keys(outputs).join(", ")}`)
}

main()
