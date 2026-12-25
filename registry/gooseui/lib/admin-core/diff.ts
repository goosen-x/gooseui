import {
  type Collection,
  type DataField,
  dataFields,
  isUnknown,
  type Rec,
  sameValue,
} from "./schema"
import { cleanValue } from "./validate"

export type Difference = {
  path: string
  label: string
  field: DataField
  kind: "added" | "removed" | "changed"
  before: unknown
  after: unknown
}

function compare(
  field: DataField,
  before: unknown,
  after: unknown,
  path: string,
  label: string,
): Difference[] {
  if (field.type === "checkbox" && Boolean(before) === Boolean(after)) return []
  if (isUnknown(before) && isUnknown(after)) return []
  if (sameValue(before, after)) return []
  if (field.type === "group")
    return field.fields.flatMap((inner) =>
      compare(
        inner,
        (before as Rec | undefined)?.[inner.name],
        (after as Rec | undefined)?.[inner.name],
        `${path}.${inner.name}`,
        `${label}: ${inner.label}`,
      ),
    )
  if (field.type === "array")
    return compareRows(field, before, after, path, label)
  return [
    {
      path,
      label,
      field,
      kind: isUnknown(before)
        ? "added"
        : isUnknown(after)
          ? "removed"
          : "changed",
      before,
      after,
    },
  ]
}

/**
 * Equal rows are matched wherever they moved. The rest are compared in order,
 * so removing the first row does not report every row below it as changed.
 */
function compareRows(
  field: Extract<DataField, { type: "array" }>,
  before: unknown,
  after: unknown,
  path: string,
  label: string,
): Difference[] {
  const old = (Array.isArray(before) ? before : []) as Rec[]
  const now = (Array.isArray(after) ? after : []) as Rec[]
  const taken = new Set<number>()
  const fresh = now.flatMap((row, index) => {
    const match = old.findIndex(
      (item, i) => !taken.has(i) && sameValue(item, row),
    )
    if (match < 0) return [{ row, index }]
    taken.add(match)
    return []
  })
  const gone = old.flatMap((row, index) =>
    taken.has(index) ? [] : [{ row, index }],
  )
  if (!fresh.length && !gone.length)
    return [{ path, label, field, kind: "changed", before: old, after: now }]
  return Array.from({ length: Math.max(fresh.length, gone.length) }, (_, i) => {
    const index = (fresh[i] ?? gone[i]).index
    return field.fields.flatMap((inner) =>
      compare(
        inner,
        gone[i]?.row[inner.name],
        fresh[i]?.row[inner.name],
        `${path}.${index}.${inner.name}`,
        `${label}, ${index + 1}: ${inner.label}`,
      ),
    )
  }).flat()
}

/** What changed between two records, field by field */
export function diffRecords(
  collection: Collection,
  before: Rec,
  after: Rec,
): Difference[] {
  return dataFields(collection.fields)
    .filter((field) => !field.virtual)
    .flatMap((field) =>
      compare(
        field,
        cleanValue(field, before[field.name]),
        cleanValue(field, after[field.name]),
        field.name,
        field.label,
      ),
    )
}

export type TextPart = { text: string; kind: "same" | "added" | "removed" }

/** Word-by-word difference of two texts */
export function diffWords(before: string, after: string): TextPart[] {
  const a = before.split(/(\s+)/)
  const b = after.split(/(\s+)/)
  const parts: TextPart[] = []
  const push = (text: string, kind: TextPart["kind"]) => {
    if (!text) return
    const last = parts.at(-1)
    if (last?.kind === kind) last.text += text
    else parts.push({ text, kind })
  }
  // The table grows with the product of lengths: very long texts are shown whole
  if (a.length * b.length > 1_000_000) {
    push(before, "removed")
    push(after, "added")
    return parts
  }
  const common = Array.from(
    { length: a.length + 1 },
    () => new Uint16Array(b.length + 1),
  )
  for (let i = a.length - 1; i >= 0; i--)
    for (let j = b.length - 1; j >= 0; j--)
      common[i][j] =
        a[i] === b[j]
          ? common[i + 1][j + 1] + 1
          : Math.max(common[i + 1][j], common[i][j + 1])
  let i = 0
  let j = 0
  while (i < a.length || j < b.length) {
    if (i < a.length && j < b.length && a[i] === b[j]) {
      push(a[i++], "same")
      j++
    } else if (
      j >= b.length ||
      (i < a.length && common[i + 1][j] >= common[i][j + 1])
    )
      push(a[i++], "removed")
    else push(b[j++], "added")
  }
  return parts
}
