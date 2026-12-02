import { sitemapIndexResponse } from "@/lib/sitemap"

export const dynamic = "force-static"

export function GET() {
  return sitemapIndexResponse()
}
