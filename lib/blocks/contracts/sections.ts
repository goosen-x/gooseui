import { z } from "zod"
import { action, address, href, id, image, phone, text } from "./link"

// Ids are used as React keys and as addresses for edits, so they never repeat.
function list<T extends z.ZodObject<{ id: typeof id }>>(item: T, max: number) {
  return z
    .array(item)
    .min(1)
    .max(max)
    .superRefine((items, ctx) => {
      const seen = new Set<string>()
      items.forEach((value, index) => {
        const key = (value as { id: string }).id
        if (seen.has(key))
          ctx.addIssue({
            code: "custom",
            message: "duplicate_id",
            path: [index, "id"],
          })
        seen.add(key)
      })
    })
}
const external = address.refine((value) => value.startsWith("https://"))

export const iconNames = [
  "home",
  "people",
  "bed",
  "heat",
  "area",
  "time",
  "place",
  "document",
  "phone",
  "chat",
  "calendar",
  "money",
  "shield",
  "tool",
  "truck",
  "gift",
  "heart",
  "leaf",
  "chart",
  "bell",
  "lock",
  "cup",
] as const

const consent = z.strictObject({ text, link: action.optional() })
// A demo says on the page that nothing is sent.
const delivery = z.union([
  z.literal("demo"),
  z.strictObject({ endpoint: external }),
])
const signup = z.strictObject({
  label: text,
  submit: text,
  consent: consent.optional(),
  delivery,
})

export const heroSchema = z.strictObject({
  eyebrow: text.optional(),
  title: text,
  description: text.optional(),
  images: z.array(image).max(8).optional(),
  facts: z
    .array(z.strictObject({ icon: z.enum(iconNames), text }))
    .min(1)
    .max(3)
    .optional(),
  action: action.optional(),
  secondary: action.optional(),
  // One e-mail field instead of the buttons.
  signup: signup.optional(),
})

export const faqSchema = z.strictObject({
  title: text.optional(),
  description: text.optional(),
  action: action.optional(),
  items: z
    .array(z.strictObject({ id, question: text, answer: text }))
    .min(1)
    .max(32),
})

const contactKinds = [
  "phone",
  "email",
  "telegram",
  "whatsapp",
  "address",
  "time",
] as const
// Labels turn the optional fields on. The phone is asked for unless it is false.
// A layout without a form has neither submit nor delivery.
export const contactSchema = z
  .strictObject({
    title: text,
    description: text.optional(),
    image: image.optional(),
    submit: text.optional(),
    phone: z.boolean().optional(),
    name: text.optional(),
    email: text.optional(),
    topic: text.optional(),
    message: text.optional(),
    details: list(
      z.strictObject({
        id,
        kind: z.enum(contactKinds),
        label: text,
        href: href.optional(),
      }),
      8,
    ).optional(),
    consent: consent.optional(),
    delivery: delivery.optional(),
  })
  .refine((data) => data.phone !== false || data.email, {
    message: "missing_contact",
    path: ["email"],
  })

// Brand, phone and links come from the header unless they are set here.
export const footerSchema = z.strictObject({
  description: text.optional(),
  links: z.array(action.extend({ id })).min(1).max(12).optional(),
  phone: z.strictObject({ label: text, href: phone }).optional(),
  legal: z.array(action).min(1).max(4).optional(),
  address: text.optional(),
  hours: text.optional(),
  note: text,
})

export const pricesSchema = z.strictObject({
  title: text,
  description: text.optional(),
  groups: list(
    z.strictObject({
      id,
      title: text,
      note: text.optional(),
      items: list(
        z.strictObject({
          id,
          name: text,
          description: text.optional(),
          prices: z
            .array(z.strictObject({ label: text.optional(), value: text }))
            .min(1)
            .max(3),
          tag: text.optional(),
          image: image.optional(),
        }),
        60,
      ),
    }),
    12,
  ),
  note: text.optional(),
})

export const benefitsSchema = z.strictObject({
  title: text,
  description: text.optional(),
  image: image.optional(),
  items: list(
    z.strictObject({
      id,
      icon: z.enum(iconNames).optional(),
      title: text,
      description: text.optional(),
      image: image.optional(),
    }),
    12,
  ),
})

