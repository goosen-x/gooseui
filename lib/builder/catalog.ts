import { headerLayouts, listVariants as listHeaders } from "../blocks/catalog"
import { checkVariant } from "../blocks/compatibility"
import {
  type CompositionDocument,
  compositionSchema,
} from "../blocks/contracts/composition"
import { type HeaderContent, headerSchema } from "../blocks/contracts/header"
import {
  type BenefitsContent,
  benefitsSchema,
  type ContactContent,
  type CtaContent,
  contactSchema,
  ctaSchema,
  type FaqContent,
  type FooterContent,
  faqSchema,
  footerSchema,
  type GalleryContent,
  gallerySchema,
  type HeroContent,
  heroSchema,
  type LocationsContent,
  type LogosContent,
  locationsSchema,
  logosSchema,
  type NumbersContent,
  numbersSchema,
  type PlansContent,
  type PricesContent,
  plansSchema,
  pricesSchema,
  type ReviewsContent,
  reviewsSchema,
  type StepsContent,
  type StoryContent,
  stepsSchema,
  storySchema,
  type TeamContent,
  teamSchema,
} from "../blocks/contracts/sections"
import type { SiteIssue } from "./document"

export type SectionContent = {
  header: HeaderContent
  hero: HeroContent
  composition: CompositionDocument
  faq: FaqContent
  prices: PricesContent
  plans: PlansContent
  benefits: BenefitsContent
  steps: StepsContent
  numbers: NumbersContent
  logos: LogosContent
  team: TeamContent
  locations: LocationsContent
  story: StoryContent
  gallery: GalleryContent
  cta: CtaContent
  reviews: ReviewsContent
  contact: ContactContent
  footer: FooterContent
}
export type Category = keyof SectionContent

export const schemas = {
  header: headerSchema,
  hero: heroSchema,
  composition: compositionSchema,
  faq: faqSchema,
  prices: pricesSchema,
  plans: plansSchema,
  benefits: benefitsSchema,
  steps: stepsSchema,
  numbers: numbersSchema,
  logos: logosSchema,
  team: teamSchema,
  locations: locationsSchema,
  story: storySchema,
  gallery: gallerySchema,
  cta: ctaSchema,
  reviews: reviewsSchema,
  contact: contactSchema,
  footer: footerSchema,
}
// Everything else may repeat. A page always has one header and one footer.
export const required: readonly Category[] = ["header", "footer"]
export const unique: readonly Category[] = ["header", "hero", "footer"]

type Variant = {
  id: string
  category: Category
  version: number
  title: string
  /** Offered when choosing a layout. Older ones still open from a file. */
  offered: boolean
  check?: Check
}

type Check = (content: unknown) => SiteIssue[]
/** Fields the layout has no place for. `items.*.image` looks into a list. */
const without =
  (...paths: string[]): Check =>
  (content) =>
    paths
      .flatMap((path) => found(content, path.split(".")))
      .map((path) => ({
        code: "unsupported_field",
        path,
      }))
/** Optional fields of the contract this layout cannot do without. */
const needs =
  (...paths: string[]): Check =>
  (content) =>
    paths
      .filter((path) => !found(content, [path]).length)
      .map((path) => ({ code: "missing_field", path }))
const all =
  (...checks: Check[]): Check =>
  (content) =>
    checks.flatMap((check) => check(content))

function found(value: unknown, [key, ...rest]: string[], path = ""): string[] {
  if (key === "*")
    return (value as unknown[]).flatMap((item, index) =>
      found(item, rest, path + index + "."),
    )
  const next = (value as Record<string, unknown>)[key]
  // An empty list counts as nothing.
  if (next === undefined || (Array.isArray(next) && !next.length)) return []
  return rest.length ? found(next, rest, path + key + ".") : [path + key]
}

function oneAction(content: unknown): SiteIssue[] {
  return (content as HeroContent).secondary
    ? [{ code: "unsupported_field", path: "secondary" }]
    : []
}
// The title of Hero Cover is white and needs exactly one photo under it.
function coverHero(content: unknown): SiteIssue[] {
  const { length } = (content as HeroContent).images ?? []
  if (length === 1) return []
  return [
    {
      code: length ? "too_many_images" : "missing_image",
      path: "images",
      limit: 1,
    },
  ]
}
// Hero Classic has one picture and no row of facts.
function classicHero(content: unknown): SiteIssue[] {
  const { images = [], facts } = content as HeroContent
  return [
    ...oneAction(content),
    ...(images.length > 1
      ? [{ code: "too_many_images", path: "images", limit: 1 }]
      : []),
    ...(facts ? [{ code: "unsupported_field", path: "facts" }] : []),
  ]
}

function oneImage(content: unknown): SiteIssue[] {
  const { images = [] } = content as HeroContent
  return images.length > 1
    ? [{ code: "too_many_images", path: "images", limit: 1 }]
    : []
}
// Other counts leave holes in the grid.
function featureBento(content: unknown): SiteIssue[] {
  const { length } = (content as BenefitsContent).items
  return [
    // An icon fills a cell without a photo. Next to a photo it is lost.
    ...(content as BenefitsContent).items.flatMap((item, index) =>
      item.icon && item.image
        ? [{ code: "unsupported_field", path: `items.${index}.icon` }]
        : [],
    ),
    ...(length < 3 ? [{ code: "too_few_items", path: "items", limit: 3 }] : []),
    ...(length > 6
      ? [{ code: "too_many_items", path: "items", limit: 6 }]
      : []),
  ]
}
// Every address needs a map, otherwise the frame stays empty for some.
function mapPlaces(content: unknown): SiteIssue[] {
  return (content as LocationsContent).places.flatMap((place, index) =>
    place.mapEmbed
      ? []
      : [{ code: "missing_field", path: `places.${index}.mapEmbed` }],
  )
}
// Four price columns do not fit on a phone.
function priceTable(content: unknown): SiteIssue[] {
  return (content as PricesContent).groups.flatMap((group, index) => {
    const labels = new Set(
      group.items.flatMap((item) => item.prices.map((price) => price.label)),
    )
    return labels.size > 3
      ? [{ code: "too_many_columns", path: `groups.${index}`, limit: 3 }]
      : []
  })
}
const formFields = [
  "submit",
  "delivery",
  "phone",
  "name",
  "email",
  "topic",
  "message",
  "consent",
]
function keyNumbers(content: unknown): SiteIssue[] {
  return (content as NumbersContent).items.length < 2
    ? [{ code: "too_few_items", path: "items", limit: 2 }]
    : []
}

