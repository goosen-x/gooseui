import {
  allows,
  type Collection,
  type DataField,
  dataFields,
  type FieldPath,
  getPath,
  type Issue,
  isUnknown,
  type Rec,
  type Roles,
  valueFields,
} from "./schema"

export type Operator =
  | "is"
  | "is_not"
  | "contains"
  | "not_contains"
  | "gt"
  | "gte"
  | "lt"
  | "lte"
  | "known"
  | "unknown"

/** `value` is the text a person typed or picked. "known" and "unknown" have none */
export type Condition = { field: string; op: Operator; value?: string }
/** Groups joined by "or", conditions inside a group joined by "and" */
export type Where = Condition[][]

export type ListQuery = {
  search: string
  where: Where
  /** Path of a field, "-" in front for descending */
  sort: string
  /** From 1 */
  page: number
  limit: number
  columns: string[]
}

export const PAGE_SIZES = [10, 25, 50, 100] as const

const EXISTS: Operator[] = ["known", "unknown"]
const COMPARE: Operator[] = ["gt", "gte", "lt", "lte"]

export function operatorsFor(field: DataField): Operator[] {
  switch (field.type) {
    case "text":
      return [
        "is",
        "is_not",
        "contains",
        "not_contains",
        ...(field.numeric ? COMPARE : []),
        ...EXISTS,
      ]
    case "textarea":
      return ["contains", "not_contains", ...EXISTS]
    case "number":
    case "date":
      return ["is", "is_not", ...COMPARE, ...EXISTS]
    case "select":
      return ["is", "is_not", ...EXISTS]
    case "checkbox":
      return ["is"]
    default:
      return EXISTS
  }
}

const shown = (field: DataField, roles: Roles, place: "columns" | "filters") =>
  !field.hideIn?.includes(place) && allows(field.access?.read, roles)

/** Fields a person with these roles may filter by */
export function filterFields(collection: Collection, roles: Roles) {
  return valueFields(
    dataFields(collection.fields).filter((field) =>
      shown(field, roles, "filters"),
    ),
  ).filter(({ field }) => !field.hideIn?.includes("filters"))
}

/** Columns a person with these roles may add to the list */
export function columnFields(collection: Collection, roles: Roles) {
  return dataFields(collection.fields).filter((field) =>
    shown(field, roles, "columns"),
  )
}

const needsValue = (op: Operator) => op !== "known" && op !== "unknown"

/** Reads a number the way people type it: "1 500,50" */
export function toNumber(text: string) {
  const clean = text.replace(/\s/g, "").replace(",", ".")
  return /^[-+]?(\d+\.?\d*|\.\d+)$/.test(clean) ? Number(clean) : Number.NaN
}

const isComparable = (field: DataField, value: string) =>
  field.type === "number" || (field.type === "text" && field.numeric)
    ? !Number.isNaN(toNumber(value))
    : field.type !== "date" || /^\d{4}-\d{2}-\d{2}/.test(value)

export function checkCondition(
  fields: readonly FieldPath[],
  condition: Condition,
  path: string,
): Issue[] {
  const found = fields.find((item) => item.path === condition.field)
  if (!found) return [{ code: "unknown_field", path }]
  if (!operatorsFor(found.field).includes(condition.op))
    return [{ code: "unknown_operator", path }]
  if (!needsValue(condition.op)) return []
  const value = condition.value ?? ""
  if (!value.trim()) return [{ code: "required", path }]
  const compares =
    COMPARE.includes(condition.op) ||
    found.field.type === "number" ||
    found.field.type === "date"
  return compares && !isComparable(found.field, value)
    ? [{ code: "invalid_value", path }]
    : []
}

type Params = { get(name: string): string | null }

function readWhere(text: string): Where | undefined {
  try {
    const groups: unknown = JSON.parse(text)
    if (!Array.isArray(groups)) return undefined
    return groups.map((group: unknown[]) =>
      group.map((item) => {
        const [field, op, value] = item as string[]
        if (typeof field !== "string" || typeof op !== "string")
          throw new TypeError("condition")
        return {
          field,
          op: op as Operator,
          ...(value === undefined ? {} : { value: String(value) }),
        }
      }),
    )
  } catch {
    return undefined
  }
}

