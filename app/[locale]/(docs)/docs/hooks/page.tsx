import { setRequestLocale } from "next-intl/server"
import { DocsPage } from "@/components/docs/docs-page"
import { type Dict, pick } from "@/i18n/dict"
import type { Locale } from "@/i18n/routing"
import {
  docsNavigation,
  filterDraftItems,
  navTitle,
} from "@/lib/config/docs-navigation"
import { pageMetadata } from "@/lib/seo/page-metadata"
import { type CatalogHook, hookGroupBySlug } from "./catalog-data"
import { HooksCatalog } from "./hooks-catalog"

type Props = { params: Promise<{ locale: string }> }

const en = {
  metaTitle: "Hooks",
  description:
    "React hooks for common UI tasks. Install one with the CLI and use it in your components.",
  all: "All hooks",
  empty: "Hooks will show up here soon.",
}

const content: Dict<typeof en> = {
  en,
  ru: {
    metaTitle: "Хуки",
    description:
      "React-хуки для частых задач интерфейса. Ставятся через CLI и сразу работают в ваших компонентах.",
    all: "Все хуки",
    empty: "Хуки скоро появятся здесь.",
  },
}

export async function generateMetadata({ params }: Props) {
  const { locale } = await params
  const t = content[locale as Locale]
  return pageMetadata({
    locale,
    path: "/docs/hooks",
    title: t.metaTitle,
    description: t.description,
  })
}

export default async function HooksPage({ params }: Props) {
  const { locale } = await params
  setRequestLocale(locale)
  const t = content[locale as Locale]

  const hooks: CatalogHook[] = (
    filterDraftItems(docsNavigation).find((s) => s.slug === "hooks")?.items ??
    []
  )
    .filter((item) => !item.isComingSoon)
    .map((item) => ({
      href: item.href,
      name: navTitle(item, locale),
      description: item.description && pick(item.description, locale),
      group: hookGroupBySlug[item.slug] ?? "other",
      isDraft: item.isDraft,
      isNew: item.isNew,
      reviewStatus: item.reviewStatus,
    }))

  const toc = hooks.length > 0 ? [{ id: "all", title: t.all, level: 2 }] : []

  return (
    <DocsPage toc={toc}>
      <div className="space-y-10">
        {/* Header */}
        <div className="space-y-4">
          <h1 className="scroll-m-20 text-4xl font-bold tracking-tight">
            {t.metaTitle}
          </h1>
          <p className="text-lg text-muted-foreground max-w-3xl">
            {t.description}
          </p>
        </div>

        {hooks.length === 0 ? (
          <div className="rounded-xl border border-dashed bg-muted/30 p-8 text-center text-sm text-muted-foreground">
            {t.empty}
          </div>
        ) : (
          <div className="space-y-6">
            <h2
              id="all"
              className="scroll-m-20 border-b pb-2 text-2xl font-semibold tracking-tight"
            >
              {t.all}
            </h2>
            <HooksCatalog hooks={hooks} locale={locale as Locale} />
          </div>
        )}
      </div>
    </DocsPage>
  )
}
