import { NextIntlClientProvider } from "next-intl"
import { setRequestLocale } from "next-intl/server"

export default function BlocksLayout({
  children,
}: {
  children: React.ReactNode
}) {
  // Without it the provider reads headers and the route is rendered on every request
  setRequestLocale("en")
  return <NextIntlClientProvider locale="en">{children}</NextIntlClientProvider>
}
