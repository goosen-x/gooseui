import { readFile } from "node:fs/promises"
import { join } from "node:path"
import { localPages } from "@/lib/config/local-pages"
import { getLocalPagesHost } from "@/lib/local-pages"

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ slug: string }> },
) {
  if (process.env.NODE_ENV !== "development" || !(await getLocalPagesHost()))
    return new Response(null, { status: 404 })
  const { slug } = await params
  const page = localPages.find((item) => item.slug === slug)
  if (!page) return new Response(null, { status: 404 })
  const preview = await readFile(
    join(process.cwd(), ".local-pages", page.slug + ".png"),
  ).catch(() => null)
  if (!preview) return new Response(null, { status: 404 })
  return new Response(new Uint8Array(preview), {
    headers: {
      "Content-Type": "image/png",
      "Cache-Control": "private, no-store",
      "X-Robots-Tag": "noindex",
    },
  })
}
