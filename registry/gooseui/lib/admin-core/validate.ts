import { z } from "zod"
import { toNumber } from "./query"
import {
  type Collection,
  type DataField,
  dataFields,
  getPath,
  type Issue,
  isUnknown,
  type Rec,
} from "./schema"

/**
 * Brings a value from a form to the stored shape: empty parts are left out,
 * single-line texts lose spaces around them, typed numbers become numbers. A
 * text that is not a number stays as it is, so validation can point at it.
 * Nothing is filled in.
 */
export function cleanValue(field: DataField, value: unknown): unknown {
  if (value === null || value === undefined) return undefined
  if (typeof value === "string") {
    const text = field.type === "textarea" ? value : value.trim()
    if (!text.trim()) return undefined
    const number = field.type === "number" ? toNumber(text) : Number.NaN
    return Number.isNaN(number) ? text : number
  }
  if (field.type === "group") {
    if (typeof value !== "object" || Array.isArray(value)) return value
    const group = cleanRow(field.fields, value as Rec)
    // Keys the description does not know do not make a cleared group filled in
    if (field.fields.every((inner) => isUnknown(group[inner.name])))
      return undefined
    for (const inner of field.fields)
      if (inner.blank !== undefined && group[inner.name] === undefined)
        group[inner.name] = inner.blank
    return group
  }
  if (field.type === "array") {
    if (!Array.isArray(value)) return value
    return value.map((row) =>
      row !== null && typeof row === "object" && !Array.isArray(row)
        ? cleanRow(field.fields, row as Rec)
        : row,
    )
  }
  return value
}

function cleanRow(fields: readonly DataField[], row: Rec): Rec {
  const next: Rec = {}
  for (const [key, value] of Object.entries(row)) {
    const field = fields.find((item) => item.name === key)
    const clean = field ? cleanValue(field, value) : value
    if (clean !== undefined) next[key] = clean
  }
  return next
}

const missing = (code: string) => (issue: { input?: unknown }) =>
  issue.input === undefined || issue.input === null ? "required" : code

const isDate = (text: string) => {
  const [year, month = 1, day = 1] = text.split("-").map(Number)
  const date = new Date(Date.UTC(year, month - 1, day))
  return date.getUTCMonth() === month - 1 && date.getUTCDate() === day
}

/** Schema of one known value. Messages are codes, the interface turns them into words */
export function fieldSchema(field: DataField): z.ZodType {
  switch (field.type) {
    case "text":
    case "textarea":
    case "image": {
      let text = z.string({ error: missing("invalid_text") })
      if ("maxLength" in field && field.maxLength !== undefined)
        text = text.max(field.maxLength, "too_long")
      return "format" in field && field.format === "url"
        ? text.refine(
            (value) => /^https?:\/\/\S+$/.test(value) && URL.canParse(value),
            "invalid_url",
          )
        : text
    }
    case "number": {
      let number = z.number({ error: missing("invalid_number") })
      if (field.integer) number = number.int("not_integer")
      if (field.min !== undefined) number = number.min(field.min, "too_small")
      if (field.max !== undefined) number = number.max(field.max, "too_big")
      return number
    }
    case "checkbox":
      return z.boolean({ error: missing("invalid_choice") })
    case "select":
      return z.enum(
        field.options.map((option) => option.value),
        { error: missing("invalid_choice") },
      )
    case "date":
      return field.time
        ? z
            .string({ error: missing("invalid_date") })
            .refine((text) => !Number.isNaN(Date.parse(text)), "invalid_date")
        : z
            .string({ error: missing("invalid_date") })
            .regex(
              field.partial
                ? /^\d{4}(-\d{2}(-\d{2})?)?$/
                : /^\d{4}-\d{2}-\d{2}$/,
              // Said once: the next check would find the same date wrong again
              { error: "invalid_date", abort: true },
            )
            .refine(isDate, "invalid_date")
    case "group":
      return groupSchema(field.fields, field.ascending)
    case "array": {
      const rows = z.array(groupSchema(field.fields), {
        error: missing("invalid_list"),
      })
      return field.maxRows === undefined
        ? rows
        : rows.max(field.maxRows, "too_many_rows")
    }
  }
}

