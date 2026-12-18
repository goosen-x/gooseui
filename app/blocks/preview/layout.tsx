import { notFound } from "next/navigation"
import { NextIntlClientProvider } from "next-intl"
import { BLOCKS_ENABLED } from "@/lib/config/features"

export default function BlocksLayout({
  children,
}: {
  children: React.ReactNode
}) {
  if (!BLOCKS_ENABLED) notFound()
  return <NextIntlClientProvider locale="en">{children}</NextIntlClientProvider>
}
