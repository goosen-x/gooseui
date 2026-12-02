import { findItem, type Kind, llmsItems, pageMarkdown } from "@/lib/llms"

// Отдаётся по адресу /docs/<kind>/<slug>.md (rewrite в next.config.ts).
export const dynamic = "force-static"
export const dynamicParams = false

export function generateStaticParams() {
  return llmsItems().flatMap((s) =>
    s.items.map((i) => ({ kind: s.kind, slug: i.slug })),
  )
}

export async function GET(
  _: Request,
  { params }: { params: Promise<{ kind: string; slug: string }> },
) {
  const { kind, slug } = await params
  const item = findItem(kind, slug)
  if (!item) return new Response("Not found", { status: 404 })
  return new Response(pageMarkdown(kind as Kind, item), {
    headers: { "Content-Type": "text/markdown; charset=utf-8" },
  })
}
