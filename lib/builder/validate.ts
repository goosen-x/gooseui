import { type Category, getVariant, required, schemas, unique } from "./catalog"
import {
  ProjectError,
  type SiteDocument,
  type SiteIssue,
  siteSchema,
} from "./document"

function join(...parts: (string | number)[]) {
  return parts.filter((part) => part !== "").join(".")
}
// Our custom messages already are codes such as duplicate_id. A refinement
// without a message only says that the field is wrong.
function schemaIssue(
  issue: { code?: string; message: string; path: PropertyKey[] },
  prefix = "",
): SiteIssue {
  return {
    code:
      issue.code === "custom" && /^[a-z]+(_[a-z]+)+$/.test(issue.message)
        ? issue.message
        : "invalid_field",
    path: join(prefix, ...issue.path.map(String)),
  }
}
function sectionLinks(value: unknown, path: string): [string, string][] {
  if (!value || typeof value !== "object") return []
  return Object.entries(value).flatMap(([key, item]) =>
    key === "sectionId" && typeof item === "string"
      ? [[join(path, key), item] as [string, string]]
      : sectionLinks(item, join(path, key)),
  )
}

function shapeIssues(input: unknown): SiteIssue[] {
  const { error } = siteSchema.safeParse(input)
  return (error?.issues ?? []).map((issue) =>
    issue.path[0] === "schemaVersion"
      ? { code: "unsupported_version", path: "schemaVersion" }
      : schemaIssue(issue),
  )
}

export function validateSite(document: SiteDocument): SiteIssue[] {
  const issues = shapeIssues(document)
  if (issues.length) return issues
  document.pages.forEach(({ sections }, pageIndex) => {
    const base = join("pages", pageIndex, "sections")
    const ids = new Set(sections.map((section) => section.id))
    const seen = new Set<string>()
    const checked = new Set<string>()
    const categories: (Category | undefined)[] = []
    sections.forEach((section, index) => {
      const path = join(base, index)
      if (seen.has(section.id))
        issues.push({ code: "duplicate_id", path: join(path, "id") })
      seen.add(section.id)
      const variant = getVariant(section.variant)
      categories.push(variant?.category)
      if (!variant) {
        issues.push({ code: "unknown_variant", path: join(path, "variant") })
        return
      }
      if (section.version !== variant.version) {
        issues.push({
          code: "unsupported_version",
          path: join(path, "version"),
        })
        return
      }
      if (!Object.hasOwn(document.content, section.contentId)) {
        issues.push({ code: "missing_content", path: join(path, "contentId") })
        return
      }
      const contentPath = join("content", section.contentId)
      const content = document.content[section.contentId]
      const parsed = schemas[variant.category].safeParse(content)
      if (!parsed.success) {
        issues.push(
          ...parsed.error.issues.map((i) => schemaIssue(i, contentPath)),
        )
        return
      }
      for (const issue of variant.check?.(parsed.data) ?? [])
        issues.push({ ...issue, path: join(contentPath, issue.path) })
      // Two sections may share a record. Report its links once.
      if (checked.has(section.contentId)) return
      checked.add(section.contentId)
      for (const [link, id] of sectionLinks(parsed.data, contentPath))
        if (!ids.has(id)) issues.push({ code: "missing_section", path: link })
    })
    const count = (name: Category) =>
      categories.filter((category) => category === name).length
    const wrong = unique.filter(
      (name) =>
        count(name) > 1 || (required.includes(name) && count(name) === 0),
    )
    if (wrong.length)
      issues.push({ code: "section_count", path: base, fields: wrong })
    else if (
      categories[0] !== "header" ||
      categories[categories.length - 1] !== "footer"
    )
      issues.push({ code: "section_order", path: base })
  })
  return issues
}

/** Reads a file of a known version. Never migrates or repairs it silently. */
export function parseProject(input: unknown): SiteDocument {
  const issues = validateSite(input as SiteDocument)
  if (issues.length) throw new ProjectError(issues)
  return siteSchema.parse(input)
}
