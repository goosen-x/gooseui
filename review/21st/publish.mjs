import { spawn } from "node:child_process"
import { readFileSync, writeFileSync, mkdirSync, existsSync, chmodSync, renameSync } from "node:fs"
import { join } from "node:path"
import { homedir } from "node:os"
import { createHash } from "node:crypto"
import { runQueue } from "./queue.mjs"
import { readJSON } from "./api.mjs"
import { preparingState, canPublish, acquirePublicationLock, verifyPublishedIdentity } from "./state.mjs"

const work = "/tmp/goose-21st-audit"
const ledgerFile = join(work, "publication-results.json")
const manifest = JSON.parse(readFileSync(join(work, "package-manifest.json"), "utf8"))
const verification = JSON.parse(readFileSync(join(work, "package-verification.json"), "utf8"))
const mode = process.argv[2]
if (!["prepare", "publish", "approve"].includes(mode)) throw new Error("Use prepare, approve or publish")
const releaseLock = acquirePublicationLock(join(work, "publication-runner.lock"))
process.once("exit", releaseLock)
const flag = (name) => process.argv.includes(name) ? process.argv[process.argv.indexOf(name) + 1] : null
const limit = Number(flag("--limit") ?? 100)
const onlySlug = flag("--slug")
const onlySlugs = new Set((flag("--slugs") ?? onlySlug ?? "").split(",").filter(Boolean))
if (mode === "approve" && !onlySlugs.size) throw new Error("Approval requires explicit --slugs listing inspected components")
const ledger = existsSync(ledgerFile) ? JSON.parse(readFileSync(ledgerFile, "utf8")) : {}
const touched = new Set()
const save = () => {
  const current = existsSync(ledgerFile) ? JSON.parse(readFileSync(ledgerFile, "utf8")) : {}
  for (const [slug, record] of Object.entries(current)) if (!touched.has(slug)) ledger[slug] = record
  const temporary = `${ledgerFile}.${process.pid}.tmp`
  writeFileSync(temporary, JSON.stringify(ledger, null, 2), { mode: 0o600 })
  chmodSync(temporary, 0o600)
  renameSync(temporary, ledgerFile)
}

function run(args, stem, entry) {
  return new Promise((resolve, reject) => {
    const child = spawn("21st", args, { stdio: ["ignore", "pipe", "pipe"] })
    let out = "", error = ""
    child.stdout.on("data", (chunk) => {
      out += chunk.toString()
      writeFileSync(`${stem}.json`, out, { mode: 0o600 })
    })
    child.stderr.on("data", (chunk) => {
      error += chunk.toString()
      writeFileSync(`${stem}.log`, error, { mode: 0o600 })
      const created = /Draft created: (draft:[a-f0-9-]+)/.exec(error)
      if (created && ledger[entry.slug].draftRef !== created[1]) {
        ledger[entry.slug].draftRef = created[1]
        save()
      }
    })
    child.on("error", reject)
    child.on("exit", (code) => {
      let result = null
      try { result = JSON.parse(out) } catch {}
      resolve({ code, result, error: error.split("\n").filter((line) => !line.trim().startsWith("http")).slice(-8).join("\n") })
    })
  })
}

async function reconcileReceipt(entry) {
  const auth = JSON.parse(readFileSync(join(homedir(), ".config/21st/auth.json"), "utf8"))
  const headers = { authorization: `Bearer ${auth.token}` }
  let cursor = null, component = null
  do {
    const url = new URL("https://21st.dev/api/v1/component-workspaces?limit=100&status=published&scope=personal")
    if (cursor) url.searchParams.set("component_cursor", cursor)
    const page = await readJSON(url, headers)
    component = page.components?.items?.find((item) => item.slug === entry.remoteSlug)
    cursor = page.components?.nextCursor
  } while (!component && cursor)
  const url = new URL(`https://21st.dev/r/goosen-x/${encodeURIComponent(entry.remoteSlug)}`)
  url.searchParams.set("api_key", auth.token)
  const registry = await readJSON(url, headers)
  if (registry.files?.length !== 1) throw new Error(`Ambiguous published source for ${entry.slug}`)
  return verifyPublishedIdentity(component, entry, registry.files[0].content, readFileSync(entry.componentFile, "utf8"))
}

