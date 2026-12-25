import { z } from "zod"

// Shared by every section, so a link valid in the header is valid in a card.
export const text = z.string().regex(/\S/)
export const id = z.string().regex(/^[a-zA-Z][a-zA-Z0-9_-]*$/)
export const phone = z.string().regex(/^tel:\+?[0-9]{3,15}$/)
export const address = z.string().refine((value) => {
  if (/[\s\\\p{Cc}]/u.test(value)) return false
  if (value.startsWith("/")) return !value.startsWith("//")
  return /^https:\/\/[^/]/.test(value) && URL.canParse(value)
})
export const href = z.union([
  address,
  phone,
  z
    .string()
    .refine(
      (s) => s.startsWith("mailto:") && z.email().safeParse(s.slice(7)).success,
    ),
])
export const target = z.union([
  z.strictObject({ sectionId: id }),
  z.strictObject({ href }),
])
export const action = z.strictObject({ label: text, target })
export const image = z.strictObject({ src: address, alt: z.string().max(300) })

export type LinkTarget = z.infer<typeof target>
export function linkHref(value: LinkTarget) {
  return "href" in value ? value.href : "#" + value.sectionId
}