/** A group or a row is stored whole, so its required fields are always required */
function groupSchema(
  fields: readonly DataField[],
  ascending: readonly (readonly [string, string])[] = [],
) {
  const shape = Object.fromEntries(
    fields.map((field) => {
      const schema = fieldSchema(field)
      return [field.name, field.required ? schema : schema.optional()]
    }),
  )
  return ascending.reduce<z.ZodType>(
    (schema, [from, to]) =>
      schema.refine(
        (value) => {
          const { [from]: low, [to]: high } = value as Rec
          if (typeof low !== typeof high) return true
          return !((high as number | string) < (low as number | string))
        },
        {
          error: "wrong_order",
          path: [to],
          // Also next to other problems of the group, or they would hide this one
          when: ({ value }) => typeof value === "object" && value !== null,
        },
      ),
    z.strictObject(shape, "invalid_group"),
  )
}

const join = (...parts: PropertyKey[]) => parts.map(String).join(".")

function toIssues(error: z.ZodError, path: string): Issue[] {
  return error.issues.flatMap((issue): Issue[] => {
    const at = join(path, ...issue.path)
    if (issue.code === "unrecognized_keys")
      return issue.keys.map((key) => ({
        code: "unknown_field",
        path: join(at, key),
      }))
    // Our own messages already are codes. Anything else only says the field is wrong
    const code = /^[a-z]+(_[a-z]+)*$/.test(issue.message)
      ? issue.message
      : "invalid_field"
    const limit =
      issue.code === "too_big"
        ? Number(issue.maximum)
        : issue.code === "too_small"
          ? Number(issue.minimum)
          : undefined
    return [{ code, path: at, ...(limit === undefined ? {} : { limit }) }]
  })
}

const schemas = new WeakMap<DataField, z.ZodType>()

export function checkValue(
  field: DataField,
  value: unknown,
  path = field.name,
): Issue[] {
  if (value === undefined || value === "") return []
  let schema = schemas.get(field)
  if (!schema) {
    schema = fieldSchema(field)
    schemas.set(field, schema)
  }
  const { error } = schema.safeParse(value)
  return error ? toIssues(error, path) : []
}

/**
 * Problems that a new value adds. What was stored before, for example by a
 * script, stays as it is and does not block a change next to it. Rows may have
 * moved, so a problem is recognised by its place without row numbers and by the
 * value there.
 */
export function newIssues(
  field: DataField,
  before: unknown,
  after: unknown,
): Issue[] {
  const keyed = (value: unknown) =>
    checkValue(field, value).map((issue) => {
      const place = issue.path.replace(/\.\d+(?=\.|$)/g, ".")
      const found = getPath({ [field.name]: value }, issue.path)
      return { issue, key: JSON.stringify([issue.code, place, found]) }
    })
  const old = keyed(before).map((item) => item.key)
  return keyed(after)
    .filter(({ issue, key }) => {
      const at = old.indexOf(key)
      // The order of two numbers is wrong because of either of them
      if (at < 0 || issue.code === "wrong_order") return true
      old.splice(at, 1)
      return false
    })
    .map((item) => item.issue)
}

/** Fields a record still lacks before it can be published */
export function missingFields(collection: Collection, record: Rec): Issue[] {
  return dataFields(collection.fields)
    .filter((field) => field.required && !field.virtual)
    .filter((field) => {
      const value = getPath(record, field.name)
      return typeof value === "string" ? !value.trim() : isUnknown(value)
    })
    .map((field) => ({ code: "required", path: field.name }))
}

/** Every problem of a stored record. Keys the description does not know are left alone */
export function validateRecord(collection: Collection, record: Rec): Issue[] {
  const draft =
    collection.draftField !== undefined &&
    record[collection.draftField] === true
  return [
    ...(draft ? [] : missingFields(collection, record)),
    ...dataFields(collection.fields)
      .filter((field) => !field.virtual)
      .flatMap((field) =>
        checkValue(field, cleanValue(field, record[field.name])),
      ),
  ]
}
