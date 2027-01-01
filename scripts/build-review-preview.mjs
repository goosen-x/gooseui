import { readFile, writeFile } from "node:fs/promises"
import { draftBuild } from "../lib/review-build.ts"
import drafts from "../registry.drafts.json" with { type: "json" }

// Preview has no access to the owner's review API. Export only build metadata.
const builds = await Promise.all(drafts.items.map(draftBuild))
const manifests = {}
for (const { name } of drafts.items) {
  try {
    const { verdict, jsAfter } = JSON.parse(
      await readFile(`review/manifests/${name}.json`, "utf8"),
    )
    manifests[name] = { verdict, jsAfter }
  } catch (error) {
    if (error.code !== "ENOENT") throw error
  }
}
await writeFile(
  "public/r-drafts/review.json",
  JSON.stringify({ builds, manifests }),
)
