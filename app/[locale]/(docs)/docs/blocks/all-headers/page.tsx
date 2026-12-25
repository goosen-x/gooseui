import { ChevronLeft, ExternalLink } from "lucide-react"
import { notFound } from "next/navigation"
import { setRequestLocale } from "next-intl/server"
import {
  HeaderFrames,
  HeadersOverview,
} from "@/components/blocks/headers-overview"
import { type Dict, pick } from "@/i18n/dict"
import { Link } from "@/i18n/navigation"
import type { Locale } from "@/i18n/routing"
import { blocksMetadata, getBlockById, hasBlockComponent } from "@/lib/blocks"
import { HEADER_FRAMES } from "@/lib/blocks/header-frames"
import { BLOCK_ITEMS, isDraftBlock } from "@/lib/config/blocks-registry"
import { LABS_ENABLED } from "@/lib/config/features"
import { pageMetadata } from "@/lib/seo/page-metadata"
import { Badge } from "@/registry/gooseui/ui/badge"
import { Button } from "@/registry/gooseui/ui/button"

const en = {
  metaTitle: "All headers",
  metaDescription:
    "Every header block on one page, live at desktop and mobile widths.",
  back: "Headers",
  title: "All headers",
  intro:
    "Blocks are live: menus open, search works and the theme follows the site. Desktop is 1440 px scaled to fit, mobile is 390 px.",
  block: "Block",
  liveHint: "live: click, open menus, switch the theme",
  more: "More room for menus",
  less: "Collapse",
  expandAll: "Expand all",
  collapseAll: "Collapse all",
  desktop: "desktop",
  mobile: "mobile",
  catalog: "In the catalog",
  openAlone: "Open alone",
  draft: "Draft",
}

const content: Dict<typeof en> = {
  en,
  ru: {
    metaTitle: "Все хедеры",
    metaDescription:
      "Все блоки хедеров на одной странице: живые превью на десктопе и мобильном.",
    back: "Хедеры",
    title: "Все хедеры",
    intro:
      "Блоки живые: меню открываются, поиск работает, тема следует за сайтом. Десктоп это 1440 px, уменьшенные под колонку, мобильный 390 px.",
    block: "Блок",
    liveHint: "живой: можно кликать, открывать меню, менять тему",
    more: "Больше места для меню",
    less: "Свернуть",
    expandAll: "Развернуть все",
    collapseAll: "Свернуть все",
    desktop: "десктоп",
    mobile: "мобильный",
    catalog: "В каталоге",
    openAlone: "Открыть отдельно",
    draft: "Черновик",
  },
}

interface AllHeadersPageProps {
  params: Promise<{ locale: string }>
}

export async function generateMetadata({ params }: AllHeadersPageProps) {
  const { locale } = await params
  const t = content[locale as Locale]
  return pageMetadata({
    locale,
    path: "/docs/blocks/all-headers",
    title: t.metaTitle,
    description: t.metaDescription,
  })
}

const headerIds = blocksMetadata
  .filter(
    (block) =>
      block.category === "headers" &&
      !block.isComingSoon &&
      hasBlockComponent(block.id) &&
      block.id in HEADER_FRAMES,
  )
  .map((block) => block.id)

function Label({ children, hint }: { children: string; hint?: string }) {
  return (
    <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
      {children}
      {hint ? (
        <span className="ml-2 font-normal normal-case tracking-normal">
          {hint}
        </span>
      ) : null}
    </p>
  )
}

function HeaderSection({
  blockId,
  locale,
}: {
  blockId: string
  locale: string
}) {
  const t = content[locale as Locale]
  const block = getBlockById(blockId)
  const size = HEADER_FRAMES[blockId]
  if (!block || !size) return null

  const catalogSlug = BLOCK_ITEMS.find((item) => item.blockId === blockId)?.slug

  return (
    <section
      id={blockId}
      className="scroll-mt-20 space-y-4 rounded-xl border bg-card p-4 sm:p-5"
    >
      <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
        <h3 className="text-xl font-semibold tracking-tight">{block.name}</h3>
        <span className="font-mono text-sm text-muted-foreground">
          {blockId}
        </span>
        {catalogSlug && isDraftBlock(catalogSlug) ? (
          <Badge variant="draft">{t.draft}</Badge>
        ) : null}
        <div className="flex flex-wrap gap-x-4 gap-y-1 text-sm sm:ml-auto">
          {catalogSlug ? (
            <Link
              href={`/docs/blocks/headers/${catalogSlug}`}
              className="text-primary hover:underline"
            >
              {t.catalog}
            </Link>
          ) : null}
          <a
            href={`/blocks/preview/${blockId}`}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1 text-primary hover:underline"
          >
            {t.openAlone}
            <ExternalLink className="size-3.5" aria-hidden="true" />
          </a>
        </div>
      </div>

      <p className="text-sm text-muted-foreground">
        {pick(block.description, locale)}
      </p>

      <div className="space-y-2">
        <Label hint={t.liveHint}>{t.block}</Label>
        <HeaderFrames
          blockId={blockId}
          name={block.name}
          size={size}
          labels={{
            more: t.more,
            less: t.less,
            desktop: t.desktop,
            mobile: t.mobile,
          }}
        />
      </div>
    </section>
  )
}

function IndexLinks({ ids }: { ids: string[] }) {
  return (
    <nav className="flex flex-wrap gap-2">
      {ids.map((id) => (
        <a
          key={id}
          href={`#${id}`}
          className="rounded-full border px-3 py-1 text-sm transition-colors hover:bg-muted"
        >
          {getBlockById(id)?.name ?? id}
          <span className="ml-1.5 font-mono text-xs text-muted-foreground">
            {id.replace("header-", "")}
          </span>
        </a>
      ))}
    </nav>
  )
}

export default async function AllHeadersPage({ params }: AllHeadersPageProps) {
  if (!LABS_ENABLED) notFound()
  const { locale } = await params
  setRequestLocale(locale)
  const t = content[locale as Locale]

  return (
    <div className="space-y-8">
      <Button variant="ghost" size="sm" asChild className="cursor-pointer">
        <Link href="/docs/blocks/headers">
          <ChevronLeft className="mr-1 h-4 w-4" />
          {t.back}
        </Link>
      </Button>

      <div className="space-y-3">
        <h1 className="text-3xl font-bold tracking-tight">{t.title}</h1>
        <p className="max-w-3xl text-muted-foreground">{t.intro}</p>
      </div>

      <IndexLinks ids={headerIds} />

      <HeadersOverview
        labels={{ expandAll: t.expandAll, collapseAll: t.collapseAll }}
      >
        <div className="space-y-6">
          {headerIds.map((id) => (
            <HeaderSection key={id} blockId={id} locale={locale} />
          ))}
        </div>
      </HeadersOverview>
    </div>
  )
}
