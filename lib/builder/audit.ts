import { dial } from "./company"
import type { SiteDocument, SiteIssue } from "./document"
import { exportNotes } from "./export/manifest"

// Static checks of a validated project. Never send a request to a URL in user data.
export function releaseIssues(doc: SiteDocument) {
  const issues: SiteIssue[] = []
  const page = doc.pages[0]
  const ids = new Set(page.sections.map((s) => s.id))
  const used = new Set(page.sections.map((s) => s.contentId))
  const missing = new Set(exportNotes(doc).missing)
  const issue = (code: string, path: string) => issues.push({ code, path })
  function check(value: unknown, path: string, key: string) {
    if (value && typeof value === "object") {
      const target = "target" in value ? value.target : value
      if (
        "label" in value &&
        typeof value.label === "string" &&
        target &&
        typeof target === "object" &&
        "href" in target &&
        typeof target.href === "string"
      ) {
        if (
          target.href.startsWith("tel:") &&
          /^\+?[\d\s.()-]+$/.test(value.label) &&
          dial(value.label) !== target.href.slice(4)
        )
          issue("phone_mismatch", path + ".label")
        if (
          target.href.startsWith("mailto:") &&
          value.label.includes("@") &&
          value.label.trim() !== target.href.slice(7)
        )
          issue("email_mismatch", path + ".label")
      }
      if (
        "kind" in value &&
        (value.kind === "phone" || value.kind === "email")
      ) {
        const prefix = value.kind === "phone" ? "tel:" : "mailto:"
        if (
          !("href" in value) ||
          typeof value.href !== "string" ||
          !value.href.startsWith(prefix)
        )
          issue("missing_contact_link", path + ".href")
      }
      for (const [k, v] of Object.entries(value)) check(v, path + "." + k, k)
      return
    }
    if (
      typeof value !== "string" ||
      ["id", "contentId", "sectionId", "variant"].includes(key)
    )
      return
    if (key === "delivery" && value === "demo") {
      issue("demo_form", path)
      return
    }
    if (
      /^(demo|demo clinic|демо-клиника|todo|tbd|lorem ipsum)$/i.test(
        value.trim(),
      ) ||
      /\.example(?:$|\/)|example\.(com|org|net)\b|^tel:\+?\d?0{6}|вымышленн|демонстрационный сайт/i.test(
        value,
      )
    )
      issue("placeholder", path)
    if (!value.startsWith("/")) return
    const target = value.split(/[?#]/, 1)[0]
    if (key === "src" && missing.has(target)) issue("missing_asset", path)
    if (!["href", "searchAction", "mapHref"].includes(key)) return
    if (key === "searchAction" || target !== page.path) {
      issue("unresolved_page", path)
      return
    }
    const hash = value.indexOf("#")
    if (hash >= 0) {
      let anchor = value.slice(hash + 1)
      try {
        anchor = decodeURIComponent(anchor)
      } catch {
        anchor = ""
      }
      if (!ids.has(anchor)) issue("missing_section", path)
    } else if (!path.endsWith(".brand.href")) issue("empty_action", path)
  }
  if (!page.title) issue("missing_title", "pages.0.title")
  if (!page.sections.some((s) => s.variant.startsWith("hero-")))
    issue("missing_hero", "pages.0.sections")
  check(page.title, "pages.0.title", "title")
  check(page.description, "pages.0.description", "description")
  for (const [key, data] of Object.entries(doc.content)) {
    if (!used.has(key)) issue("unused_content", "content." + key)
    else check(data, "content." + key, "")
  }
  return issues
}
