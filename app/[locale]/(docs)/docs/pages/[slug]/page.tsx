import { notFound } from "next/navigation"
import { setRequestLocale } from "next-intl/server"
import { PagePreview } from "@/components/pages/page-preview"
import { pick } from "@/i18n/dict"
import { PREVIEW } from "@/lib/config/features"
import { localPages } from "@/lib/config/local-pages"
import { localPageStatus } from "@/lib/local-page-status"
import { getLocalPagesHost } from "@/lib/local-pages"

import {
  Alert,
  AlertDescription,
  AlertTitle,
} from "@/registry/gooseui/ui/alert"

type Props = { params: Promise<{ locale: string; slug: string }> }

export async function generateMetadata({ params }: Props) {
  const { slug } = await params
  return { title: localPages.find((item) => item.slug === slug)?.name }
}

export default async function ExamplePage({ params }: Props) {
  const { locale, slug } = await params
  setRequestLocale(locale)
  const host = await getLocalPagesHost()
  const page = localPages.find((item) => item.slug === slug)
  if (!host || !page) notFound()
  if (!PREVIEW && (await localPageStatus(page)) !== "ready") {
    return (
      <section className="space-y-5">
        <h1 className="text-3xl font-bold tracking-tight">{page.name}</h1>
        <Alert>
          <AlertTitle>
            {locale === "ru"
              ? "Доступен только снимок страницы"
              : "Screenshot only"}
          </AlertTitle>
          <AlertDescription>
            <p>
              {locale === "ru" ? (
                <>
                  В папке GooseUI запустите <code>pnpm dev:pages</code> и
                  обновите страницу.
                </>
              ) : (
                <>
                  Run <code>pnpm dev:pages</code> in the GooseUI directory and
                  reload this page.
                </>
              )}
            </p>
          </AlertDescription>
        </Alert>
        <img
          src={`/api/local-pages/${page.slug}`}
          alt={pick(page.category, locale)}
          className="w-full rounded-xl border"
        />
      </section>
    )
  }
  return (
    <PagePreview
      name={page.name}
      category={pick(page.category, locale)}
      url={PREVIEW ? `/examples/${page.slug}` : `http://${host}:${page.port}/`}
    />
  )
}
