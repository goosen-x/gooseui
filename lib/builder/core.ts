import { releaseIssues } from "./audit"
import { type Category, getVariant, listVariants, schemas } from "./catalog"
import { company } from "./company"
import { ProjectError, type SiteDocument, type SiteIssue } from "./document"
import { recommendations } from "./layouts"
import { applyChange, type Change, type Result } from "./operations"
import { localBusiness } from "./presets/local-business"
import { parseProject, validateSite } from "./validate"

type Locale = SiteDocument["locale"]
type Layout = ReturnType<typeof listVariants>[number]
export interface CatalogSnapshot {
  variants: readonly Layout[]
  presets: Readonly<Record<string, (locale: Locale) => SiteDocument>>
}
export type CoreChange = Change | { type: "auto"; width: number; id?: string }
export type ProjectCore = ReturnType<typeof createCore>

// Local CLI and visual editor. The two-tier header is also supported by the renderer.
const { id, category, title, version } = getVariant("header-20")!
export const localCatalog: CatalogSnapshot = {
  variants: [...listVariants(), { id, category, title, version }],
  presets: { "local-business": localBusiness },
}

export function createCore(snapshot: CatalogSnapshot) {
  const allowed = new Map(snapshot.variants.map((v) => [v.id, { ...v }]))
  const presets = new Map(Object.entries(snapshot.presets))
  const available = (doc: SiteDocument): SiteIssue[] =>
    doc.pages[0].sections.flatMap((s, i) =>
      allowed.get(s.variant)?.version === s.version
        ? []
        : [
            {
              code: "unavailable_variant",
              path: "pages.0.sections." + i + ".variant",
            },
          ],
    )
  function parse(input: unknown) {
    const doc = parseProject(input)
    const issues = available(doc)
    if (issues.length) throw new ProjectError(issues)
    return doc
  }
  function validate(doc: SiteDocument) {
    const issues = validateSite(doc)
    return issues.length ? issues : available(doc)
  }
  function recommend(doc: SiteDocument, width = 1280) {
    if (!Number.isFinite(width) || width <= 0)
      throw new ProjectError([{ code: "invalid_width", path: "width" }])
    return recommendations(parse(doc), [...allowed.values()], width)
  }
  return {
    company(doc: SiteDocument) {
      return company(parse(doc))
    },
    recommend,
    audit(doc: SiteDocument) {
      const issues = validate(doc)
      return issues.length ? issues : releaseIssues(doc)
    },
    listVariants(category?: Category) {
      return [...allowed.values()]
        .filter((v) => !category || v.category === category)
        .map((v) => ({ ...v }))
    },
    createProject(preset: string, locale: Locale) {
      const build = presets.get(preset)
      if (!build)
        throw new ProjectError([{ code: "unknown_preset", path: "preset" }])
      return parse(structuredClone(build(locale)))
    },
    parseProject: parse,
    validateSite: validate,
    checkVariant(id: string, content: unknown): SiteIssue[] {
      const variant = getVariant(id)
      if (!variant || !allowed.has(id))
        return [{ code: "unknown_variant", path: "variant" }]
      const result = schemas[variant.category].safeParse(content)
      if (!result.success)
        return result.error.issues.map((i) => ({
          code: "invalid_field",
          path: i.path.join("."),
        }))
      return variant.check?.(result.data) ?? []
    },
    applyChange(doc: SiteDocument, change: CoreChange): Result {
      const inputIssues = validate(doc)
      if (inputIssues.length)
        return { ok: false, value: doc, issues: inputIssues }
      if (change.type === "auto") {
        if (!Number.isFinite(change.width) || change.width <= 0)
          return {
            ok: false,
            value: doc,
            issues: [{ code: "invalid_width", path: "width" }],
          }
        const choices = recommendations(
          doc,
          [...allowed.values()],
          change.width,
        )
        if (change.id !== undefined && !choices.some((c) => c.id === change.id))
          return {
            ok: false,
            value: doc,
            issues: [{ code: "missing_section", path: "id" }],
          }
        const next = structuredClone(doc)
        let changed = false
        for (const [index, s] of next.pages[0].sections.entries()) {
          if (change.id !== undefined && change.id !== s.id) continue
          const variant = choices[index].variant
          if (variant === s.variant) continue
          s.variant = variant
          s.version = allowed.get(variant)!.version
          changed = true
        }
        const issues = validate(next)
        return issues.length
          ? { ok: false, value: doc, issues }
          : { ok: true, value: next, changed }
      }
      const result = applyChange(doc, change)
      const issues = result.ok ? available(result.value) : result.issues
      if (!issues.length) return result
      const failure = { ok: false as const, value: doc, issues }
      if (change.type !== "add" && change.type !== "replace") return failure
      const current =
        change.type === "add"
          ? undefined
          : doc.pages[0].sections.find((s) => s.id === change.id)?.variant
      if (change.type === "replace" && !current) return failure
      const category = getVariant(current ?? change.variant)?.category
      const alternatives = [...allowed.values()]
        .filter((v) => {
          if (
            v.category !== category ||
            v.id === current ||
            v.id === change.variant
          )
            return false
          const trial = applyChange(doc, { ...change, variant: v.id })
          return trial.ok && !available(trial.value).length
        })
        .map((v) => v.id)
      return { ...failure, alternatives }
    },
  }
}
