import { BLOCKS_ENABLED } from "./features"
import { pagesTitle } from "./local-pages"

export const siteConfig = {
  name: "GooseUI",
  description: {
    en: "Open source component library for building modern web applications",
    ru: "Библиотека компонентов с открытым кодом для современных веб-приложений",
  },
  url: "https://gooseui.pro",
  email: "info@gooseui.pro",
  links: {
    github: "https://github.com/goosen-x/gooseui",
    twitter: "https://x.com/AEWRspace",
    telegram: "https://t.me/gooselabs",
  },
}

export function mainNav(pagesEnabled: boolean) {
  return [
    { href: "/docs", title: { en: "Docs", ru: "Документация" } },
    { href: "/docs/components", title: { en: "Components", ru: "Компоненты" } },
    ...(BLOCKS_ENABLED
      ? [{ href: "/docs/blocks", title: { en: "Blocks", ru: "Блоки" } }]
      : []),
    ...(pagesEnabled ? [{ href: "/docs/pages", title: pagesTitle }] : []),
  ]
}
