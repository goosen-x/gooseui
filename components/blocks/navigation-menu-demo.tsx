"use client"

import { useLocale } from "next-intl"
import { DocsLink } from "@/components/docs/docs-link"
import { NavigationHeader } from "@/registry/gooseui/blocks/headers/header-navigation-menu"

export function NavigationMenuDemo({ rtl = false }: { rtl?: boolean } = {}) {
  const ru = useLocale() === "ru"

  return (
    <NavigationHeader
      dir={rtl ? "rtl" : undefined}
      brandHref="/docs"
      navLabel={ru ? "Основная навигация" : "Main navigation"}
      items={[
        {
          id: "components",
          label: ru ? "Компоненты" : "Components",
          links: [
            {
              href: "/docs/components/button",
              label: "Button",
              description: ru ? "Кнопки и состояния" : "Variants and states",
            },
            {
              href: "/docs/components/carousel",
              label: "Carousel",
              description: ru ? "Галерея с жестами" : "Gallery with gestures",
            },
            {
              href: "/docs/components/calendar",
              label: "Calendar",
              description: ru ? "Дата и диапазон" : "A date or a range",
            },
            {
              href: "/docs/components/data-table",
              label: "Data Table",
              description: ru ? "Сортировка и поиск" : "Sorting and search",
            },
          ],
        },
        {
          id: "resources",
          label: ru ? "Ресурсы" : "Resources",
          links: [
            {
              href: "/docs/components",
              label: ru ? "Все компоненты" : "All components",
              description: ru ? "Каталог с примерами" : "Catalog with examples",
            },
            {
              href: "/docs/hooks",
              label: ru ? "Хуки" : "Hooks",
              description: ru ? "Готовая логика для React" : "Logic for React",
            },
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
