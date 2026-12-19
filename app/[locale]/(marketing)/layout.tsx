import { setRequestLocale } from "next-intl/server"
import { SiteFooter } from "@/components/site/footer"
import { SiteHeader } from "@/components/site/header"
import { getLocalPagesHost } from "@/lib/local-pages"
import { ScrollToTopProgress } from "@/registry/gooseui/ui/scroll-to-top"

export default async function MarketingLayout({
  children,
  params,
}: {
  children: React.ReactNode
  params: Promise<{ locale: string }>
}) {
  // Без этого серверная шапка читает язык из headers() и главная перестаёт быть статической
  const { locale } = await params
  setRequestLocale(locale)
  const pagesEnabled = Boolean(await getLocalPagesHost())

  return (
    <div className="relative flex min-h-screen flex-col">
      <SiteHeader pagesEnabled={pagesEnabled} />
      <main className="flex-1">{children}</main>
      <SiteFooter pagesEnabled={pagesEnabled} />
      <ScrollToTopProgress
        threshold={400}
        label={locale === "ru" ? "Вверх" : "Back to top"}
      />
    </div>
  )
}
