/**
 * Самостоятельная HTML-версия компонентов: исходники в scripts/html-plain/<slug>.html|.css|.js пишутся руками.
 * Здесь только чтение, токены темы и проверки. Классов Tailwind в HTML-формате нет.
 */
import { existsSync, readFileSync } from "node:fs"
import { createRequire } from "node:module"
import { resolve } from "node:path"

// postcss уже стоит зависимостью @tailwindcss/postcss и Next, своей зависимостью его не заводим.
const postcss = createRequire(createRequire(__filename).resolve("@tailwindcss/postcss"))("postcss") as {
  parse: (css: string) => PostcssRoot
}
type PostcssNode = {
  type: string
  prop?: string
  selector?: string
  name?: string
  params?: string
  nodes?: PostcssNode[]
}
type PostcssRoot = { walk: (fn: (node: PostcssNode) => void) => void }

export type PlainSource = { html: string; css: string; js?: string }

export const PLAIN_DIR = resolve(process.cwd(), "scripts/html-plain")

export function plainSource(slug: string): PlainSource {
  const read = (ext: string) => {
    const file = `${PLAIN_DIR}/${slug}.${ext}`
    return existsSync(file) ? readFileSync(file, "utf8").trim() : undefined
  }
  const html = read("html")
  const css = read("css")
  if (!html || !css) throw new Error(`${slug}: нет scripts/html-plain/${slug}.html или .css`)
  const js = read("js")
  return { html, css, ...(js ? { js } : {}) }
}

/** Блок `selector { … }` из globals.css: только объявления переменных. */
function tokenBlock(globals: string, selector: string) {
  const start = globals.indexOf(`\n${selector} {`)
  if (start < 0) throw new Error(`нет ${selector} в globals.css`)
  const body = globals.slice(globals.indexOf("{", start) + 1, globals.indexOf("\n}", start))
  const vars = new Map<string, string>()
  for (const m of body.matchAll(/(--[\w-]+):\s*([^;]+);/g)) vars.set(m[1], m[2].trim())
  return vars
}

/**
 * Токены GooseUI, которые CSS примера читает через var(), со своими зависимостями.
 * Светлая тема в :root, тёмная в .dark (класс на <html>, как в shadcn).
 */
