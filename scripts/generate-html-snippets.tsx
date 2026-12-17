/**
 * HTML-версии компонентов для вкладки «HTML» в Usage (пилот, docs/backlog/ideas/vanilla-js-copy-paste.md).
 * Берёт тот же пример, что в Usage на React, рендерит его в статическую разметку и пишет
 * components/docs/html-snippets.generated.ts. Разметку руками не поддерживаем: поменялся компонент —
 * перезапусти `pnpm html:build`.
 *
 * Стили из <style href precedence> переносятся в отдельный блок CSS, классы Tailwind остаются
 * в разметке: у пользователя должны быть Tailwind v4 и токены GooseUI (shadcn).
 *
 * Вариант «без Tailwind» (`plainCss`): та же разметка, а нужные ей утилиты Tailwind заранее
 * собраны компилятором Tailwind в обычный CSS (без вложенности и @layer) вместе с токенами.
 */
import { existsSync, readFileSync, writeFileSync } from "node:fs"
import { createRequire } from "node:module"
import { resolve } from "node:path"
import { createElement as h, type ReactElement } from "react"
import { renderToStaticMarkup } from "react-dom/server"

import { DetailsAccordion } from "@/registry/gooseui/ui/details-accordion"
import { Hint } from "@/registry/gooseui/ui/hint"
import { Marquee } from "@/registry/gooseui/ui/marquee"
import { Switch } from "@/registry/gooseui/ui/switch"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/registry/gooseui/ui/tabs"

type Snippet = {
  html: string
  css: string
  js?: string
  plainCss: string
  /** React + CSS-модуль из registry/gooseui/css/<slug>/, если он уже есть. */
  module?: { tsx: string; css: string }
}

// @tailwindcss/node стоит зависимостью @tailwindcss/postcss, своей зависимостью его не заводим.
const twNode = createRequire(createRequire(__filename).resolve("@tailwindcss/postcss"))(
  "@tailwindcss/node",
) as {
  compile: (css: string, opts: { base: string; onDependency: (path: string) => void }) => Promise<{ build: (candidates: string[]) => string }>
  optimize: (css: string, opts: { minify: boolean }) => { code: string }
}

const GLOBALS = readFileSync(resolve(process.cwd(), "app/globals.css"), "utf8")
const block = (start: string) => {
  const i = GLOBALS.indexOf(start)
  let depth = 0
  for (let j = GLOBALS.indexOf("{", i); j < GLOBALS.length; j++) {
    if (GLOBALS[j] === "{") depth++
    else if (GLOBALS[j] === "}" && --depth === 0) return GLOBALS.slice(i, j + 1)
  }
  throw new Error(`нет блока ${start} в globals.css`)
}
/** Токены GooseUI: @theme связывает утилиты с переменными, :root и .dark задают цвета. */
const TOKENS = ["@custom-variant dark (&:is(.dark *));", block("@theme inline {"), block("\n:root {").trim(), block("\n.dark {").trim()].join("\n\n")

/** Обычный CSS для классов из разметки: компилятор Tailwind, потом Lightning CSS без вложенности. */
async function plainCss(html: string, own: string) {
  const classes = new Set<string>()
  for (const m of html.matchAll(/class="([^"]*)"/g)) for (const c of m[1].split(/\s+/)) if (c) classes.add(c)
  const input = `@import "tailwindcss/theme.css";\n@import "tailwindcss/utilities.css";\n${TOKENS}`
  const compiler = await twNode.compile(input, { base: process.cwd(), onDependency: () => {} })
  const built = twNode.optimize(compiler.build([...classes]), { minify: false }).code
  return [PREFLIGHT, built.trim(), own].filter(Boolean).join("\n\n")
}

/**
 * Часть preflight Tailwind, на которую опирается разметка. Без сброса кнопок и полей кнопка берёт системный
 * шрифт и серый фон: Arial 13 px в Chrome, 11 px в Safari (проверено 17.12.2026 на примере Hint).
 * Заголовки, списки и ссылки не трогаем: CSS ставят в чужой сайт целиком.
 */
const PREFLIGHT = `/* Без Tailwind: часть его preflight, на которую опирается разметка. */
*, ::before, ::after { box-sizing: border-box; border: 0 solid; }

/* Кнопки и поля берут шрифт и цвет страницы, без системного фона. :where() не перебивает ваши стили. */
:where(button, input, select, optgroup, textarea), ::file-selector-button {
  font: inherit;
  font-feature-settings: inherit;
  font-variation-settings: inherit;
  letter-spacing: inherit;
  color: inherit;
  border-radius: 0;
  background-color: transparent;
  opacity: 1;
}
:where(button, input:where([type="button"], [type="reset"], [type="submit"])), ::file-selector-button { appearance: button; }
::placeholder { opacity: 1; }

/* hidden прячет элемент, даже если у него класс с display. */
[hidden]:where(:not([hidden="until-found"])) { display: none !important; }`

