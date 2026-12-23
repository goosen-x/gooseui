import { setRequestLocale } from "next-intl/server"
import { BackgroundPattern } from "@/components/landing/background-pattern"
import { ComponentPreview } from "@/components/landing/component-preview"
import { CTA } from "@/components/landing/cta"
import { FAQ } from "@/components/landing/faq"
import { Features } from "@/components/landing/features"
import { Hero } from "@/components/landing/hero"
import { pick } from "@/i18n/dict"
import { siteConfig } from "@/lib/config/navigation"
import { pageMetadata } from "@/lib/seo/page-metadata"

const title = {
  en: "GooseUI: React components for shadcn/ui",
  ru: "GooseUI: компоненты React для shadcn/ui",
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>
}) {
  const { locale } = await params
  const metadata = pageMetadata({
    locale,
    path: "",
    title: pick(title, locale),
    description: pick(siteConfig.description, locale),
  })
  // Без шаблона «… | GooseUI»: название уже в начале.
  return { ...metadata, title: { absolute: pick(title, locale) } }
}

export default async function HomePage({
  params,
}: {
  params: Promise<{ locale: string }>
}) {
  const { locale } = await params
  setRequestLocale(locale)

  return (
    <div className="relative">
      {/* Hero Section with Background */}
      <div className="relative overflow-hidden">
        <BackgroundPattern />
        <Hero />
      </div>

      {/* Features */}
      <Features />

      {/* Component Preview */}
      <ComponentPreview />

      {/* FAQ */}
      <FAQ />

      {/* CTA */}
      <CTA />
    </div>
  )
}