export function themeTokens(
  globals: string,
  css: string,
  note = `GooseUI theme tokens used below. Dark theme: class="dark" on <html>.`,
) {
  const light = tokenBlock(globals, ":root")
  const dark = tokenBlock(globals, ".dark")
  const used = new Set<string>()
  const visit = (text: string) => {
    for (const m of text.matchAll(/var\((--[\w-]+)/g)) {
      if (used.has(m[1]) || !light.has(m[1])) continue
      used.add(m[1])
      visit(light.get(m[1]) ?? "")
      visit(dark.get(m[1]) ?? "")
    }
  }
  visit(css)
  const names = [...light.keys()].filter((n) => used.has(n))
  const darkNames = names.filter((n) => dark.has(n) && dark.get(n) !== light.get(n))
  const lines = (map: Map<string, string>, list: string[]) => list.map((n) => `  ${n}: ${map.get(n)};`).join("\n")
  const parts = [`/* ${note} */`]
  parts.push(`:root {\n${lines(light, names)}\n}`)
  parts.push(`.dark {\n  color-scheme: dark;${darkNames.length ? `\n${lines(dark, darkNames)}` : ""}\n}`)
  return parts.join("\n")
}

/**
 * Theme tokens read anywhere in the export (CSS, inline styles, script) but not defined
 * in the final CSS. Local custom properties (--series, --delay…) are defined in the
 * stylesheet or inline, so only names without any definition are reported.
 */
export function undefinedTokens(finalCss: string, { html, css, js = "" }: PlainSource) {
  const defined = new Set<string>()
  for (const text of [finalCss, html, js])
    for (const m of text.matchAll(/(--[\w-]+)\s*:/g)) defined.add(m[1])
  // setProperty("--x", …) in scripts defines it too.
  for (const m of js.matchAll(/setProperty\(\s*["'`](--[\w-]+)/g)) defined.add(m[1])
  const missing = new Set<string>()
  for (const text of [css, html, js])
    for (const m of text.matchAll(/var\((--[\w-]+)\s*\)/g)) if (!defined.has(m[1])) missing.add(m[1])
  return [...missing].map((name) => `переменная ${name} используется, но нигде не определена (нет в токенах темы)`)
}

// label[for] здесь нет: подпись с pointer-events: none (Floating Label) не кликабельна; курсор живых
// элементов проверяет браузерный тест scripts/check-html-exports.mjs.
const CLICKABLE = /<(button|summary|select)\b|<a\s[^>]*href=|type="(checkbox|radio)"|role="button"/
const FOCUSABLE = /<(button|summary|select|input|textarea)\b|<a\s[^>]*href=|tabindex="0"/
const PHYSICAL =
  /^(width|height|min-width|max-width|min-height|max-height|top|left|right|bottom|(margin|padding|border)-(top|right|bottom|left)(-\w+)?|border-(top|bottom)-(left|right)-radius)$/

/** Проверки исходника. Возвращает список нарушений, пустой — всё хорошо. */
export function lintPlain(slug: string, { html, css, js = "" }: PlainSource) {
  const problems: string[] = []
  const classes = new Set<string>()
  for (const m of html.matchAll(/\sclass="([^"]*)"/g)) for (const c of m[1].split(/\s+/)) if (c) classes.add(c)
  const jsClasses = new Set<string>()
  for (const m of js.matchAll(/["'`.](goose-[\w-]+)/g)) jsClasses.add(m[1])

  for (const c of classes) {
    if (!c.startsWith("goose-")) problems.push(`класс без префикса goose-: ${c}`)
    if (/[:[\]/!@]/.test(c)) problems.push(`класс похож на утилиту Tailwind: ${c}`)
  }

  const selectorClasses = new Set<string>()
  const root = postcss.parse(css)
  root.walk((node) => {
    if (node.type === "atrule" && /^(apply|tailwind|theme|utility|config|layer|custom-variant)$/.test(node.name ?? ""))
      problems.push(`@${node.name} не нужен в обычном CSS`)
    if (node.type === "rule") {
      for (const m of (node.selector ?? "").matchAll(/\.(-?[_a-zA-Z][\w-]*)/g)) selectorClasses.add(m[1])
      const seen = new Set<string>()
      for (const child of node.nodes ?? []) {
        if (child.type !== "decl" || !child.prop) continue
        if (seen.has(child.prop)) problems.push(`повтор свойства ${child.prop} в ${node.selector}`)
        seen.add(child.prop)
        // Геометрия SVG (width у <rect>) логических аналогов не имеет: помечается комментарием «SVG geometry».
        const prev = node.nodes?.[node.nodes.indexOf(child) - 1] as PostcssNode & { text?: string }
        const svgGeometry = prev?.type === "comment" && /SVG geometry/.test(prev.text ?? "")
        if (PHYSICAL.test(child.prop) && !svgGeometry) problems.push(`физическое свойство ${child.prop} в ${node.selector}, нужно логическое`)
      }
    }
  })
  for (const c of classes) if (!selectorClasses.has(c)) problems.push(`класс .${c} есть в разметке, но не описан в CSS`)
  // .dark — класс темы на <html>, его ставит страница.
  for (const c of selectorClasses)
    if (c !== "dark" && !classes.has(c) && !jsClasses.has(c)) problems.push(`правило для .${c}, которого нет в разметке`)

  if (/\d(\.\d+)?px\b/.test(css)) problems.push("px в CSS: размеры в rem")
  if (/#[0-9a-fA-F]{3,8}\b|\b(rgba?|hsla?)\(/.test(css)) problems.push("цвет задан литералом: нужны токены темы")
  if (/!important/.test(css)) problems.push("!important")
  // Анимация по шкале прокрутки (animation-timeline) идёт за прокруткой самого пользователя и не считается.
  let timedMotion = false
  root.walk((node) => {
    if (node.type !== "rule") return
    const props = (node.nodes ?? []).filter((n) => n.type === "decl").map((n) => n.prop)
    if (props.some((p) => p === "transition" || p === "animation" || p === "animation-name") && !props.includes("animation-timeline"))
      timedMotion = true
  })
  if (timedMotion && !css.includes("prefers-reduced-motion")) problems.push("анимация без prefers-reduced-motion")
  if (CLICKABLE.test(html) && !/cursor:\s*pointer/.test(css)) problems.push("кликабельные элементы без cursor: pointer")
  if (FOCUSABLE.test(html) && !css.includes(":focus-visible")) problems.push("фокусируемые элементы без :focus-visible")
  if (/\b(Sparkles|lucide-sparkles)\b/i.test(html)) problems.push("иконка Sparkles запрещена")
  for (const m of html.matchAll(/\sstyle="([^"]*)"/g))
    for (const decl of m[1].split(";").map((d) => d.trim()).filter(Boolean))
      if (!decl.startsWith("--")) problems.push(`inline style только для CSS-переменных: ${decl}`)
  return problems
}
