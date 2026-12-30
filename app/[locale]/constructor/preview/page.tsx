import { notFound } from "next/navigation"
import { setRequestLocale } from "next-intl/server"
import { Canvas } from "@/components/builder/canvas"
import { BUILDER_ENABLED } from "@/lib/config/features"

export const metadata = {
  title: "GooseUI Preview",
  robots: { index: false, follow: false },
}
export default async function Page({
  params,
}: {
  params: Promise<{ locale: string }>
}) {
  if (!BUILDER_ENABLED) notFound()
  setRequestLocale((await params).locale)
  return <Canvas />
}
