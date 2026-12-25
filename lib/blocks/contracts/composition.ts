import { z } from "zod"
import { href, image } from "./link"

const id = z.string().regex(/^[a-zA-Z][a-zA-Z0-9_-]{0,79}$/)
const text = z.string().max(8000).regex(/\S/)
const intent = z.enum(["pricing", "comparison", "sequence", "parallel"])

const suppliedCell = z.union([
  z.strictObject({ state: z.literal("known"), text }),
  z.strictObject({ state: z.enum(["yes", "no", "not_applicable"]) }),
])
const cell = z.union([
  suppliedCell,
  z.strictObject({ state: z.literal("unknown") }),
])
const attribute = z.strictObject({ id, label: text })
const item = z.strictObject({
  id,
  title: text,
  description: text.optional(),
  // Keep the entire offer verbatim, including currency, period and qualifications.
  price: text.optional(),
  image: image.optional(),
  // Exactly one target: an address or a section of the same page.
  action: z
    .strictObject({
      id,
      label: text,
      href: href.optional(),
      sectionId: id.optional(),
    })
    .refine((a) => (a.href === undefined) !== (a.sectionId === undefined), {
      message: "one_target",
    })
    .optional(),
  values: z.record(id, cell).optional(),
})
const items = z.array(item).max(64)
const attributes = z.array(attribute).max(64)
const questionId = z
  .string()
  .regex(
    /^(items|intent|prices|attributes|values:[a-zA-Z][a-zA-Z0-9_-]{0,79})$/,
  )

export const compositionSchema = z
  .strictObject({
    version: z.literal(1),
    id,
    title: text.optional(),
    intent: z.union([intent, z.literal("unknown")]),
    items,
    attributes: attributes.optional(),
    priorityId: id.optional(),
    skipped: z.array(questionId).max(68).optional(),
  })
  .superRefine((doc, ctx) => {
    const itemIds = new Set<string>()
    const keys = new Set<string>()
    const actions = new Set<string>()
    function issue(message: string, ...path: (string | number)[]) {
      ctx.addIssue({ code: "custom", message, path })
    }
    doc.attributes?.forEach((a, i) => {
      if (keys.has(a.id)) issue("duplicate_id", "attributes", i, "id")
      keys.add(a.id)
    })
    doc.items.forEach((entry, i) => {
      if (itemIds.has(entry.id)) issue("duplicate_id", "items", i, "id")
      itemIds.add(entry.id)
      if (entry.action) {
        if (actions.has(entry.action.id))
          issue("duplicate_id", "items", i, "action", "id")
        actions.add(entry.action.id)
      }
      for (const key of Object.keys(entry.values ?? {})) {
        if (!keys.has(key))
          issue("unknown_attribute", "items", i, "values", key)
      }
    })
    if (doc.priorityId && !itemIds.has(doc.priorityId))
      issue("unknown_item", "priorityId")
  })

const measurement = z.strictObject({
  minWidth: z.number().positive().optional(),
  overflow: z.boolean().optional(),
  clipped: z.boolean().optional(),
})
export const layoutSchema = z.enum(["single", "cards", "table", "list"])
export const contextSchema = z.strictObject({
  width: z.number().positive().optional(),
  current: layoutSchema.optional(),
  measurements: z.partialRecord(layoutSchema, measurement).optional(),
})

const prices = z
  .record(id, text)
  .refine((record) => Object.keys(record).length > 0)
const values = z
  .record(id, suppliedCell)
  .refine((record) => Object.keys(record).length > 0)
export const answersSchema = z
  .array(
    z.discriminatedUnion("kind", [
      z.strictObject({ kind: z.literal("items"), items: items.min(1) }),
      z.strictObject({ kind: z.literal("intent"), intent }),
      z.strictObject({ kind: z.literal("prices"), prices }),
      z.strictObject({
        kind: z.literal("attributes"),
        attributes: attributes.min(1),
      }),
      z.strictObject({ kind: z.literal("values"), attributeId: id, values }),
      z.strictObject({ kind: z.literal("skip"), questionId }),
    ]),
  )
  .min(1)
  .max(68)

export type CompositionDocument = z.infer<typeof compositionSchema>
export type CompositionItem = CompositionDocument["items"][number]
export function readCell(item: CompositionItem, key: string) {
  return item.values && Object.hasOwn(item.values, key)
    ? item.values[key]
    : undefined
}

export type CompositionContext = z.infer<typeof contextSchema>
export type Layout = z.infer<typeof layoutSchema>
export type Answer = z.infer<typeof answersSchema>[number]
export type Issue = { code: string; path: string }

export function issues(error: z.ZodError, prefix = ""): Issue[] {
  return error.issues.map((i) => ({
    code: i.code === "custom" ? i.message : i.code,
    path: [prefix, ...i.path].filter((part) => part !== "").join("."),
  }))
}
