import { readFileSync, writeFileSync } from "node:fs"
import { homedir } from "node:os"
import { join } from "node:path"
import { runQueue } from "./queue.mjs"
import { readJSON } from "./api.mjs"

const work = "/tmp/goose-21st-audit"
const auth = JSON.parse(readFileSync(join(homedir(), ".config/21st/auth.json"), "utf8"))
const baseline = JSON.parse(readFileSync(join(work, "components-current.json"), "utf8")).components.items
const manifest = JSON.parse(readFileSync(join(work, "package-manifest.json"), "utf8"))
const ledger = JSON.parse(readFileSync(join(work, "publication-results.json"), "utf8"))
const headers = { authorization: `Bearer ${auth.token}` }
const components = []
let cursor = null, allowance
do {
  const url = new URL("https://21st.dev/api/v1/component-workspaces?limit=100&status=published&scope=personal")
  if (cursor) url.searchParams.set("component_cursor", cursor)
  const page = await readJSON(url, headers)
  components.push(...page.components.items)
  cursor = page.components.nextCursor
  allowance = page.draftAllowance ?? allowance
} while (cursor)
const byRef = new Map(components.map((entry) => [entry.ref, entry]))
const errors = []
for (const original of baseline) {
  const current = byRef.get(original.ref)
  if (!current || current.slug !== original.slug || current.library?.id !== "48aedfd3-0dbc-4aba-9752-008f5f508415") errors.push(`Original identity/library changed: ${original.ref}`)
  if (original.reviewStatus === "featured" && JSON.stringify([current?.name, current?.reviewStatus, current?.visibility]) !== JSON.stringify([original.name, original.reviewStatus, original.visibility])) errors.push(`Featured component changed: ${original.slug}`)
}
const slugs = components.map((entry) => entry.slug)
if (new Set(slugs).size !== slugs.length) errors.push("Duplicate component slugs")
const allowedNew = new Set(Object.values(manifest).filter((entry) => !entry.componentRef).map((entry) => entry.remoteSlug))
for (const entry of components.filter((item) => !baseline.some((old) => old.ref === item.ref))) {
  if (!allowedNew.has(entry.slug) || entry.library?.slug !== "gooseui") errors.push(`Unexpected new component: ${entry.slug}`)
}
const sourceChecks = {}
if (process.argv.includes("--sources")) {
  await runQueue(Object.entries(ledger).filter(([, entry]) => ["published", "submitted"].includes(entry.phase)), async ([slug, entry]) => {
    try {
      const current = byRef.get(entry.componentRef)
      if (!current || current.slug !== (entry.remoteSlug ?? slug)) throw new Error("Published component identity missing")
      let file = manifest[slug]?.componentFile
      if (slug === "animated-timer") file = join(work, "rejected-demos/animated-timer.tsx")
      if (slug === "custom-toast") file = join(work, "rejected-demos/toast.tsx")
      const url = new URL(`https://21st.dev/r/goosen-x/${encodeURIComponent(current.slug)}`)
      url.searchParams.set("api_key", auth.token)
      const registry = await readJSON(url, headers)
      if (registry.files?.length !== 1 || registry.files[0].content !== readFileSync(file, "utf8")) throw new Error("Published source differs from staged component")
      sourceChecks[slug] = { passed: true, componentRef: current.ref }
    } catch (error) { sourceChecks[slug] = { passed: false, error: error.message }; errors.push(`${slug}: ${error.message}`) }
  }, { concurrency: 3 })
}
const result = { generatedAt: new Date().toISOString(), originalComponents: baseline.length, currentComponents: components.length,
  added: components.length - baseline.length, allowance, reviewStates: components.reduce((counts, entry) => ({ ...counts, [entry.reviewStatus]: (counts[entry.reviewStatus] ?? 0) + 1 }), {}),
  sourceChecks, errors, components: components.map(({ ref, name, slug, library, visibility, reviewStatus }) => ({ ref, name, slug, library: library?.slug, visibility, reviewStatus })) }
writeFileSync(join(work, "remote-audit.json"), JSON.stringify(result, null, 2))
console.log(JSON.stringify({ ...result, components: undefined, sourceChecks: process.argv.includes("--sources") ? sourceChecks : undefined }, null, 2))
if (errors.length) process.exitCode = 1