/**
 * State of the list from the address. A filter that cannot be read comes back
 * in `issues`: silently dropping it would show, and let people change, more
 * records than they asked for.
 */
export function parseQuery(
  collection: Collection,
  params: Params,
  roles: Roles,
): { query: ListQuery; issues: Issue[] } {
  const issues: Issue[] = []
  const fields = filterFields(collection, roles)
  const text = params.get("where")
  const groups = text ? readWhere(text) : []
  if (!groups) issues.push({ code: "invalid_filter", path: "where" })
  const where = (groups ?? [])
    .map((group, i) =>
      group.filter((condition, j) => {
        const problems = checkCondition(fields, condition, `where.${i}.${j}`)
        issues.push(...problems)
        return problems.length === 0
      }),
    )
    .filter((group) => group.length)

  const columns = columnFields(collection, roles).map((field) => field.name)
  const picked = params
    .get("columns")
    ?.split(",")
    .filter((name) => columns.includes(name))
  const sort = params.get("sort") ?? ""
  const sortable = valueFields(columnFields(collection, roles)).map(
    (item) => item.path,
  )
  const sortName = sort.replace(/^-/, "")
  const limit = Number(params.get("limit"))
  const page = Number(params.get("page"))
  return {
    query: {
      search: (params.get("search") ?? "").trim(),
      where,
      sort:
        sortable.includes(sortName) || columns.includes(sortName)
          ? sort
          : (collection.defaultSort ?? ""),
      page: Number.isInteger(page) && page > 0 ? page : 1,
      limit: (PAGE_SIZES as readonly number[]).includes(limit) ? limit : 25,
      columns: picked?.length ? picked : [...collection.defaultColumns],
    },
    issues,
  }
}

/** Address of a list state. Defaults are left out, so plain lists keep plain addresses */
export function queryString(
  collection: Collection,
  query: Partial<ListQuery>,
): string {
  const params = new URLSearchParams()
  const { search, where, sort, page, limit, columns } = query
  if (search) params.set("search", search)
  if (where?.length)
    params.set(
      "where",
      JSON.stringify(
        where.map((group) =>
          group.map(({ field, op, value }) =>
            needsValue(op) ? [field, op, value ?? ""] : [field, op],
          ),
        ),
      ),
    )
  if (columns && columns.join() !== collection.defaultColumns.join())
    params.set("columns", columns.join(","))
  if (sort && sort !== collection.defaultSort) params.set("sort", sort)
  if (limit && limit !== 25) params.set("limit", String(limit))
  if (page && page > 1) params.set("page", String(page))
  const text = params.toString()
  return text ? `?${text}` : ""
}

/** Value of a filter outside the builder: the same "is" in every group */
export function quickFilter(where: Where, field: string): string | undefined {
  const values = where.map(
    (group) =>
      group.find((item) => item.field === field && item.op === "is")?.value,
  )
  return values.every((value) => value === values[0]) ? values[0] : undefined
}

/** Puts, replaces or, without a value, removes such a filter. The rest stays */
export function withQuickFilter(
  where: Where,
  field: string,
  value?: string,
): Where {
  const rest = where.map((group) =>
    group.filter((item) => item.field !== field || item.op !== "is"),
  )
  // A group without conditions fits every record, so the others limit nothing
  const groups = rest.length && rest.every((group) => group.length) ? rest : []
  if (value === undefined) return groups
  const condition: Condition = { field, op: "is", value }
  return groups.length
    ? groups.map((group) => [...group, condition])
    : [[condition]]
}

const plain = (value: unknown) =>
  String(value).toLocaleLowerCase().replaceAll("\u0451", "\u0435").trim()

/** Number a text starts with: 1996 for "1996-1997" */
const leadingNumber = (text: string) => {
  const found = /-?\d+/.exec(text)
  return found ? Number(found[0]) : Number.NaN
}

function comparable(field: DataField, value: unknown): string | number {
  if (field.type === "number") return Number(value)
  if (field.type === "text" && field.numeric)
    return leadingNumber(String(value))
  if (field.type === "checkbox") return Number(Boolean(value))
  return plain(value)
}

