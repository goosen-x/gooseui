/**
 * Самостоятельная HTML-версия компонента (scripts/generate-html-snippets.tsx из scripts/html-plain).
 * Формат один: HTML, CSS с токенами темы и тёмной темой (.dark на <html>) и, если нужен, vanilla JS.
 * Ни Tailwind, ни React, ни сборка не нужны.
 */
export type HtmlSnippet = {
  /** Разметка с классами по смыслу (goose-…). */
  html: string
  /** Готовый CSS: нужные токены GooseUI (:root и .dark) и стили компонента. */
  css: string
  /** Скрипт без зависимостей, только если без него компонент не работает. */
  js?: string
  /** Путь страницы документации, например /docs/effects/border-beam. */
  docs: string
  /** React + CSS Modules из registry/gooseui/css/<slug>/, если он уже опубликован. */
  module?: { tsx: string; css: string }
}

/**
 * React + CSS Modules с превью и CodePen (scripts/build-css-pens.mjs): опубликованный
 * (public/r/<slug>-css.pen.json, на проде) или черновой (public/r-drafts/, только в pnpm dev).
 */
export type ModuleDraft = {
  /** <slug>-css в registry.json: публичная установка и превью из /r, без пометки «Черновик». */
  published?: boolean
  html: string
  plainCss: string
  js?: string
  docs: string
  example: string
  /** Preview frame height in rem, when the default is not enough. */
  height?: number
  files: { target: string; content: string }[]
}

const SITE = "https://gooseui.pro"

/**
 * Всё для HTML-версии одним Markdown-текстом («Скопировать всё»): удобно вставить в страницу
 * или отдать ИИ-агенту. Только самостоятельные HTML, CSS и JS, без Tailwind.
 */
export function htmlBundle(slug: string, s: HtmlSnippet) {
  const parts = [
    `# GooseUI ${slug}: HTML + CSS${s.js ? " + JS" : ""}`,
    'Standalone HTML and CSS: no Tailwind, no framework, no build step. The CSS includes the GooseUI color tokens and the dark theme (class="dark" on <html>).',
    `## HTML\n\n\`\`\`html\n${s.html}\n\`\`\``,
    `## CSS\n\n\`\`\`css\n${s.css}\n\`\`\``,
  ]
  if (s.js)
    parts.push(
      `## JavaScript (once per page, after the markup)\n\n\`\`\`js\n${s.js}\n\`\`\``,
    )
  parts.push(`Docs: ${SITE}${s.docs}`)
  return parts.join("\n\n")
}

/** Страница пена как блок примера на сайте: по центру, фон и текст из токенов GooseUI. */
const PEN_BODY = `body {
  display: flex;
  justify-content: center;
  align-items: flex-start;
  margin: 0;
  padding: 2rem 1rem;
  font-family: system-ui, sans-serif;
  line-height: 1.5;
  background: var(--background);
  color: var(--foreground);
}`

/**
 * Поля формы CodePen (POST /pen/define). HTML-версия уходит как есть: без React, Tailwind
 * и внешних ресурсов. React + CSS Modules собирается отдельно (build-css-pens.mjs).
 */
export function codePenPayload(
  slug: string,
  snippet: HtmlSnippet | ModuleDraft,
  dark: boolean,
) {
  const draft = "example" in snippet
  const css = draft ? snippet.plainCss : `${snippet.css}\n\n${PEN_BODY}`
  const js = snippet.js ?? ""
  return {
    title: `GooseUI ${slug}${draft ? " · React + CSS Modules" : ""}`,
    description: `${SITE}${snippet.docs}`,
    html: snippet.html,
    css,
    js,
    html_classes: dark ? "dark" : "",
    editors: js ? "111" : "110",
  }
}
