/**
 * HTML-версии компонентов для вкладки «HTML» в Usage (docs/backlog/ideas/vanilla-js-copy-paste.md).
 * Берёт пример, рендерит его в статическую разметку и пишет components/docs/html-snippets.generated.ts.
 * Разметку руками не поддерживаем: поменялся компонент — перезапусти `pnpm html:build`.
 * `pnpm html:check` (в CI) падает, если сгенерированный файл устарел.
 *
 * Примеры: scripts/html-examples/<slug>.tsx — тот же пример, что в Usage на странице документации,
 * как обычный React-компонент (export default). Скрипт, если без него компонент не работает, — export const js.
 * Пять пилотных компонентов (Switch, Details Accordion, Marquee, Tabs, Hint) описаны ниже в EXAMPLES.
 *
 * Стили из <style href precedence> переносятся в отдельный блок CSS, классы Tailwind остаются
 * в разметке: у пользователя должны быть Tailwind v4 и токены GooseUI (shadcn).
 *
 * Вариант «без Tailwind» (`plainCss`): та же разметка, а нужные ей утилиты Tailwind заранее
 * собраны компилятором Tailwind в обычный CSS (без вложенности и @layer) вместе с токенами.
 */
import { existsSync, readdirSync, readFileSync, writeFileSync } from "node:fs"
import { createRequire } from "node:module"
import { resolve } from "node:path"
import type { HtmlSnippet } from "@/components/docs/html-snippet"
import { createElement as h, type ReactElement } from "react"
import { renderToStaticMarkup } from "react-dom/server"

import { DetailsAccordion } from "@/registry/gooseui/ui/details-accordion"
import { Hint } from "@/registry/gooseui/ui/hint"
import { Marquee } from "@/registry/gooseui/ui/marquee"
import { Switch } from "@/registry/gooseui/ui/switch"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/registry/gooseui/ui/tabs"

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
  // Свой CSS компонента лежит в @layer components: в чистом CSS это слой gooseui.components, он выше сбросов.
  const ownCss = own.replaceAll("@layer components", "@layer gooseui.components")
  return [PREFLIGHT, built.trim(), ownCss].filter(Boolean).join("\n\n")
}

/**
 * Часть preflight Tailwind, на которую опирается разметка: сброс отступов, заголовков, списков, кнопок и полей.
 * Без него, например, кнопка берёт системный шрифт и серый фон (Arial 13 px в Chrome, 11 px в Safari),
 * а абзацы и заголовки получают отступы браузера (проверено 17.12.2026 сравнением с Tailwind).
 * Комментарии внутри уходят пользователям (сниппеты, CodePen), поэтому на английском.
 * CSS ставят в чужой сайт целиком, поэтому правила действуют только внутри [data-gooseui] (метку ставит
 * markRoots), с нулевой специфичностью и в слое gooseui.reset. Порядок как в Tailwind: сброс ниже своего
 * CSS компонента (gooseui.components), утилиты без слоя выше обоих. Сайт вокруг не задет, его стили сильнее.
 */
const IN = ":where([data-gooseui], [data-gooseui] *)"
const PREFLIGHT = `/* No Tailwind needed: the part of its preflight this markup relies on.
   Applies only inside elements with data-gooseui and lives in the gooseui.reset layer,
   so component classes and styles win, and so do yours. */
@layer gooseui.reset, gooseui.components;
@layer gooseui.reset {
  ${IN}, ${IN}::before, ${IN}::after { box-sizing: border-box; margin: 0; padding: 0; border: 0 solid; }
  /* Border and focus outline colors from the tokens, as in the shadcn base styles. */
  ${IN}, ${IN}::before, ${IN}::after { border-color: var(--border); outline-color: color-mix(in oklab, var(--ring) 50%, transparent); }
  :where([data-gooseui]) { line-height: 1.5; }
  :where(h1, h2, h3, h4, h5, h6)${IN} { font-size: inherit; font-weight: inherit; }
  :where(ol, ul, menu)${IN} { list-style: none; }
  :where(a)${IN} { color: inherit; text-decoration: inherit; }
  :where(b, strong)${IN} { font-weight: bolder; }
  :where(code, kbd, samp, pre)${IN} { font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace; font-size: 1em; }
  :where(small)${IN} { font-size: 80%; }
  :where(table)${IN} { text-indent: 0; border-color: inherit; border-collapse: collapse; }
  :where(hr)${IN} { height: 0; color: inherit; border-top-width: 1px; }
  :where(img, svg, video, canvas, audio, iframe, embed, object)${IN} { display: block; vertical-align: middle; }
  :where(img, video)${IN} { max-width: 100%; height: auto; }
  :where(summary)${IN} { display: list-item; }

  /* Buttons and fields use the page font and color, without the system background. */
  :where(button, input, select, optgroup, textarea)${IN}, ${IN}::file-selector-button {
    font: inherit;
    font-feature-settings: inherit;
    font-variation-settings: inherit;
    letter-spacing: inherit;
    color: inherit;
    border-radius: 0;
    background-color: transparent;
    opacity: 1;
  }
  :where(button, input:where([type="button"], [type="reset"], [type="submit"]))${IN}, ${IN}::file-selector-button { appearance: button; }
  :where(textarea)${IN} { resize: vertical; }
  ${IN}::placeholder { opacity: 1; color: color-mix(in oklab, currentcolor 50%, transparent); }

  /* hidden hides an element even when a class sets display. */
  :where([hidden]:not([hidden="until-found"]))${IN} { display: none !important; }
}`

