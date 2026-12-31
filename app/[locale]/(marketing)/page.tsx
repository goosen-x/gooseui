import { setRequestLocale } from "next-intl/server"
import { Blocks } from "@/components/landing/blocks"
import { ComponentPreview } from "@/components/landing/component-preview"
import { CoreDemo } from "@/components/landing/core-demo"
import { CTA } from "@/components/landing/cta"
import { Examples } from "@/components/landing/examples"
import { FAQ } from "@/components/landing/faq"
import { Agents, Features } from "@/components/landing/features"
import { Hero } from "@/components/landing/hero"
import s from "@/components/landing/home.module.css"
import { pick } from "@/i18n/dict"
import { pageMetadata } from "@/lib/seo/page-metadata"

const title = {
  en: "GooseUI — React UI component library for shadcn/ui",
  ru: "GooseUI — библиотека UI-компонентов для React и shadcn/ui",
}

const description = {
  ru: "Готовые компоненты и блоки для сайтов. Попробуйте примеры GooseUI в браузере и скопируйте код для React с Tailwind или CSS Modules либо для обычной страницы на HTML и CSS.",
  en: "Try GooseUI components and page blocks in your browser. Copy examples for React with Tailwind or CSS Modules, or build with standalone HTML and CSS.",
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
    description: pick(description, locale),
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

  const ru = locale === "ru"
  return (
    <div className={s.home}>
      <Hero ru={ru} />
      <ComponentPreview ru={ru} />
      <Blocks ru={ru} />
      <Examples ru={ru} />
      <CoreDemo ru={ru} />
      <Agents ru={ru} />
      <Features ru={ru} />
      <FAQ ru={ru} />
      <CTA ru={ru} />
    </div>
  )
}
