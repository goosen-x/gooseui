import { existsSync } from "node:fs"
import { headers } from "next/headers"
import { PREVIEW } from "@/lib/config/features"
import { localPagesHost } from "@/lib/config/local-pages"

export async function getLocalPagesHost() {
  if (PREVIEW) return "preview.gooseui.pro"
  if (process.env.NODE_ENV !== "development") return null
  if (!existsSync(".local-pages/root")) return null
  return localPagesHost(await headers())
}
