import dynamic from "next/dynamic"
import { setRequestLocale } from "next-intl/server"
import { DocsContentWrapper } from "@/components/docs/docs-content-wrapper"
import { DocsHeader } from "@/components/docs-header"
import { DocsSidebar } from "@/components/docs-sidebar"
import {
  BrushIcon,
  ThemeSunMoonIcon,
} from "@/components/site/theme-toolbar-icons"
import { ThemeCustomizerToolbar } from "@/components/theme-customizer"
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar"
import { BLOCK_CATEGORIES } from "@/lib/config/blocks-categories"
import { countBlocksInCategory } from "@/lib/config/blocks-registry"
import { LABS_ENABLED } from "@/lib/config/features"
import { getLocalPagesHost } from "@/lib/local-pages"
import { ScrollToTopText } from "@/registry/gooseui/ui/scroll-to-top"

const blockCounts = Object.fromEntries(
  BLOCK_CATEGORIES.map(({ slug }) => [slug, countBlocksInCategory(slug)]),
)

const ReviewPanel = LABS_ENABLED
  ? dynamic(() => import("@/components/docs/review-panel"))
  : null

export default async function DocsLayout({
  children,
  params,
}: {
  children: React.ReactNode
  params: Promise<{ locale: string }>
}) {
  const { locale } = await params
  setRequestLocale(locale)
  const pagesEnabled = Boolean(await getLocalPagesHost())

  return (
    <SidebarProvider>
      <DocsSidebar pagesEnabled={pagesEnabled} blockCounts={blockCounts} />
      <SidebarInset>
        <DocsHeader pagesEnabled={pagesEnabled} />
        <div
          className="flex-1 px-6 py-6 pb-24 lg:px-8 lg:py-8 lg:pb-24"
          style={
            LABS_ENABLED
              ? {
                  paddingBottom:
                    "max(6rem, calc(var(--review-panel-h, 0rem) + 2rem))",
                }
              : undefined
          }
        >
          <DocsContentWrapper>{children}</DocsContentWrapper>
        </div>
      </SidebarInset>
      {ReviewPanel && <ReviewPanel />}
      <ThemeCustomizerToolbar
        className="max-lg:bottom-[calc(1rem+var(--review-panel-h,0rem))]"
        themeIcon={<ThemeSunMoonIcon className="size-5" />}
        customizeIcon={<BrushIcon className="size-5" />}
      />
      <ScrollToTopText
        threshold={300}
        label={locale === "ru" ? "Вверх" : "Back to top"}
        className="bottom-[calc(1.5rem+var(--review-panel-h,0rem))] hidden sm:flex"
      />
    </SidebarProvider>
  )
}