/** Ставит data-gooseui корневым элементам сниппета: внутри них действуют сбросы из PREFLIGHT. */
function markRoots(html: string) {
  let depth = 0
  return html.replace(/<(\/?)([a-zA-Z][a-zA-Z0-9-]*)([^>]*?)(\/?)>/g, (tag, close: string, name: string, rest: string, self: string) => {
    if (close) {
      depth--
      return tag
    }
    const root = depth === 0
    if (!self && !VOID.has(name.toLowerCase())) depth++
    return root ? `<${name} data-gooseui${rest}${self}>` : tag
  })
}

/** Логотипы для примера Marquee: выдуманные марки из демо, SVG прямо в разметке, чтобы копия работала без файлов. */
const BRANDS = [
  { name: "Orbitly", shape: h("circle", { cx: 12, cy: 12, r: 9 }) },
  { name: "Squarely", shape: h("rect", { x: 3, y: 3, width: 18, height: 18, rx: 4 }) },
  { name: "Trigon", shape: h("path", { d: "M12 3 L21 20 H3 Z" }) },
]

/** То же, что useEffect в hint.tsx, для страницы без React. Держать в согласии с ним. */
const HINT_JS = `// GooseUI Hint. Buttons and links need no script in browsers with interestfor.
for (const node of document.querySelectorAll("[data-goose-hint-root]")) {
  const bubble = node.querySelector("[data-goose-hint]")
  const target = node.querySelector(":scope > :not([data-goose-hint])")
  if (!bubble || !target) continue
  const delay = parseInt(getComputedStyle(node).getPropertyValue("--goose-hint-delay")) || 500

  // 1. The browser opens the hint by itself.
  if (CSS.supports("interest-delay", "0s") && target.matches("button, a[href], area")) continue

  // 2. Popover API and anchor positioning: the script opens the popover.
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

  // 3. CSS only (:hover, :focus-visible). The script just closes the hint on Escape.
  const reset = () => node.removeAttribute("data-dismissed")
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && (node.matches(":hover") || node.matches(":has(:focus-visible)")))
      node.setAttribute("data-dismissed", "")
  })
  node.addEventListener("pointerleave", reset)
  node.addEventListener("focusout", reset)
}`

/** Tabs в React держит активную вкладку в состоянии; без React это делает скрипт. */
const TABS_JS = `// GooseUI Tabs: switches data-state on the tabs and hidden on the panels.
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

/** id вида _R_0_ из useId → 1, 2, 3 по порядку: у разных элементов разные id, вывод стабилен. */
function readableId(slug: string) {
  const seen = new Map<string, string>()
  return (raw: string) => {
    if (!seen.has(raw)) {
      const n = seen.size + 1
      seen.set(raw, slug === "hint" ? "copy" : slug === "tabs" ? `tabs-${n}` : String(n))
    }
    return seen.get(raw)!
  }
}

/** Чистит то, что React добавляет для себя: preload картинок, пустые заглушки, id вида _R_0_. */
function tidy(html: string, slug: string) {
  return html
    .replace(/<link rel="preload"[^>]*>/g, "")
    .replace(/<span hidden=""><\/span>/g, "")
    .replace(/_R_[a-zA-Z0-9]*_/g, readableId(slug))
    .replace(/="([^"]*)"/g, (_, v: string) => `="${v.replaceAll("&amp;", "&").replaceAll("&#x27;", "'")}"`)
}

