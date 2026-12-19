import { notFound } from "next/navigation"
import { getLocalPagesHost } from "@/lib/local-pages"

export const metadata = { robots: { index: false, follow: false } }

export default async function PagesLayout({
  children,
}: {
  children: React.ReactNode
}) {
  if (!(await getLocalPagesHost())) notFound()
  return children
}