/** Логотипы для примера Marquee: выдуманные марки из демо, SVG прямо в разметке, чтобы копия работала без файлов. */
const BRANDS = [
  { name: "Orbitly", shape: h("circle", { cx: 12, cy: 12, r: 9 }) },
  { name: "Squarely", shape: h("rect", { x: 3, y: 3, width: 18, height: 18, rx: 4 }) },
  { name: "Trigon", shape: h("path", { d: "M12 3 L21 20 H3 Z" }) },
]

/** То же, что useEffect в hint.tsx, для страницы без React. Держать в согласии с ним. */
const HINT_JS = `// GooseUI Hint. Кнопкам и ссылкам в браузере с interestfor скрипт не нужен.
for (const node of document.querySelectorAll("[data-goose-hint-root]")) {
  const bubble = node.querySelector("[data-goose-hint]")
  const target = node.querySelector(":scope > :not([data-goose-hint])")
  if (!bubble || !target) continue
  const delay = parseInt(getComputedStyle(node).getPropertyValue("--goose-hint-delay")) || 500

  // 1. Браузер открывает подсказку сам.
  if (CSS.supports("interest-delay", "0s") && target.matches("button, a[href], area")) continue

  // 2. Popover API и якорное позиционирование: открываем popover сами.
  if (typeof bubble.showPopover === "function" && CSS.supports("anchor-name", "--a")) {
    node.setAttribute("data-mode", "popover")
    let timer
    const show = () => {
      clearTimeout(timer)
      timer = setTimeout(() => { if (!bubble.matches(":popover-open")) bubble.showPopover() }, delay)
    }
    const hide = () => {
      clearTimeout(timer)
      if (bubble.matches(":popover-open")) bubble.hidePopover()
    }
    target.addEventListener("pointerenter", (e) => { if (e.pointerType !== "touch") show() })
    target.addEventListener("pointerleave", hide)
    target.addEventListener("focus", () => { if (target.matches(":focus-visible")) show() })
    target.addEventListener("blur", hide)
    document.addEventListener("keydown", (e) => { if (e.key === "Escape") hide() })
    continue
  }

  // 3. Только CSS (:hover, :focus-visible). Скрипт лишь закрывает подсказку по Escape.
  const reset = () => node.removeAttribute("data-dismissed")
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && (node.matches(":hover") || node.matches(":has(:focus-visible)")))
      node.setAttribute("data-dismissed", "")
  })
  node.addEventListener("pointerleave", reset)
  node.addEventListener("focusout", reset)
}`

/** Tabs в React держит активную вкладку в состоянии; без React это делает скрипт. */
const TABS_JS = `// GooseUI Tabs: переключает data-state у вкладок и hidden у панелей.
for (const tabs of document.querySelectorAll('[data-slot="tabs"]')) {
  tabs.addEventListener("change", (e) => {
    const input = e.target
    if (!(input instanceof HTMLInputElement) || input.type !== "radio") return
    for (const label of tabs.querySelectorAll('[data-slot="tabs-trigger"]')) {
      label.dataset.state = label.contains(input) ? "active" : "inactive"
    }
    for (const panel of tabs.querySelectorAll('[data-slot="tabs-content"]')) {
      panel.hidden = panel.dataset.value !== input.value
    }
  })
}`

const tabsExample = (active: string) =>
  h(Tabs, { defaultValue: active },
    h(TabsList, { "aria-label": "Account settings" },
      h(TabsTrigger, { value: "profile" }, "Profile"),
      h(TabsTrigger, { value: "password" }, "Password")),
    h(TabsContent, { value: "profile", "data-value": "profile" } as object as { value: string }, "Profile settings"),
    h(TabsContent, { value: "password", "data-value": "password" } as object as { value: string }, "Password settings"))

/** Разметка Tabs со всеми панелями: неактивные с hidden. */
function tabsMarkup() {
  const panel = (html: string) => html.match(/<div data-slot="tabs-content"[\s\S]*?<\/div>/)![0]
  const first = renderToStaticMarkup(tabsExample("profile"))
  const second = panel(renderToStaticMarkup(tabsExample("password"))).replace("<div ", "<div hidden ")
  return first.replace(panel(first), panel(first) + second)
}

const EXAMPLES: Record<string, { el: ReactElement; js?: string }> = {
  switch: {
    el: h("div", { className: "flex items-center gap-2" },
      h(Switch, { id: "airplane", name: "airplane", defaultChecked: true }),
      h("label", { htmlFor: "airplane", className: "text-sm font-medium" }, "Airplane mode")),
  },
  "details-accordion": {
    el: h(DetailsAccordion, {
      items: [
        { title: "How long does delivery take?", content: "Next day within the city." },
        { title: "Can I return an item?", content: "Yes, within 14 days." },
      ],
    }),
  },
  marquee: {
    el: h(Marquee, { duration: 20, pauseOnHover: true },
      ...BRANDS.map(({ name, shape }) =>
        h("span", { key: name, className: "flex items-center gap-2 text-lg font-semibold text-muted-foreground" },
          h("svg", { viewBox: "0 0 24 24", className: "size-6 fill-current", "aria-hidden": "true" }, shape),
          name))),
  },
  tabs: { el: tabsExample("profile"), js: TABS_JS },
  hint: {
    el: h(Hint, {
      content: "Copy",
      children: h("button", { type: "button", "aria-label": "Copy", className: "rounded-md border p-2" }, "Copy"),
    }),
    js: HINT_JS,
  },
}

