import { readFileSync, writeFileSync, mkdirSync, existsSync } from "node:fs"
import { homedir } from "node:os"
import { join } from "node:path"

const work = "/tmp/goose-21st-audit"
const auth = JSON.parse(readFileSync(join(homedir(), ".config/21st/auth.json"), "utf8"))
const ledger = JSON.parse(readFileSync(join(work, "publication-results.json"), "utf8"))
const manifest = JSON.parse(readFileSync(join(work, "package-manifest.json"), "utf8"))
const reportFile = join(work, "media-inspection.json")
const report = existsSync(reportFile) ? JSON.parse(readFileSync(reportFile, "utf8")) : {}
for (const [slug, entry] of Object.entries(ledger)) {
  if (entry.phase !== "prepared" || !entry.draftRef) continue
  if (report[slug]?.sourceHash === entry.sourceHash && report[slug]?.draftRef === entry.draftRef && report[slug]?.light && report[slug]?.dark) continue
  try {
    const id = entry.draftRef.replace(/^draft:/, "")
    const response = await fetch(`https://21st.dev/api/v1/components/drafts/${id}/review`, {
      headers: { authorization: `Bearer ${auth.token}` }, signal: AbortSignal.timeout(60000),
    })
    if (!response.ok) throw new Error(`Review HTTP ${response.status}`)
    const review = await response.json()
    if (!Array.isArray(review.demos)) throw new Error("Review media is still being provisioned")
    const cover = review.media?.[review.demos[0].slug]?.cover
    if (cover?.state !== "ready") throw new Error(`Cover ${cover?.state ?? "missing"}`)
    const directory = join(work, "media", slug)
    mkdirSync(directory, { recursive: true })
    const item = { slug, draftRef: entry.draftRef, sourceHash: entry.sourceHash, remoteSourceHash: review.sourceHash, sourceHashMatches: entry.sourceHash === manifest[slug]?.sourceHash }
    for (const [theme, url] of [["light", cover.url], ["dark", cover.darkUrl]]) {
      if (!url) continue
      const image = await fetch(url, { signal: AbortSignal.timeout(60000) })
      if (!image.ok || !image.headers.get("content-type")?.startsWith("image/")) throw new Error(`Cover download HTTP ${image.status}`)
      const path = join(directory, `${theme}.png`)
      writeFileSync(path, new Uint8Array(await image.arrayBuffer()))
      item[theme] = path
    }
    report[slug] = item
    console.log(JSON.stringify({ slug, images: [item.light, item.dark].filter(Boolean).length, sourceHashMatches: item.sourceHashMatches }))
  } catch (error) { console.log(JSON.stringify({ slug, error: error.message })) }
  writeFileSync(reportFile, JSON.stringify(report, null, 2))
}
