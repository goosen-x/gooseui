import { notFound } from "next/navigation"
import { setRequestLocale } from "next-intl/server"
import { Editor } from "@/components/builder/editor"
import { BUILDER_ENABLED } from "@/lib/config/features"

export const metadata = {
  title: "GooseUI Builder",
  robots: { index: false, follow: false },
}

export default async function Page({
  params,
}: {
  params: Promise<{ locale: string }>
}) {
  if (!BUILDER_ENABLED) notFound()
  const { locale } = await params
  setRequestLocale(locale)
  return <Editor ru={locale === "ru"} />
}
