"use client"

import {
  ArrowLeft,
  ArrowUpRight,
  Monitor,
  Smartphone,
  Tablet,
} from "lucide-react"
import { useLocale } from "next-intl"
import { useState } from "react"
import { DocsLink } from "@/components/docs/docs-link"
import { pick } from "@/i18n/dict"
import { Button } from "@/registry/gooseui/ui/button"
import {
  ToggleGroup,
  ToggleGroupItem,
} from "@/registry/gooseui/ui/toggle-group"

const sizes = [
  {
    value: "100%",
    label: { ru: "По ширине окна", en: "Fit to window" },
    icon: Monitor,
  },
  { value: "48rem", label: { ru: "Планшет", en: "Tablet" }, icon: Tablet },
  {
    value: "23.4375rem",
    label: { ru: "Телефон", en: "Phone" },
    icon: Smartphone,
  },
]

export function PagePreview({
  name,
  category,
  url,
}: {
  name: string
  category: string
  url: string
}) {
  const locale = useLocale()
  const [width, setWidth] = useState("100%")
  return (
    <section className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">{name}</h1>
          <p className="mt-1 text-sm text-muted-foreground">{category}</p>
        </div>
        <div className="flex items-center gap-3">
          <ToggleGroup
            type="single"
            variant="outline"
            size="icon"
            value={width}
            onValueChange={setWidth}
            aria-label={locale === "ru" ? "Ширина превью" : "Preview width"}
            className="hidden sm:flex"
          >
            {sizes.map(({ value, label, icon: Icon }) => (
              <ToggleGroupItem
                key={value}
                value={value}
                aria-label={pick(label, locale)}
              >
                <Icon aria-hidden="true" />
              </ToggleGroupItem>
            ))}
          </ToggleGroup>
          <Button asChild>
            <a href={url} target="_blank" rel="noopener noreferrer">
              {locale === "ru" ? "Открыть сайт" : "Open site"}
              <ArrowUpRight aria-hidden="true" />
            </a>
          </Button>
        </div>
      </div>
      <div className="overflow-hidden rounded-xl border bg-muted">
        <iframe
          key={url}
          src={url}
          title={name}
          className="mx-auto block h-[max(34rem,calc(100svh-14rem))] max-w-full border-0 bg-white"
          style={{ width }}
        />
      </div>
      <DocsLink
        href="/docs/pages"
        className="inline-flex items-center gap-2 text-sm font-medium hover:underline"
      >
        <ArrowLeft className="size-4" aria-hidden="true" />
        {locale === "ru" ? "Все страницы" : "All pages"}
      </DocsLink>
    </section>
  )
}
