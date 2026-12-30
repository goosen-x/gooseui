import { type Category, getVariant, type SectionContent } from "./catalog"
import type { SiteDocument } from "./document"

type Layout = { id: string; category: Category; version: number }
function longest(value: unknown): number {
  if (typeof value === "string") return value.length
  if (!value || typeof value !== "object") return 0
  return Object.entries(value).reduce(
    (max, [key, item]) =>
      ["href", "id", "src", "mapEmbed", "mapHref", "sectionId"].includes(key)
        ? max
        : Math.max(max, longest(item)),
    0,
  )
}

// Preferences are evaluated only among compatible variants. A sole compatible
// variant or a tie without a preference keeps the user's current layout.
export function recommendations(
  doc: SiteDocument,
  allowed: readonly Layout[],
  width: number,
) {
  const narrow = width < 640
  return doc.pages[0].sections.map((section) => {
    const current = getVariant(section.variant)!
    const data = doc.content[section.contentId]
    const options = allowed.filter(
      (v) =>
        v.category === current.category &&
        v.version === getVariant(v.id)?.version &&
        !getVariant(v.id)?.check?.(data).length,
    )
    const has = (id: string) => options.some((v) => v.id === id)
    function pick(id: string, reason: string) {
      return {
        id: section.id,
        from: section.variant,
        variant: has(id) ? id : section.variant,
        reason: has(id) ? reason : "compatible",
      }
    }
    if (options.length <= 1) return pick(section.variant, "compatible")
    const long = longest(data) > (narrow ? 75 : 150)
    const read = <K extends Category>(_: K) => data as SectionContent[K]
    switch (current.category) {
      case "header": {
        const h = read("header")
        if (
          h.links.length > 4 ||
          h.links.map((l) => l.label).join(" ").length > 50
        )
          return pick("header-20", "navigation")
        return h.links.length < 4
          ? pick("header-16", "compact")
          : pick("header-01", "navigation")
      }
      case "hero": {
        const h = read("hero"),
          count = h.images?.length ?? 0
        if (h.signup) return pick("hero-17", "form")
        if (count > 1) return pick("hero-02", "photos")
        if (long || h.title.length > 55) return pick("hero-18", "long")
        if (count === 1 && !narrow && !h.facts) return pick("hero-15", "photo")
        return pick(
          count === 1 && !h.secondary ? "hero-02" : "hero-16",
          narrow ? "narrow" : "compact",
        )
      }
      case "faq": {
        const { items } = read("faq")
        if (long || items.length > 4 || narrow)
          return pick(
            has("faq-01") ? "faq-01" : "faq-02",
            long ? "long" : narrow ? "narrow" : "many",
          )
        return pick(items.length <= 2 ? "faq-03" : "faq-04", "compact")
      }
      case "prices": {
        const p = read("prices").groups.flatMap((g) => g.items)
        if (p.some((i) => i.image)) return pick("prices-02", "photos")
        return !narrow && p.some((i) => i.prices.length > 1) && has("prices-03")
          ? pick("prices-03", "compare")
          : pick("prices-01", narrow ? "narrow" : "list")
      }
      case "plans": {
        const n = read("plans").items.length
        return narrow && n > 2
          ? pick("plans-02", "narrow")
          : long || n > 4
            ? pick("plans-03", long ? "long" : "many")
            : pick("plans-01", "compare")
      }
      case "benefits": {
        const b = read("benefits")
        if (b.image) return pick("benefits-04", "photo")
        if (b.items.some((i) => i.image)) return pick("benefits-02", "photos")
        if (long || narrow || b.items.length > 6)
          return pick("benefits-03", long ? "long" : narrow ? "narrow" : "many")
        return pick(
          b.items.length === 5 ? "benefits-02" : "benefits-01",
          "compact",
        )
      }
      case "steps":
        return long || narrow || read("steps").items.length > 4
          ? pick("steps-03", long ? "long" : narrow ? "narrow" : "many")
          : pick("steps-01", "compact")
      case "numbers":
        return long
          ? pick("numbers-03", "long")
          : pick(
              narrow ? "numbers-02" : "numbers-01",
              narrow ? "narrow" : "compact",
            )
      case "logos":
        return read("logos").items.length > 5 || narrow
          ? pick("logos-02", narrow ? "narrow" : "many")
          : pick("logos-01", "compact")
      case "team":
        return long || narrow || read("team").people.length > 6
          ? pick("team-02", long ? "long" : narrow ? "narrow" : "many")
          : pick("team-01", "compact")
      case "locations":
        return read("locations").places.length > 2 || narrow
          ? pick("locations-02", narrow ? "narrow" : "many")
          : pick("locations-01", "compact")
      case "story":
        return long || narrow
          ? pick("story-01", long ? "long" : "narrow")
          : pick("story-02", "photo")
      case "gallery": {
        const items = read("gallery").photos
        if (items.some((i) => i.caption)) return pick("gallery-02", "captions")
        return narrow || items.length > 6
          ? pick("gallery-03", narrow ? "narrow" : "many")
          : pick("gallery-01", "photos")
      }
      case "cta":
        return long || narrow
          ? pick("cta-01", long ? "long" : "narrow")
          : pick("cta-02", "compact")
      case "reviews":
        return narrow
          ? pick("reviews-02", "narrow")
          : long
            ? pick("reviews-03", "long")
            : pick("reviews-01", "compact")
      case "footer": {
        const f = read("footer")
        return (f.links ?? readHeader(doc).links).length > 4
          ? pick("footer-02", "navigation")
          : pick(f.description ? "footer-01" : "footer-05", "compact")
      }
      default:
        return pick(section.variant, "compatible")
    }
  })
}
function readHeader(doc: SiteDocument) {
  return doc.content[
    doc.pages[0].sections[0].contentId
  ] as SectionContent["header"]
}
