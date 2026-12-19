import type { Localized } from "@/i18n/dict"

import { PREVIEW } from "./features"

type Example = {
  slug: string
  name: string
  category: Localized
  port: number
}

export const localPages: Example[] =
  process.env.NODE_ENV === "development" || PREVIEW
    ? [
        {
          slug: "shop",
          name: "TAKT",
          category: { ru: "Магазин кофе", en: "Coffee shop" },
          port: 49142,
        },
        {
          slug: "dental",
          name: "Denta",
          category: { ru: "Семейная стоматология", en: "Family dentistry" },
          port: 49141,
        },
        {
          slug: "bistro",
          name: "Sera",
          category: { ru: "Итальянское бистро", en: "Italian bistro" },
          port: 49143,
        },
        {
          slug: "photo",
          name: "Северный свет",
          category: { ru: "Портфолио фотографа", en: "Photography portfolio" },
          port: 49144,
        },
        {
          slug: "saas",
          name: "Поток",
          category: { ru: "Аналитика проектов", en: "Project analytics" },
          port: 49145,
        },
      ]
    : []

export const pagesTitle = { en: "Pages", ru: "Страницы" }

export function localPagesHost(headers: Pick<Headers, "get">) {
  if (process.env.NODE_ENV !== "development") return null
  const loopback = /^(localhost|127\.0\.0\.1|\[::1\])(?::\d+)?$/i
  const host = headers.get("host")?.match(loopback)?.[1]
  const forwarded = headers.get("x-forwarded-host")
  if (!host || (forwarded && !loopback.test(forwarded))) return null
  return host === "[::1]" ? "127.0.0.1" : host
}
