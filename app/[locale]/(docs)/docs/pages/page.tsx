import { ArrowRight } from "lucide-react"
import { setRequestLocale } from "next-intl/server"
import { DocsLink } from "@/components/docs/docs-link"
import { pick } from "@/i18n/dict"
import { PREVIEW } from "@/lib/config/features"
import { localPages, pagesTitle } from "@/lib/config/local-pages"
import {
  Card,
  CardAction,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/registry/gooseui/ui/card"

type Props = { params: Promise<{ locale: string }> }

export async function generateMetadata({ params }: Props) {
  return { title: pick(pagesTitle, (await params).locale) }
}

export default async function Pages({ params }: Props) {
  const { locale } = await params
  setRequestLocale(locale)
  return (
    <section className="space-y-7">
      <h1 className="text-4xl font-bold tracking-tight">
        {pick(pagesTitle, locale)}
      </h1>
      <div className="grid gap-6 md:grid-cols-2">
        {localPages.map((page) => (
          <DocsLink
            key={page.slug}
            href={`/docs/pages/${page.slug}`}
            className="group min-w-0 rounded-xl focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"
          >
            <Card className="h-full gap-0 overflow-hidden py-0 transition-colors group-hover:border-foreground/30">
              <img
                src={
                  PREVIEW
                    ? `/examples/${page.slug}/preview.png`
                    : `/api/local-pages/${page.slug}`
                }
                alt=""
                width={1280}
                height={880}
                className="aspect-[16/10] w-full border-b bg-muted object-cover object-top"
              />
              <CardHeader className="gap-1 px-5 py-4">
                <CardTitle className="text-lg tracking-tight">
                  {page.name}
                </CardTitle>
                <CardDescription>{pick(page.category, locale)}</CardDescription>
                <CardAction className="self-center text-muted-foreground group-hover:text-foreground">
                  <ArrowRight
                    aria-hidden="true"
                    className="size-5 motion-safe:transition-transform motion-safe:group-hover:translate-x-1"
                  />
                </CardAction>
              </CardHeader>
            </Card>
          </DocsLink>
        ))}
      </div>
    </section>
  )
}