export const stepsSchema = z.strictObject({
  title: text,
  description: text.optional(),
  items: list(
    z.strictObject({
      id,
      title: text,
      description: text.optional(),
      time: text.optional(),
    }),
    12,
  ),
  action: action.optional(),
})

export const numbersSchema = z.strictObject({
  title: text.optional(),
  description: text.optional(),
  items: list(z.strictObject({ id, value: text.max(12), label: text }), 4),
  note: text.optional(),
})

export const logosSchema = z.strictObject({
  title: text.optional(),
  items: list(
    z.strictObject({
      id,
      name: text,
      image: address.optional(),
      href: external.optional(),
    }),
    12,
  ),
})

export const plansSchema = z.strictObject({
  title: text,
  description: text.optional(),
  items: list(
    z.strictObject({
      id,
      name: text,
      price: text,
      unit: text.optional(),
      description: text.optional(),
      features: z.array(text).max(12).optional(),
      badge: text.optional(),
      featured: z.boolean().optional(),
      action: action.optional(),
    }),
    4,
  ),
  note: text.optional(),
})

export const teamSchema = z.strictObject({
  title: text,
  description: text.optional(),
  people: list(
    z.strictObject({
      id,
      name: text,
      role: text,
      description: text.optional(),
      image: image.optional(),
      action: action.optional(),
    }),
    24,
  ),
})

const time = z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/)
const timeZone = z.string().refine((value) => {
  try {
    return Boolean(new Intl.DateTimeFormat("en", { timeZone: value }))
  } catch {
    return false
  }
})
export const locationsSchema = z.strictObject({
  title: text,
  description: text.optional(),
  places: list(
    z.strictObject({
      id,
      name: text,
      address: text,
      note: text.optional(),
      hours: z
        .array(
          z.strictObject({
            days: z.array(z.int().min(1).max(7)).min(1).max(7),
            open: time,
            close: time,
          }),
        )
        .min(1)
        .max(7),
      timeZone,
      phone: z.strictObject({ label: text, href: phone }).optional(),
      mapHref: external.optional(),
      // A page that may be shown in a frame. It loads after a click.
      mapEmbed: external.optional(),
    }),
    12,
  ),
})

export const storySchema = z.strictObject({
  title: text,
  paragraphs: z.array(text).min(1).max(6),
  points: z.array(text).max(8).optional(),
  image: image.optional(),
  action: action.optional(),
  reverse: z.boolean().optional(),
})

export const gallerySchema = z.strictObject({
  title: text.optional(),
  description: text.optional(),
  photos: z
    .array(
      image.extend({
        // The photo is a button here, so it cannot stay without a name.
        alt: text.max(300),
        caption: text.optional(),
      }),
    )
    .min(1)
    .max(40),
})

export const ctaSchema = z.strictObject({
  title: text,
  description: text.optional(),
  action: action.optional(),
  secondary: action.optional(),
  image: image.optional(),
  signup: signup.optional(),
})

// Every review links to the original, otherwise nobody can check it.
export const reviewsSchema = z.strictObject({
  title: text,
  description: text.optional(),
  reviews: list(
    z.strictObject({
      id,
      author: text,
      text,
      rating: z.int().min(1).max(5).optional(),
      date: text.optional(),
      source: z.strictObject({ label: text, href: external }),
    }),
    24,
  ),
})

export type SignupContent = z.infer<typeof signup>
export type ConsentContent = z.infer<typeof consent>
export type PricesContent = z.infer<typeof pricesSchema>
export type BenefitsContent = z.infer<typeof benefitsSchema>
export type StepsContent = z.infer<typeof stepsSchema>
export type NumbersContent = z.infer<typeof numbersSchema>
export type LogosContent = z.infer<typeof logosSchema>
export type PlansContent = z.infer<typeof plansSchema>
export type TeamContent = z.infer<typeof teamSchema>
export type LocationsContent = z.infer<typeof locationsSchema>
export type StoryContent = z.infer<typeof storySchema>
export type GalleryContent = z.infer<typeof gallerySchema>
export type CtaContent = z.infer<typeof ctaSchema>
export type ReviewsContent = z.infer<typeof reviewsSchema>
export type HeroContent = z.infer<typeof heroSchema>
export type FaqContent = z.infer<typeof faqSchema>
export type ContactContent = z.infer<typeof contactSchema>
export type FooterContent = z.infer<typeof footerSchema>
