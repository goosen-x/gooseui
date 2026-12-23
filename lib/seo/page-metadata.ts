import type { Metadata } from "next"
import { type Locale, routing } from "@/i18n/routing"
import { siteConfig } from "@/lib/config/navigation"

type PageMetadata = {
  locale: string
  /** Адрес без языка: "/docs/components/badge", для главной "". */
  path: string
  title?: string
  description: string
}

/** Чем страница является: «Badge» в выдаче ничего не говорит. */
const KIND: Record<string, Record<Locale, (name: string) => string>> = {
  components: {
    en: (name) => `${name} component for React and shadcn/ui`,
    ru: (name) => `${name}: компонент для React и shadcn/ui`,
  },
  effects: {
    en: (name) => `${name} effect for React and Tailwind CSS`,
    ru: (name) => `${name}: эффект для React и Tailwind CSS`,
  },
  hooks: {
    en: (name) => `${name} React hook`,
    ru: (name) => `${name}: хук для React`,
  },
}

/** app/opengraph-image.tsx. Свой openGraph у страницы вытесняет картинку из файла. */
const OG_IMAGE = {
  url: "/opengraph-image",
  width: 1200,
  height: 630,
  alt: siteConfig.name,
}

function pageUrl(locale: string, path: string) {
  const prefix = locale === routing.defaultLocale ? "" : `/${locale}`
  return `${siteConfig.url}${prefix}${path}`
}

/**
 * Метаданные страницы: полный заголовок, canonical на себя, hreflang и свои
 * og-теги. Без этого og:url и og:title у всех страниц указывали на главную.
 */
export function pageMetadata({
  locale,
  path,
  title,
  description,
}: PageMetadata): Metadata {
  const url = pageUrl(locale, path)
  const item = path.match(/^\/docs\/(components|effects|hooks)\/[^/]+$/)
  const fullTitle =
    title && item ? KIND[item[1]][locale as Locale](title) : title
  const social = fullTitle ?? siteConfig.name

  return {
    ...(fullTitle && { title: fullTitle }),
    description,
    alternates: {
      canonical: url,
      languages: {
        en: pageUrl("en", path),
        ru: pageUrl("ru", path),
        "x-default": pageUrl("en", path),
      },
    },
    openGraph: {
      type: "website",
      locale: locale === "ru" ? "ru_RU" : "en_US",
      siteName: siteConfig.name,
      url,
      title: social,
      description,
      images: [OG_IMAGE],
    },
    twitter: {
      card: "summary_large_image",
      title: social,
      description,
      images: [OG_IMAGE.url],
    },
  }
}
