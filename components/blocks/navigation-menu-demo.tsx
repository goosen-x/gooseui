"use client"

import { useLocale } from "next-intl"
import { DocsLink } from "@/components/docs/docs-link"
import { NavigationHeader } from "@/registry/gooseui/blocks/headers/header-navigation-menu"

export function NavigationMenuDemo({ rtl = false }: { rtl?: boolean } = {}) {
  const ru = useLocale() === "ru"

  return (
    <NavigationHeader
      dir={rtl ? "rtl" : undefined}
      brand={ru ? "Рабочее пространство" : "Workspace"}
      brandHref="/docs"
      navLabel={ru ? "Основная навигация" : "Main navigation"}
      items={[
        {
          id: "components",
          label: ru ? "Компоненты" : "Components",
          links: [
            { href: "/docs/components/button", label: "Button" },
            { href: "/docs/components/carousel", label: "Carousel" },
          ],
        },
        {
          id: "resources",
          label: ru ? "Ресурсы" : "Resources",
          links: [
            {
              href: "/docs/components",
              label: ru ? "Все компоненты" : "All components",
            },
            { href: "/docs/hooks", label: ru ? "Хуки" : "Hooks" },
          ],
        },
        {
          id: "installation",
          href: "/docs/blocks/headers/navigation-menu#installation",
          label: ru ? "Установка" : "Installation",
        },
      ]}
      renderLink={(props) => <DocsLink {...props} />}
    />
  )
}
