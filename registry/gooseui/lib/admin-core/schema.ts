/**
 * Description of a collection: one source for the form, the list columns, the
 * filters, validation and access. Plain data without functions, so the same
 * object works on the server, in the browser and in a command-line client.
 */

export type Rec = Record<string, unknown>

/** What is wrong and where. `path` names the exact field: `price.low`, `links.2.url` */
export type Issue = {
  code: string
  path: string
  /** The number the code speaks about: longest text, lowest value */
  limit?: number
  /** Record id, when one operation covers several records */
  record?: string
}

/**
 * Names of roles and extra permissions. In a description: who may do it, left
 * out means everyone who is signed in. A person can have several.
 */
export type Roles = readonly string[]

type Base = {
  name: string
  label: string
  help?: string
  /** Must be known before the record is published. A draft may leave it unknown */
  required?: boolean
  /** Written by the system: shown, never accepted from a form */
  readOnly?: boolean
  /** Computed when the record is read, never stored */
  virtual?: boolean
  access?: { read?: Roles; update?: Roles }
  /** Place the field in the right column of the form */
  sidebar?: boolean
  /** Share of the row in the form. Default "full" */
  width?: "full" | "half" | "third"
  /** How "not known yet" is stored. By default the key is left out; "" suits readers that expect a string */
  blank?: ""
  /** Keeps its current value when an old version is restored */
  keepOnRestore?: boolean
  /** Places the field stays out of */
  hideIn?: readonly ("form" | "columns" | "filters" | "bulk")[]
}

export type TextField = Base & {
  type: "text"
  maxLength?: number
  format?: "url"
  /** Offer the values other records already use */
  suggest?: boolean
  /** The text starts with a number, such as a year: sort and compare by it */
  numeric?: boolean
}
export type TextareaField = Base & { type: "textarea"; maxLength?: number }
export type NumberField = Base & {
  type: "number"
  min?: number
  max?: number
  integer?: boolean
  /** Shown next to the value: "g", "€" */
  unit?: string
}
/** Two states only: a missing value counts as "no" */
export type CheckboxField = Base & { type: "checkbox" }
export type SelectOption = { value: string; label: string; help?: string }
export type SelectField = Base & {
  type: "select"
  options: readonly SelectOption[]
}
/** YYYY-MM-DD, or a full ISO moment with `time` */
export type DateField = Base & {
  type: "date"
  time?: boolean
  /** The day or the month may be unknown: 2019, 2019-05 */
  partial?: boolean
}
/** Address of a picture */
export type ImageField = Base & { type: "image" }
export type GroupField = Base & {
  type: "group"
  fields: readonly DataField[]
  /** Pairs of numbers or dates that must not go down: ["low", "high"] */
  ascending?: readonly (readonly [string, string])[]
  /** Inner field the list sorts by */
  sortBy?: string
}
export type ArrayField = Base & {
  type: "array"
  fields: readonly DataField[]
  /** Inner field shown as the title of a row */
  rowTitle?: string
  /** Name of one row */
  rowLabel?: string
  maxRows?: number
}

export type DataField =
  | TextField
  | TextareaField
  | NumberField
  | CheckboxField
  | SelectField
  | DateField
  | ImageField
  | GroupField
  | ArrayField

/** Layout of the form. Carries no data of its own */
export type LayoutNode =
  | {
      type: "tabs"
      tabs: readonly {
        id: string
        label: string
        fields: readonly FormNode[]
      }[]
    }
  | {
      type: "section"
      label: string
      help?: string
      collapsed?: boolean
      fields: readonly FormNode[]
    }
  /** Place for a block the site draws itself */
  | { type: "slot"; name: string }

export type FormNode = DataField | LayoutNode

export type Collection = {
  slug: string
  /**
   * Shape of the stored records. Raise it when old code could misread new
   * records: a record from a newer version is refused, never rewritten.
   */
  version: number
  labels: {
    singular: string
    plural: string
    /** Forms for Intl.PluralRules: { one: "coin", other: "coins" } */
    count?: Partial<Record<Intl.LDMLPluralRule, string>>
    /** Text of the button that adds a record */
    create?: string
  }
  /** Heading in the navigation */
  group?: string
  description?: string
  useAsTitle: string
  defaultColumns: readonly string[]
  listSearchableFields: readonly string[]
  /** Path of a field, "-" in front for descending */
  defaultSort?: string
  fields: readonly FormNode[]
  access?: { read?: Roles; create?: Roles; update?: Roles; delete?: Roles }
  /** Checkbox that marks a record as not published yet */
  draftField?: string
  /** Keep full versions of every change */
  versions?: boolean
  /** Deleted records go to a trash and can come back */
  trash?: boolean
}

