import { z } from "zod"
import { action, address, id, phone, text } from "./link"

export { linkHref } from "./link"

const links = z.array(action.extend({ id })).min(1)

export const headerSchema = z
  .strictObject({
    brand: z.strictObject({
      name: text,
      href: address,
      logo: z.strictObject({ src: address, alt: text }).optional(),
    }),
    links,
    phone: z.strictObject({ label: text, href: phone }).optional(),
    cta: action.optional(),
    services: z.strictObject({ label: text, links }).optional(),
    cart: z.strictObject({ href: address }).optional(),
    searchAction: address.optional(),
    signIn: z.strictObject({ label: text, href: address }).optional(),
  })
  .superRefine((data, ctx) => {
    const ids = new Set<string>()
    for (const [path, items] of [
      [["links"], data.links],
      [["services", "links"], data.services?.links ?? []],
    ] as const) {
      items.forEach((item, index) => {
        if (ids.has(item.id))
          ctx.addIssue({
            code: "custom",
            message: "duplicate_id",
            path: [...path, index, "id"],
          })
        ids.add(item.id)
      })
    }
  })
export type HeaderContent = z.infer<typeof headerSchema>
export type HeaderFeature = Exclude<keyof HeaderContent, "brand" | "links">

// Layouts share one content contract. Brand and navigation never consume a slot.
export const headerFeatures = [
  "phone",
  "cta",
  "searchAction",
  "signIn",
  "cart",
  "services",
] as const satisfies readonly HeaderFeature[]
export const maxHeaderFeatures = 3
export const maxHeaderLinks = 6