/**
 * React пишет > в атрибутах как &gt;, и класс has-[&gt;svg]:px-3 не находит ни Tailwind в проекте
 * (он читает исходный текст файла), ни наш plainCss. В кавычках атрибута > допустим, возвращаем его
 * в class последним шагом: markRoots и pretty режут теги по >.
 */
function unescapeClasses(html: string) {
  return html.replace(/ class="([^"]*)"/g, (_, v: string) => ` class="${v.replaceAll("&gt;", ">")}"`)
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

/** Примеры из scripts/html-examples: default — компонент-пример, js — скрипт, если нужен. */
function fileExamples() {
  const dir = resolve(process.cwd(), "scripts/html-examples")
  const load = createRequire(__filename)
  const out: Record<string, { el: ReactElement; js?: string }> = {}
  for (const f of readdirSync(dir).filter((f) => f.endsWith(".tsx")).sort()) {
    const mod = load(`${dir}/${f}`) as { default: () => ReactElement; js?: string }
    out[f.slice(0, -4)] = { el: h(mod.default), ...(mod.js ? { js: mod.js } : {}) }
  }
  return out
}

/** Путь страницы документации: эффекты живут в /docs/effects, остальное в /docs/components. */
function docsPath(slug: string) {
  const effects = resolve(process.cwd(), `app/[locale]/(docs)/docs/effects/${slug}/page.tsx`)
  return existsSync(effects) ? `/docs/effects/${slug}` : `/docs/components/${slug}`
}

/** Скопированный пример должен работать в чужом проекте: ссылки от корня сайта там не откроются. */
function assertPortable(slug: string, html: string) {
  const local = html.match(/\s(?:src|poster|srcset)="\/(?!\/)[^"]*"/)
  if (local) throw new Error(`${slug}: в примере файл от корня сайта ${local[0].trim()}, у того, кто скопирует, её нет`)
  if (html.includes("_R_")) throw new Error(`${slug}: в разметке остался id React (_R_…_)`)
}

/**
 * «Сейчас» для рендера — фиксированная дата. Add to Calendar пишет текущее время в DTSTAMP файла .ics:
 * без этого вывод менялся бы при каждом запуске, и html:check в CI падал бы всегда.
 */
const FIXED_NOW = Date.UTC(2026, 0, 1)
function freezeTime() {
  class FixedDate extends Date {
    constructor(...args: unknown[]) {
      if (args.length === 0) super(FIXED_NOW)
      else super(...(args as [number]))
    }
    static now() {
      return FIXED_NOW
    }
  }
  globalThis.Date = FixedDate as DateConstructor
}

async function main() {
  freezeTime()
  const examples = { ...fileExamples(), ...EXAMPLES }
  const snippets: Record<string, HtmlSnippet> = {}
  for (const slug of Object.keys(examples).sort()) {
    const { el, js } = examples[slug]
    const split = splitStyles(tidy(slug === "tabs" ? tabsMarkup() : renderToStaticMarkup(el), slug))
    const html = unescapeClasses(pretty(markRoots(split.html)))
    const { css } = split
    assertPortable(slug, html)
    snippets[slug] = {
      html,
      css,
      ...(js ? { js } : {}),
      plainCss: await plainCss(html, css),
      docs: docsPath(slug),
      ...moduleSources(slug),
    }
  }

  const out = resolve(process.cwd(), "components/docs/html-snippets.generated.ts")
  const text =
    `// Сгенерировано scripts/generate-html-snippets.tsx (pnpm html:build). Руками не править.\n` +
    `import type { HtmlSnippet } from "./html-snippet"\n\n` +
    `export const HTML_SNIPPETS: Record<string, HtmlSnippet> = ${JSON.stringify(snippets, null, 2)}\n`

  if (process.argv.includes("--check")) {
    const current = existsSync(out) ? readFileSync(out, "utf8") : ""
    if (current !== text) {
      console.error("html-snippets.generated.ts устарел: компонент или пример поменялся. Запусти pnpm html:build и закоммить результат.")
      process.exit(1)
    }
    console.log(`html-snippets: актуальны (${Object.keys(snippets).length})`)
    return
  }
  writeFileSync(out, text)
  console.log(`html-snippets: ${Object.keys(snippets).length} → ${out}`)
}

main().catch((e) => {
  console.error(e)
  process.exit(1)
})
