import { NextIntlClientProvider } from "next-intl"

export default function BlocksLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return <NextIntlClientProvider locale="en">{children}</NextIntlClientProvider>
}