/** Keeps literal types and checks the shape */
export function defineCollection<const T extends Collection>(collection: T) {
  return collection as T & Collection
}

/** One of the person's roles is enough */
export const allows = (needed: Roles | undefined, own: Roles) =>
  needed === undefined || needed.some((role) => own.includes(role))

export function isLayout(node: FormNode): node is LayoutNode {
  return node.type === "tabs" || node.type === "section" || node.type === "slot"
}

/** Data fields of a list of nodes, layout unwrapped */
export function dataFields(nodes: readonly FormNode[]): DataField[] {
  return nodes.flatMap((node) => {
    if (!isLayout(node)) return [node]
    if (node.type === "slot") return []
    return node.type === "tabs"
      ? node.tabs.flatMap((tab) => dataFields(tab.fields))
      : dataFields(node.fields)
  })
}

export function findField(collection: Collection, name: string) {
  return dataFields(collection.fields).find((field) => field.name === name)
}

/** Field behind a path. Row numbers are skipped: `links.2.url` finds `url` of `links` */
export function fieldAt(
  collection: Collection,
  path: string,
): DataField | undefined {
  let fields = dataFields(collection.fields)
  let found: DataField | undefined
  for (const part of path.split(".")) {
    if (/^\d+$/.test(part) && found?.type === "array") continue
    found = fields.find((field) => field.name === part)
    if (!found) return undefined
    fields =
      found.type === "group" || found.type === "array" ? [...found.fields] : []
  }
  return found
}

export type FieldPath = { path: string; label: string; field: DataField }

/** Every field that holds one value. A group gives its inner fields: `price.low` */
export function valueFields(
  fields: readonly DataField[],
  path = "",
  label = "",
): FieldPath[] {
  return fields.flatMap((field) => {
    const at = path + field.name
    const title = label ? `${label}: ${field.label}` : field.label
    return field.type === "group"
      ? valueFields(field.fields, `${at}.`, title)
      : [{ path: at, label: title, field }]
  })
}

/** "Price sources, 3: Link" for `sources.2.url` */
export function pathLabel(collection: Collection, path: string) {
  let label = ""
  let at = ""
  for (const part of path.split(".")) {
    at += at ? `.${part}` : part
    if (/^\d+$/.test(part)) label += `, ${Number(part) + 1}`
    else {
      const name = fieldAt(collection, at)?.label ?? part
      label += label ? `: ${name}` : name
    }
  }
  return label
}

export function getPath(record: unknown, path: string): unknown {
  return path
    .split(".")
    .reduce<unknown>(
      (value, key) =>
        value !== null && typeof value === "object"
          ? (value as Rec)[key]
          : undefined,
      record,
    )
}

/** Copy of the record with one value replaced. `undefined` removes the key */
export function setPath<T>(record: T, path: string, value: unknown): T {
  const [key, ...rest] = path.split(".")
  const next = (Array.isArray(record) ? [...record] : { ...record }) as Rec
  const inner = rest.length
    ? setPath(
        next[key] ?? (/^\d+$/.test(rest[0]) ? [] : {}),
        rest.join("."),
        value,
      )
    : value
  if (inner === undefined && !Array.isArray(next)) delete next[key]
  else next[key] = inner
  return next as T
}

/**
 * Not known yet. Zero and "no" are known values, an empty text, group or list
 * is not.
 */
export function isUnknown(value: unknown): boolean {
  if (value === undefined || value === null || value === "") return true
  if (Array.isArray(value)) return value.length === 0
  if (typeof value === "object") return Object.values(value).every(isUnknown)
  return typeof value === "number" && Number.isNaN(value)
}

/** Equal content. The order of keys does not matter, the order of rows does */
export function sameValue(a: unknown, b: unknown): boolean {
  if (Object.is(a, b)) return true
  if (!a || !b || typeof a !== "object" || typeof b !== "object") return false
  if (Array.isArray(a) !== Array.isArray(b)) return false
  const keys = new Set([...Object.keys(a), ...Object.keys(b)])
  return [...keys].every((key) => sameValue((a as Rec)[key], (b as Rec)[key]))
}

export function countOf(collection: Collection, count: number, locale: string) {
  const form = new Intl.PluralRules(locale).select(count)
  const { count: forms, plural } = collection.labels
  return `${count.toLocaleString(locale)} ${forms?.[form] ?? forms?.other ?? plural}`
}