const entries = Object.values(manifest).filter((entry) => entry.state === "prepared" && (!onlySlugs.size || onlySlugs.has(entry.slug)) && (!process.argv.includes("--existing-only") || entry.componentRef))
let attempted = 0, quotaBlocked = false
await runQueue(entries, async (entry) => {
  if (attempted >= limit) return
  const previous = ledger[entry.slug] ?? {}
  if (["published", "submitted", "published_pending_review_submission", "blocked_external"].includes(previous.phase)) return
  if (!verification.packages[entry.slug]?.passed || verification.packages[entry.slug].sourceHash !== entry.sourceHash || verification.globalErrors.length) {
    console.log(JSON.stringify({ slug: entry.slug, skipped: "TypeScript verification did not pass" })); return
  }
  if (mode === "approve") {
    if (previous.phase !== "prepared" || !previous.draftRef || previous.sourceHash !== entry.sourceHash) throw new Error(`Inspected source no longer matches prepared draft for ${entry.slug}`)
    touched.add(entry.slug)
    ledger[entry.slug] = { ...previous, visualApproved: true, approvedSourceHash: entry.sourceHash }
    save()
    console.log(JSON.stringify({ slug: entry.slug, visualApproved: true, sourceHash: entry.sourceHash }))
    return
  }
  if (mode === "prepare" && previous.phase === "prepared" && previous.sourceHash === entry.sourceHash) return
  if (mode === "publish" && !canPublish(previous, entry)) {
    console.log(JSON.stringify({ slug: entry.slug, skipped: "Requires inspected media from this exact source revision" })); return
  }
  if (previous.providedCoverFile && (previous.providedCoverSourceHash !== entry.sourceHash ||
      createHash("sha256").update(readFileSync(previous.providedCoverFile)).digest("hex") !== previous.providedCoverHash)) {
    throw new Error(`Inspected cover no longer matches the staged source for ${entry.slug}`)
  }
  attempted++
  touched.add(entry.slug)
  ledger[entry.slug] = { ...preparingState(previous, entry), componentRef: entry.componentRef, remoteSlug: entry.remoteSlug, phase: mode === "prepare" ? "preparing" : "publishing" }
  save()
  const args = ["publish", entry.componentFile, "--slug", entry.remoteSlug, "--name", entry.name, "--to", "gooseui", "--registry", "ui", "--demo", entry.demoFile, "--description", entry.description, "--no-open", "--json"]
  if (entry.componentRef) args.push("--component", entry.componentRef)
  if (previous.providedCoverFile) args.push("--preview", previous.providedCoverFile)
  if (previous.draftRef) {
    args.push("--draft", previous.draftRef)
    if (previous.sourceHash === entry.sourceHash && !(mode === "prepare" && previous.providedCoverFile)) args.push("--no-push")
  }
  args.push(mode === "prepare" ? "--prepare" : "--auto")
  const directory = join(work, "remote", entry.slug)
  mkdirSync(directory, { recursive: true })
  console.log(JSON.stringify({ slug: entry.slug, action: mode, componentRef: entry.componentRef, draftRef: previous.draftRef ?? null }))
  const response = await run(args, join(directory, mode), entry)
  if (mode === "publish" && response.result?.state === "published" && !Number.isInteger(response.result.component_id)) {
    response.result = await reconcileReceipt(entry)
  }
  ledger[entry.slug].lastExitCode = response.code
  ledger[entry.slug].lastResult = response.result
  if (response.result?.state === "draft" && mode === "prepare") {
    ledger[entry.slug].draftRef = `draft:${response.result.draft_id}`
    ledger[entry.slug].phase = "prepared"
  } else if (response.result?.state === "published" && mode === "publish") {
    if (entry.componentRef && `component:${response.result.component_id}` !== entry.componentRef) throw new Error(`Existing component ID changed for ${entry.slug}`)
    ledger[entry.slug].phase = "published"
    ledger[entry.slug].componentRef = `component:${response.result.component_id}`
    ledger[entry.slug].url = response.result.url
    save()
    const review = await run([entry.componentRef ? "resubmit" : "submit", entry.remoteSlug, "--json"], join(directory, "review"), entry)
    ledger[entry.slug].reviewSubmission = { state: review.code === 0 ? "submitted" : "blocked", exitCode: review.code, error: review.code === 0 ? null : review.error }
    if (review.code === 0) ledger[entry.slug].phase = "submitted"
  } else {
    ledger[entry.slug].phase = "retry_needed"
    ledger[entry.slug].lastError = response.error
    process.exitCode = quotaBlocked ? 4 : response.code || 1
  }
  save()
  console.log(JSON.stringify({ slug: entry.slug, phase: ledger[entry.slug].phase, exitCode: response.code, resultState: response.result?.state }))
  if (response.code === 4 || response.result?.http_status === 429) {
    quotaBlocked = true
    process.exitCode = 4
  }
}, { concurrency: mode === "approve" ? 1 : Number(flag("--concurrency") ?? 1), shouldStop: () => quotaBlocked || attempted >= limit })
