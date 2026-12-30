import { Plus } from "lucide-react"
import Link from "next/link"
import { setRequestLocale } from "next-intl/server"
import { CatalogCard, CatalogNav } from "@/components/docs/catalog-card"
import cardStyles from "@/components/docs/catalog-cards.module.css"
import { DocsLink } from "@/components/docs/docs-link"
import { type Dict, pick } from "@/i18n/dict"
import type { Locale } from "@/i18n/routing"
import { getDisplayCategories } from "@/lib/blocks/categories"
import { getBlocksByCategory, isDraftBlock } from "@/lib/config/blocks-registry"
import { pageMetadata } from "@/lib/seo/page-metadata"
import { cn } from "@/lib/utils"
import { Badge } from "@/registry/gooseui/ui/badge"
import { Button } from "@/registry/gooseui/ui/button"

type Props = { params: Promise<{ locale: string }> }

const en = {
  metaTitle: "Blocks",
  title: "Blocks",
  request: "Request a block",
  groupsLabel: "Block categories",
  live: "Live previews",
  draft: "Draft",
  description: "Free, open-source UI blocks. Copy and paste into your apps.",
  hero: "Free, open-source UI blocks built with React, Tailwind CSS, and shadcn/ui. Copy and paste into your apps.",
}

const content: Dict<typeof en> = {
  en,
  ru: {
    metaTitle: "Блоки",
    title: "Блоки",
    request: "Запросить блок",
    groupsLabel: "Категории блоков",
    live: "Живые превью",
    draft: "Черновик",
    description:
      "Бесплатные UI-блоки с открытым кодом. Копируйте в свои приложения.",
    hero: "Бесплатные UI-блоки с открытым кодом на React, Tailwind CSS и shadcn/ui. Копируйте в свои приложения.",
  },
}

export async function generateMetadata({ params }: Props) {
  const { locale } = await params
  const t = content[locale as Locale]
  return pageMetadata({
    locale,
    path: "/docs/blocks",
    title: t.metaTitle,
    description: t.description,
  })
}

export default async function BlocksPage({ params }: Props) {
  const { locale } = await params
  setRequestLocale(locale)
  const t = content[locale as Locale]
  const groups = getDisplayCategories()
    .map((category) => ({
      ...category,
      blocks: getBlocksByCategory(category.id).filter((b) => b.blockId),
    }))
    .filter((category) => category.blocks.length > 0)

  return (
    <div className="space-y-10 overflow-x-clip">
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <h1 className="text-4xl font-bold tracking-tight">{t.title}</h1>
          <Button asChild className="cursor-pointer">
            <Link
              href="https://github.com/gooselabs-x/gooseui/issues/new?labels=block-request&title=Block+request:+"
              target="_blank"
              rel="noopener noreferrer"
            >
              <Plus className="mr-2 h-4 w-4" />
              {t.request}
            </Link>
          </Button>
        </div>
        <p className="max-w-2xl text-lg text-muted-foreground">{t.hero}</p>
        <CatalogNav
          label={t.groupsLabel}
          groups={groups.map(({ id, name, blocks }) => ({
            id,
            title: pick(name, locale),
            count: blocks.length,
          }))}
        />
      </div>

      {groups.map(({ id, name, blocks }) => (
        <section key={id} className="space-y-5">
          <div className="flex items-baseline justify-between gap-4 border-b pb-2">
            <h2
              id={id}
              className="scroll-m-20 text-2xl font-semibold tracking-tight"
            >
              {pick(name, locale)}
            </h2>
            <DocsLink
              href={`/docs/blocks/${id}`}
              aria-label={`${pick(name, locale)}: ${t.live}`}
              className="shrink-0 cursor-pointer text-sm text-muted-foreground transition-colors hover:text-foreground"
            >
              {t.live}
            </DocsLink>
          </div>
          <div className={cn(cardStyles.grid, cardStyles.wide)}>
            {blocks.map((block) => (
              <CatalogCard
                key={block.slug}
                href={`/docs/blocks/${id}/${block.slug}`}
                name={block.name}
                description={pick(block.description, locale)}
                badges={
                  isDraftBlock(block.slug) && (
                    <Badge variant="draft" className="shrink-0">
                      {t.draft}
                    </Badge>
                  )
                }
                image
              >
                {["", "-dark"].map((theme) => (
                  <img
                    key={theme}
                    src={`/blocks/cards/${block.blockId}${theme}.webp`}
                    alt=""
                    width={720}
                    height={426}
                    loading="lazy"
                    decoding="async"
                    className={theme ? "hidden dark:block" : "dark:hidden"}
                  />
                ))}
              </CatalogCard>
            ))}
          </div>
        </section>
      ))}
    </div>
  )
}
