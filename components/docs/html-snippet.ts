/** HTML-версия компонента для вкладки «HTML» в документации (scripts/generate-html-snippets.tsx). */
export type HtmlSnippet = {
  /** Разметка с классами Tailwind. */
  html: string
  /** Свои стили компонента (из <style> в React), один раз на сайт. */
  css: string
  /** Скрипт для страницы без React, если без него компонент не работает. */
  js?: string
  /** Без Tailwind: часть preflight, нужные разметке утилиты, токены GooseUI и свои стили. */
  plainCss: string
  /** Путь страницы документации, например /docs/effects/border-beam. */
  docs: string
  /** React + CSS-модуль из registry/gooseui/css/<slug>/, если он уже есть. */
  module?: { tsx: string; css: string }
}