/** Чистит то, что React добавляет для себя: preload картинок, пустые заглушки, id вида _R_0_. */
function tidy(html: string, slug: string) {
  return html
    .replace(/<link rel="preload"[^>]*>/g, "")
    .replace(/<span hidden=""><\/span>/g, "")
    .replace(/_R_[a-zA-Z0-9]*_/g, slug === "hint" ? "copy" : slug === "tabs" ? "tabs-1" : "1")
    .replace(/="([^"]*)"/g, (_, v: string) => `="${v.replaceAll("&amp;", "&").replaceAll("&#x27;", "'")}"`)
}

/** Вынимает все <style>…</style> в отдельный CSS, без повторов. */
function splitStyles(markup: string) {
  const css: string[] = []
  const html = markup.replace(/<style[^>]*>([\s\S]*?)<\/style>/g, (_, body: string) => {
    const t = dedent(body)
    if (!css.includes(t)) css.push(t)
    return ""
  })
  return { html, css: css.join("\n\n") }
}

function dedent(s: string) {
  const lines = s.replace(/^\n+|\s+$/g, "").split("\n")
  const pad = Math.min(...lines.filter((l) => l.trim()).map((l) => l.match(/^ */)![0].length))
  return lines.map((l) => l.slice(pad)).join("\n")
}

const VOID = new Set(["area", "br", "col", "embed", "hr", "img", "input", "link", "meta", "source", "wbr"])

/** Простое форматирование: блочные теги с новой строки, отступ два пробела. */
function pretty(html: string) {
  const tokens = html.match(/<[^>]+>|[^<]+/g) ?? []
  const out: string[] = []
  let depth = 0
  let line = ""
  const flush = () => {
    if (line.trim()) out.push("  ".repeat(depth) + line.trim())
    line = ""
  }
  for (let i = 0; i < tokens.length; i++) {
    const t = tokens[i]
    const m = t.match(/^<\/?([a-zA-Z0-9-]+)/)
    const tag = m?.[1]?.toLowerCase()
    if (!tag) {
      line += t
      continue
    }
    const closing = t.startsWith("</")
    // Пустой элемент или элемент с одним текстом — одной строкой: <rect …></rect>, <b>текст</b>
    if (!closing && !VOID.has(tag) && tokens[i + 1] === `</${tag}>`) {
      flush()
      out.push("  ".repeat(depth) + t + tokens[i + 1])
      i += 1
      continue
    }
    if (!closing && !VOID.has(tag) && tokens[i + 2] === `</${tag}>` && !tokens[i + 1].startsWith("<")) {
      flush()
      out.push("  ".repeat(depth) + t + tokens[i + 1].trim() + tokens[i + 2])
      i += 2
      continue
    }
    if (closing) {
      flush()
      depth = Math.max(0, depth - 1)
      out.push("  ".repeat(depth) + t)
    } else {
      flush()
      out.push("  ".repeat(depth) + t)
      if (!VOID.has(tag) && !t.endsWith("/>")) depth++
    }
  }
  flush()
  return out.join("\n")
}

function moduleSources(slug: string) {
  const dir = resolve(process.cwd(), `registry/gooseui/css/${slug}`)
  if (!existsSync(dir)) return {}
  const read = (f: string) => readFileSync(`${dir}/${f}`, "utf8")
  return { module: { tsx: read(`${slug}.tsx`), css: read(`${slug}.module.css`) } }
}

async function main() {
const snippets: Record<string, Snippet> = {}
for (const [slug, { el, js }] of Object.entries(EXAMPLES)) {
  const { html, css } = splitStyles(tidy(slug === "tabs" ? tabsMarkup() : renderToStaticMarkup(el), slug))
  snippets[slug] = { html: pretty(html), css, ...(js ? { js } : {}), plainCss: await plainCss(html, css), ...moduleSources(slug) }
}

const out = resolve(process.cwd(), "components/docs/html-snippets.generated.ts")
writeFileSync(
  out,
  `// Сгенерировано scripts/generate-html-snippets.tsx (pnpm html:build). Руками не править.\n` +
    `export const HTML_SNIPPETS: Record<string, { html: string; css: string; js?: string; plainCss: string; module?: { tsx: string; css: string } }> = ${JSON.stringify(snippets, null, 2)}\n`,
)
console.log(`html-snippets: ${Object.keys(snippets).join(", ")} → ${out}`)
}

main()
