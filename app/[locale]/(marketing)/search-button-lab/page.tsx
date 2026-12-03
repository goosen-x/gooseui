import { notFound } from "next/navigation"
import { setRequestLocale } from "next-intl/server"
import type { Locale } from "@/i18n/routing"
import { VariantRows } from "./variants"

type Props = { params: Promise<{ locale: string }> }

const h2 = "scroll-m-20 border-b pb-2 text-2xl font-semibold tracking-tight"

const content = {
  en: {
    title: "Search button lab",
    intro:
      "Five looks for the search button in the site header. Row 0 is the current one. Next to each wide version is the narrow one, icon only. Development only.",
    siteTheme: "Site theme",
    darkTheme: "Dark theme",
    compact: "narrow",
    current:
      "Current: icon without a frame of its own, ⌘ and K each in a separate key",
    text: { label: "Search docs...", search: "Search" },
    descriptions: {
      1: "One “⌘K” key with the same border as the button, icon and hint in one style.",
      2: "No borders at all: soft muted background, “⌘K” as dimmed text, like Linear or Vercel.",
      3: "Looks like an input: rounded frame, placeholder and a thin “⌘ K” inside the same frame.",
      4: "Icon button like its header neighbours, the shortcut only shows in a tooltip on hover.",
      5: "Segmented: search | ⌘K split by a thin line inside one shared border.",
    },
  },
  ru: {
    title: "Лаборатория кнопки поиска",
    intro:
      "Пять вариантов кнопки поиска в шапке сайта. Ряд 0 показывает текущую. Рядом с широкой версией узкая, только иконка. Страница есть только в разработке.",
    siteTheme: "Тема сайта",
    darkTheme: "Тёмная тема",
    compact: "узкая",
    current: "Сейчас: лупа без своей рамки, ⌘ и K каждая в отдельной клавише",
    text: { label: "Поиск по докам...", search: "Поиск" },
    descriptions: {
      1: "Одна клавиша «⌘K» с той же обводкой, что у кнопки: лупа и подсказка в одном стиле.",
      2: "Без обводок: мягкий фон bg-muted, «⌘K» приглушённым текстом, как в Linear и Vercel.",
      3: "Как поле ввода: скруглённая рамка, плейсхолдер и тонкое «⌘ K» внутри той же рамки.",
      4: "Иконочная кнопка как соседи в шапке, сочетание видно только в подсказке при наведении.",
      5: "Сегменты: лупа | ⌘K, разделены тонкой линией внутри одной общей обводки.",
    },
  },
} satisfies Record<Locale, unknown>

export async function generateMetadata({ params }: Props) {
  const { locale } = await params
  return { title: content[locale as Locale].title, robots: { index: false } }
}

export default async function SearchButtonLabPage({ params }: Props) {
  if (process.env.NODE_ENV === "production") notFound()
  const { locale } = await params
  setRequestLocale(locale)
  const t = content[locale as Locale]
  const rows = {
    text: t.text,
    descriptions: t.descriptions,
    compactLabel: t.compact,
    currentLabel: t.current,
  }

  return (
    <div className="container mx-auto max-w-5xl space-y-12 px-4 py-12">
      <div className="space-y-3">
        <h1 className="text-4xl font-bold tracking-tight">{t.title}</h1>
        <p className="max-w-3xl text-muted-foreground">{t.intro}</p>
      </div>

      <section className="space-y-4">
        <h2 id="site-theme" className={h2}>
          {t.siteTheme}
        </h2>
        <div className="rounded-lg border bg-background p-6">
          <VariantRows {...rows} />
        </div>
      </section>

      <section className="space-y-4">
        <h2 id="dark-theme" className={h2}>
          {t.darkTheme}
        </h2>
        <div className="dark rounded-lg border bg-background p-6 text-foreground">
          <VariantRows {...rows} />
        </div>
      </section>
    </div>
  )
}
