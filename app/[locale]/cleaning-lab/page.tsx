import { notFound } from "next/navigation"
import { setRequestLocale } from "next-intl/server"
import { SiteRenderer } from "@/components/builder/site-renderer"
import cleaning from "@/examples/presets/cleaning.gooseui.json"
import { parseProject } from "@/lib/builder/validate"
import { BLOCKS_ENABLED } from "@/lib/config/features"

const project = parseProject(cleaning)

export const metadata = {
  title: { absolute: project.pages[0].title ?? "GooseUI" },
  description: project.pages[0].description,
  robots: { index: false },
}

export default async function Page({
  params,
}: {
  params: Promise<{ locale: string }>
}) {
  if (!BLOCKS_ENABLED) notFound()
  setRequestLocale((await params).locale)
  return <SiteRenderer document={project} path="/" />
}
