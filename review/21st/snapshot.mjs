import { readFileSync, writeFileSync, mkdirSync } from "node:fs"
import { join } from "node:path"

const work = "/tmp/goose-21st-audit"
const manifest = JSON.parse(readFileSync(join(work, "package-manifest.json"), "utf8"))
const ledger = JSON.parse(readFileSync(join(work, "publication-results.json"), "utf8"))
const verification = JSON.parse(readFileSync(join(work, "package-verification.json"), "utf8"))
const audit = JSON.parse(readFileSync(join(work, "remote-audit.json"), "utf8"))
const runtime = JSON.parse(readFileSync(join(work, "runtime-verification.json"), "utf8"))
const interactions = JSON.parse(readFileSync(join(work, "interaction-verification.json"), "utf8"))
const session = JSON.parse(readFileSync(join(work, "session-state.json"), "utf8"))
const items = {}
for (const [slug, entry] of Object.entries(ledger)) {
  items[slug] = Object.fromEntries(["componentRef", "remoteSlug", "sourceHash", "phase", "draftRef", "url", "lastExitCode", "visualApproved", "approvedSourceHash", "blockReason", "providedCoverFile", "providedCoverHash"].filter((key) => entry[key] !== undefined).map((key) => [key, entry[key]]))
  if (entry.reviewSubmission) items[slug].reviewSubmission = Object.fromEntries(["state", "httpStatus", "exitCode", "reason"].filter((key) => entry.reviewSubmission[key] !== undefined).map((key) => [key, entry.reviewSubmission[key]]))
}
const published = (entry) => ["published", "submitted"].includes(entry.phase)
const isNew = (slug) => manifest[slug] && !manifest[slug].componentRef
const status = { generatedAt: new Date().toISOString(), library: "gooseui", site: "https://goose.21st.dev",
  originalComponents: 84, missingTargets: 58, revisionTargets: 24,
  preparedSourcePairs: Object.values(manifest).filter((entry) => entry.state === "prepared").length + 2,
  strictTypeCheckedPairs: verification.checked, runtimeCheckedPairs: runtime.checked,
  interactionCheckedPairs: Object.keys(interactions).length,
  continuation: session.continuation ?? null,
  progress: { updatedExisting: Object.entries(items).filter(([slug, entry]) => !isNew(slug) && published(entry)).length,
    resubmittedExisting: Object.entries(items).filter(([slug, entry]) => !isNew(slug) && entry.phase === "submitted").length,
    newPublished: Object.entries(items).filter(([slug, entry]) => isNew(slug) && published(entry)).length,
    blockedReview: Object.values(items).filter((entry) => entry.reviewSubmission?.state === "blocked").length,
    blockedPublication: Object.values(items).filter((entry) => entry.phase === "blocked_external").length },
  remoteAudit: { generatedAt: audit.generatedAt, currentComponents: audit.currentComponents, added: audit.added, allowance: audit.allowance, errors: audit.errors },
  pendingMissing: Object.values(manifest).filter((entry) => !entry.componentRef && !published(items[entry.slug] ?? {})).map(({ slug }) => slug),
  items }
mkdirSync("review/21st/artifacts", { recursive: true })
writeFileSync("review/21st/artifacts/status.json", JSON.stringify(status, null, 2))
console.log(JSON.stringify(status.progress))
