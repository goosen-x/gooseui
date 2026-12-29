import { z } from "zod"
import { type Category, getVariant, type SectionContent } from "./catalog"
import type { SiteDocument, SiteIssue } from "./document"

export function dial(value: string) {
  return value.replace(/[() .\s-]/g, "")
}
const field = z.string().trim().min(1)
const patch = z.strictObject({
  name: field.optional(),
  phone: field.refine((s) => /^\+?\d{3,15}$/.test(dial(s))).optional(),
  email: z.email().optional(),
  address: field.optional(),
})
export type Company = z.infer<typeof patch>

// A single editing view over existing v1 records. No second copy of the
// contacts can go stale in downloaded projects or standalone renderers.
function slots(doc: SiteDocument) {
  const seen = new Set<string>()
  const records = doc.pages[0].sections.filter((s) => {
    if (seen.has(s.contentId)) return false
    seen.add(s.contentId)
    return true
  })
  function read<K extends Category>(kind: K) {
    return records
      .filter((s) => getVariant(s.variant)?.category === kind)
      .map((s) => doc.content[s.contentId] as SectionContent[K])
  }
  const [header] = read("header"),
    [footer] = read("footer")
  const places = read("locations").flatMap((s) => s.places)
  const contacts = read("contact")
  const details = contacts.flatMap((s) => s.details ?? [])
  // Direct phone records have a label next to href, while actions put
  // the href inside target and keep their visible label on the parent.
  type Caption = { label?: string }
  const links: { target: { href: string }; caption: Caption }[] = []
  function visit(item: unknown, owner?: Caption) {
    if (!item || typeof item !== "object") return
    if (
      "href" in item &&
      typeof item.href === "string" &&
      /^(tel:|mailto:)/.test(item.href)
    )
      links.push({
        target: item as { href: string },
        caption: owner ?? (item as Caption),
      })
    for (const [key, child] of Object.entries(item))
      visit(child, key === "target" ? (item as Caption) : undefined)
  }
  for (const s of records) visit(doc.content[s.contentId])
  const single = places.length === 1 ? places[0] : undefined
  const primary =
    header.phone ??
    footer.phone ??
    details.find((d) => d.kind === "phone" && d.href?.startsWith("tel:")) ??
    single?.phone
  const number =
    primary?.href?.slice(4) ??
    (places.length < 2
      ? links
          .find((l) => l.target.href.startsWith("tel:"))
          ?.target.href.slice(4)
      : undefined)
  const phone =
    number && primary?.label && dial(primary.label) === number
      ? primary.label
      : number
  const email =
    details
      .find((d) => d.kind === "email" && d.href?.startsWith("mailto:"))
      ?.href?.slice(7) ??
    links.find((l) => l.target.href.startsWith("mailto:"))?.target.href.slice(7)
  const address =
    footer.address ??
    details.find((d) => d.kind === "address")?.label ??
    single?.address
  return {
    header,
    footer,
    details,
    links,
    places,
    contacts,
    values: { name: header.brand.name, phone, email, address },
  }
}
export function company(doc: SiteDocument) {
  return slots(doc).values
}

// Mutates only the private working copy in applyChange. Keep branch-specific
// values, button captions and free text intact, even if they contain a number.
export function editCompany(
  doc: SiteDocument,
  input: Company,
): SiteIssue | null {
  const parsed = patch.safeParse(input)
  if (!parsed.success)
    return {
      code: "invalid_field",
      path: ["company", ...parsed.error.issues[0].path].join("."),
    }
  const {
    header,
    footer,
    details,
    links,
    places,
    contacts,
    values: old,
  } = slots(doc)
  const { name, phone, address, email } = parsed.data
  if (name && name !== old.name) {
    header.brand.name = name
    if (footer.note === old.name) footer.note = name
    const page = doc.pages[0]
    if (page.title === old.name || page.title?.startsWith(old.name + " — "))
      page.title = name + page.title.slice(old.name.length)
    if (header.brand.logo?.alt === old.name) header.brand.logo.alt = name
  }
  if (phone && phone !== old.phone) {
    const href = "tel:" + dial(phone)
    if (!old.phone) header.phone = { href, label: phone }
    else
      for (const { target, caption } of links) {
        if (target.href !== "tel:" + dial(old.phone)) continue
        if (caption.label && /^\+?[\d\s.()-]+$/.test(caption.label))
          caption.label = phone
        target.href = href
      }
  }
  if (email && email !== old.email) {
    if (old.email) {
      for (const { target, caption } of links)
        if (target.href === "mailto:" + old.email) {
          target.href = "mailto:" + email
          if (caption.label === old.email) caption.label = email
        }
    } else if (contacts[0]) {
      ;(contacts[0].details ??= []).push({
        kind: "email",
        id: "company-email",
        label: email,
        href: "mailto:" + email,
      })
    } else {
      ;(footer.legal ??= []).push({
        label: email,
        target: { href: "mailto:" + email },
      })
    }
  }
  if (address && address !== old.address) {
    if (old.address) {
      if (footer.address === old.address) footer.address = address
      for (const d of details)
        if (d.kind === "address" && d.label === old.address) d.label = address
      for (const place of places)
        if (place.address === old.address) place.address = address
    } else if (contacts[0]) {
      ;(contacts[0].details ??= []).push({
        kind: "address",
        id: "company-address",
        label: address,
      })
    } else {
      const bottom = doc.pages[0].sections.at(-1)!
      // Only the contacts footer can display an address. The caller validates
      // availability against its own snapshot before committing this change.
      bottom.variant = "footer-04"
      bottom.version = getVariant(bottom.variant)!.version
      footer.address = address
    }
  }
  return null
}
