import { notFound } from "next/navigation"
import { setRequestLocale } from "next-intl/server"
import { InfiniteGridDemo } from "@/app/[locale]/(docs)/docs/components/infinite-grid/infinite-grid-demo"
import { BLOCKS_ENABLED } from "@/lib/config/features"

export const metadata = {
  title: { absolute: "Infinite Grid" },
  robots: { index: false },
}

/** Full-screen draft of the component. The docs page of a draft is closed on preview. */
export default async function Page({
  params,
}: {
  params: Promise<{ locale: string }>
}) {
  if (!BLOCKS_ENABLED) notFound()
  const { locale } = await params
  setRequestLocale(locale)
  return (
    <main>
      <h1 className="sr-only">Infinite Grid</h1>
      <InfiniteGridDemo
        ru={locale === "ru"}
        wheel
        className="h-svh max-h-none rounded-none"
      />
    </main>
  )
}
