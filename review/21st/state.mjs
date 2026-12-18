export function preparingState(previous, entry) {
  const unchanged = previous.sourceHash === entry.sourceHash
  return {
    ...previous,
    sourceHash: entry.sourceHash,
    visualApproved: unchanged && previous.visualApproved === true,
    approvedSourceHash: unchanged ? previous.approvedSourceHash ?? null : null,
  }
}

export function canPublish(previous, entry) {
  return Boolean(previous.phase !== "blocked_external" && previous.draftRef && previous.visualApproved === true &&
    previous.sourceHash === entry.sourceHash && previous.approvedSourceHash === entry.sourceHash)
}
export function verifyPublishedIdentity(component, entry, remoteCode, stagedCode) {
  if (!component || component.slug !== entry.remoteSlug || component.library?.slug !== "gooseui" ||
      component.scope?.slug !== "goosen-x" || component.status !== "published" ||
      !Number.isInteger(component.id) || component.ref !== `component:${component.id}` ||
      (entry.componentRef && component.ref !== entry.componentRef) || remoteCode !== stagedCode) {
    throw new Error(`Could not verify published identity and source for ${entry.slug}`)
  }
  return { state: "published", component_id: component.id,
    url: `https://21st.dev/@goosen-x/components/${entry.remoteSlug}`, verifiedFromRegistry: true }
}

import { readFileSync, writeFileSync, unlinkSync } from "node:fs"
import { randomUUID } from "node:crypto"


export function acquirePublicationLock(file) {
  const token = randomUUID()
  const create = () => writeFileSync(file, JSON.stringify({ pid: process.pid, token }), { flag: "wx", mode: 0o600 })
  try { create() } catch (error) {
    if (error.code !== "EEXIST") throw error
    const previous = JSON.parse(readFileSync(file, "utf8"))
    let active = true
    try { process.kill(previous.pid, 0) } catch (check) { if (check.code === "ESRCH") active = false }
    if (active) throw new Error(`Publication runner already running (${previous.pid})`)
    unlinkSync(file)
    create()
  }
  return () => {
    try { if (JSON.parse(readFileSync(file, "utf8")).token === token) unlinkSync(file) } catch (error) { if (error.code !== "ENOENT") throw error }
  }
}