const variants: Variant[] = [
  ...listHeaders("local").map(({ id, title, version }) => ({
    id,
    title,
    version,
    category: "header" as const,
    offered: headerLayouts.some((layout) => layout.id === id),
    check: (content: unknown) => checkVariant(id, content),
  })),
  ...(
    [
      ["hero-01", "hero", "Classic", all(classicHero, without("signup"))],
      ["hero-02", "hero", "Split", all(oneAction, without("signup"))],
      ["hero-15", "hero", "Cover", all(coverHero, without("signup"))],
      ["hero-16", "hero", "Centered", all(oneImage, without("signup"))],
      [
        "hero-17",
        "hero",
        "Signup",
        all(oneImage, needs("signup"), without("action", "secondary")),
      ],
      ["hero-18", "hero", "Wide", all(oneImage, without("signup"))],
      ["composition-01", "composition", "Auto layout"],
      ["faq-01", "faq", "Accordion", without("description", "action")],
      ["faq-02", "faq", "Beside the title"],
      ["faq-03", "faq", "Open answers"],
      ["faq-04", "faq", "Cards"],
      ["prices-01", "prices", "Price list", without("groups.*.items.*.image")],
      ["prices-02", "prices", "Cards with photos"],
      [
        "prices-03",
        "prices",
        "Table",
        all(priceTable, without("groups.*.items.*.image")),
      ],
      ["plans-01", "plans", "Cards"],
      ["plans-02", "plans", "Pick and see"],
      ["plans-03", "plans", "Rows"],
      ["benefits-01", "benefits", "Columns", without("image", "items.*.image")],
      ["benefits-02", "benefits", "Bento", all(featureBento, without("image"))],
      [
        "benefits-03",
        "benefits",
        "Beside the title",
        without("image", "items.*.image"),
      ],
      [
        "benefits-04",
        "benefits",
        "With a photo",
        all(needs("image"), without("items.*.image")),
      ],
      [
        "benefits-05",
        "benefits",
        "In one frame",
        without("image", "items.*.image"),
      ],
      ["steps-01", "steps", "Steps"],
      ["steps-02", "steps", "Cards"],
      ["steps-03", "steps", "Timeline"],
      ["numbers-01", "numbers", "Numbers", keyNumbers],
      ["numbers-02", "numbers", "In one frame", keyNumbers],
      [
        "numbers-03",
        "numbers",
        "Beside the text",
        all(keyNumbers, needs("title")),
      ],
      ["logos-01", "logos", "Logo row"],
      ["logos-02", "logos", "Grid"],
      ["logos-03", "logos", "Moving row"],
      ["team-01", "team", "Cards"],
      ["team-02", "team", "List"],
      ["team-03", "team", "Portraits"],
      ["locations-01", "locations", "Cards", without("places.*.mapEmbed")],
      ["locations-02", "locations", "List", without("places.*.mapEmbed")],
      ["locations-03", "locations", "Map", mapPlaces],
      ["story-01", "story", "Text and photo"],
      [
        "story-02",
        "story",
        "Wide photo",
        all(needs("image"), without("reverse")),
      ],
      ["story-03", "story", "Panel", needs("image")],
      ["gallery-01", "gallery", "Photo mosaic"],
      ["gallery-02", "gallery", "Captions"],
      ["gallery-03", "gallery", "Strip"],
      ["cta-01", "cta", "Panel", all(needs("action"), without("signup"))],
      [
        "cta-02",
        "cta",
        "Bar",
        all(needs("action"), without("signup", "image")),
      ],
      [
        "cta-03",
        "cta",
        "Signup",
        all(needs("signup"), without("action", "secondary", "image")),
      ],
      ["reviews-01", "reviews", "Grid"],
      ["reviews-02", "reviews", "Slider"],
      ["reviews-03", "reviews", "Columns"],
      [
        "contact-01",
        "contact",
        "Request form",
        all(needs("submit", "delivery"), without("image")),
      ],
      [
        "contact-02",
        "contact",
        "Cards",
        all(needs("details"), without("image", ...formFields)),
      ],
      [
        "contact-03",
        "contact",
        "Form on a photo",
        needs("image", "submit", "delivery"),
      ],
      ["footer-01", "footer", "Simple", without("address", "hours")],
      ["footer-02", "footer", "Columns", without("address", "hours")],
      ["footer-04", "footer", "Contacts"],
      [
        "footer-05",
        "footer",
        "One line",
        without("address", "hours", "description"),
      ],
    ] as [string, Category, string, Variant["check"]?][]
  ).map(([id, category, title, check]) => ({
    id,
    category,
    title,
    check,
    version: 1,
    offered: true,
  })),
]

export function getVariant(id: string) {
  return variants.find((variant) => variant.id === id)
}
export function listVariants(category?: Category) {
  return variants
    .filter((v) => v.offered && (!category || v.category === category))
    .map(({ id, category, title, version }) => ({
      id,
      category,
      title,
      version,
    }))
}