/** A moment is compared by its day, so "after 1 May" leaves out 1 May itself */
const dayOf = (field: DataField, text: string) =>
  field.type === "date" ? text.slice(0, 10) : text

export function matches(field: DataField, value: unknown, item: Condition) {
  if (field.type === "checkbox")
    return Boolean(value) === (item.value === "true")
  const unknown = isUnknown(value)
  if (item.op === "unknown") return unknown
  if (item.op === "known") return !unknown
  // An unknown value is not equal to anything and does not contain anything,
  // but it is never less or more than something either
  if (unknown) return item.op === "is_not" || item.op === "not_contains"
  const wanted = item.value ?? ""
  switch (item.op) {
    case "contains":
      return plain(value).includes(plain(wanted))
    case "not_contains":
      return !plain(value).includes(plain(wanted))
    case "is":
    case "is_not": {
      const equal =
        field.type === "number"
          ? Number(value) === toNumber(wanted)
          : field.type === "date"
            ? plain(value).slice(0, 10) === plain(wanted).slice(0, 10)
            : plain(value) === plain(wanted)
      return equal === (item.op === "is")
    }
    default: {
      const full = comparable(field, value)
      const own = typeof full === "number" ? full : dayOf(field, full)
      const other =
        typeof own === "number" ? toNumber(wanted) : dayOf(field, plain(wanted))
      if (Number.isNaN(own) || Number.isNaN(other)) return false
      if (item.op === "gt") return own > other
      if (item.op === "gte") return own >= other
      if (item.op === "lt") return own < other
      return own <= other
    }
  }
}

const collator = new Intl.Collator(undefined, {
  numeric: true,
  sensitivity: "base",
})

function sorter(collection: Collection, sort: string) {
  const down = sort.startsWith("-")
  let path = down ? sort.slice(1) : sort
  const fields = dataFields(collection.fields)
  const column = fields.find((field) => field.name === path)
  if (column?.type === "group" && column.sortBy)
    path = `${column.name}.${column.sortBy}`
  const field = valueFields(fields).find((item) => item.path === path)?.field
  if (!field) return undefined
  return (a: Rec, b: Rec) => {
    const x = getPath(a, path)
    const y = getPath(b, path)
    if (field.type !== "checkbox") {
      // What is not known goes last in both directions
      if (isUnknown(x) || isUnknown(y))
        return Number(isUnknown(x)) - Number(isUnknown(y))
    }
    const left = Array.isArray(x) ? x.length : comparable(field, x)
    const right = Array.isArray(y) ? y.length : comparable(field, y)
    const order =
      typeof left === "number" && typeof right === "number"
        ? (Number.isNaN(left) ? 1 : 0) - (Number.isNaN(right) ? 1 : 0) ||
          left - right
        : collator.compare(String(left), String(right))
    return down ? -order : order
  }
}

/** Records that fit the search and the filters, sorted. No paging */
export function findRecords(
  collection: Collection,
  records: readonly Rec[],
  query: Pick<ListQuery, "search" | "where" | "sort">,
): Rec[] {
  const words = plain(query.search).split(/\s+/).filter(Boolean)
  const fields = new Map(
    valueFields(dataFields(collection.fields)).map((item) => [
      item.path,
      item.field,
    ]),
  )
  const found = records.filter((record) => {
    if (words.length) {
      const text = plain(
        collection.listSearchableFields
          .map((path) => getPath(record, path) ?? "")
          .join(" "),
      )
      if (!words.every((word) => text.includes(word))) return false
    }
    return (
      !query.where.length ||
      query.where.some((group) =>
        group.every((condition) => {
          const field = fields.get(condition.field)
          return (
            field !== undefined &&
            matches(field, getPath(record, condition.field), condition)
          )
        }),
      )
    )
  })
  const compare = sorter(collection, query.sort)
  return compare ? found.sort(compare) : found
}

export function pageOf<T>(rows: readonly T[], page: number, limit: number) {
  const pageCount = Math.max(1, Math.ceil(rows.length / limit))
  const current = Math.min(Math.max(1, page), pageCount)
  return {
    rows: rows.slice((current - 1) * limit, current * limit),
    page: current,
    pageCount,
    total: rows.length,
  }
}
