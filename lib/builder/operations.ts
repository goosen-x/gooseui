import { getVariant, listVariants } from "./catalog"
import { type Company, editCompany } from "./company"
import type { SiteDocument, SiteIssue, SiteSection } from "./document"
import { validateSite } from "./validate"

export type Change =
  | { type: "company"; values: Company }
  | { type: "settings"; theme?: SiteDocument["theme"]; title?: string }
  | {
      type: "add"
      id: string
      variant: string
      content: unknown
      before?: string
    }
  | { type: "move"; id: string; before: string }
  | { type: "replace"; id: string; variant: string }
  | { type: "tone"; id: string; tone?: SiteSection["tone"] }
  | { type: "content"; id: string; content: unknown }
  | { type: "duplicate"; id: string; newId: string }
  | { type: "remove"; id: string }

export type Result =
  | { ok: true; value: SiteDocument; changed: boolean }
  | {
      ok: false
      value: SiteDocument
      issues: SiteIssue[]
      alternatives?: string[]
    }

function edit(next: SiteDocument, change: Change): SiteIssue | null {
  const { sections } = next.pages[0]
  const at = (id: string) => sections.findIndex((section) => section.id === id)
  if (change.type === "company") return editCompany(next, change.values)
  if (change.type === "settings") {
    if (change.title !== undefined) next.pages[0].title = change.title
    if (change.theme !== undefined) next.theme = change.theme
    return null
  }
  const index = at(change.id)
  // Content of a removed section may stay in the file, so avoid its key too.
  const taken = (id: string) => at(id) >= 0 || Object.hasOwn(next.content, id)

  if (change.type === "add") {
    const variant = getVariant(change.variant)
    if (!variant) return { code: "unknown_variant", path: "variant" }
    if (taken(change.id)) return { code: "duplicate_id", path: "id" }
    // By default a new section goes above the footer.
    const place =
      change.before === undefined ? sections.length - 1 : at(change.before)
    if (place < 0) return { code: "missing_section", path: "before" }
    next.content[change.id] = structuredClone(change.content)
    sections.splice(place, 0, {
      id: change.id,
      variant: variant.id,
      version: variant.version,
      contentId: change.id,
    })
    return null
  }
  if (index < 0) return { code: "missing_section", path: "id" }
  const section = sections[index]
  switch (change.type) {
    case "move": {
      if (at(change.before) < 0)
        return { code: "missing_section", path: "before" }
      if (change.before === change.id) return null
      sections.splice(index, 1)
      sections.splice(at(change.before), 0, section)
      return null
    }
    case "replace": {
      const variant = getVariant(change.variant)
      if (!variant) return { code: "unknown_variant", path: "variant" }
      if (variant.category !== getVariant(section.variant)?.category)
        return { code: "other_category", path: "variant" }
      section.variant = variant.id
      section.version = variant.version
      return null
    }
    case "tone":
      if (change.tone) section.tone = change.tone
      else delete section.tone
      return null
    case "content":
      next.content[section.contentId] = structuredClone(change.content)
      return null
    case "duplicate":
      if (taken(change.newId)) return { code: "duplicate_id", path: "newId" }
      next.content[change.newId] = structuredClone(
        next.content[section.contentId],
      )
      sections.splice(index + 1, 0, {
        ...section,
        id: change.newId,
        contentId: change.newId,
      })
      return null
    case "remove":
      sections.splice(index, 1)
      if (!sections.some((other) => other.contentId === section.contentId))
        delete next.content[section.contentId]
      return null
  }
}

/** Returns a new document or the untouched input with reasons. */
export function applyChange(document: SiteDocument, change: Change): Result {
  const next = structuredClone(document)
  const problem = edit(next, change)
  const issues = problem ? [problem] : validateSite(next)
  if (!issues.length)
    return {
      ok: true,
      value: next,
      changed: JSON.stringify(next) !== JSON.stringify(document),
    }
  const failure = { ok: false as const, value: document, issues }
  if (change.type !== "replace") return failure
  const current = document.pages[0].sections.find((s) => s.id === change.id)
  const category = current && getVariant(current.variant)?.category
  if (!category) return failure
  return {
    ...failure,
    alternatives: listVariants(category)
      .map((variant) => variant.id)
      .filter((variant) => {
        if (variant === current.variant) return false
        const trial = structuredClone(document)
        return (
          !edit(trial, { ...change, variant }) && !validateSite(trial).length
        )
      }),
  }
}
