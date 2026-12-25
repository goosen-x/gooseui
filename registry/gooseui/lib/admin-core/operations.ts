import {
  allows,
  type Collection,
  type DataField,
  dataFields,
  type Issue,
  isUnknown,
  type Rec,
  type Roles,
  sameValue,
} from "./schema"
import { cleanValue, missingFields, newIssues } from "./validate"

export type Change =
  /** New values by field name. `null` or an empty text puts a field back to "not known yet" */
  | { type: "set"; values: Rec; publish?: boolean }
  /** Content of an old version */
  | { type: "restore"; from: Snapshot }

/** What a version stores: enough to read the record later */
export type Snapshot = { version: number; record: Rec }

/** A new value, or the untouched input with reasons. Nothing in between */
export type Result<T> =
  | { ok: true; value: T; changed: boolean; fields: string[] }
  | { ok: false; value: T; issues: Issue[] }

/** Version of a stored record. Records without one were written by version 1 */
const versionOf = (record: Rec) =>
  typeof record.schemaVersion === "number" ? record.schemaVersion : 1

/** A checkbox has two states, so "no" and a missing value are the same */
const same = (field: DataField, a: unknown, b: unknown) =>
  field.type === "checkbox"
    ? Boolean(a) === Boolean(b)
    : (isUnknown(a) && isUnknown(b)) || sameValue(a, b)

function write(record: Rec, field: DataField, value: unknown) {
  if (value !== undefined) record[field.name] = value
  else if (field.blank !== undefined) record[field.name] = field.blank
  else delete record[field.name]
}

/** Names of the fields that differ between two records */
export function changedFields(collection: Collection, before: Rec, after: Rec) {
  return dataFields(collection.fields)
    .filter((field) => !field.virtual)
    .filter(
      (field) =>
        !same(
          field,
          cleanValue(field, before[field.name]),
          cleanValue(field, after[field.name]),
        ),
    )
    .map((field) => field.name)
}

/**
 * Moves unsaved values onto a newer state of the record. Fields the person did
 * not touch take the new content. `clashes` are the fields both sides changed:
 * `values` keeps the unsaved ones, and the interface has to ask before saving.
 */
export function rebase(
  collection: Collection,
  base: Rec,
  values: Rec,
  fresh: Rec,
): { values: Rec; clashes: string[] } {
  const mine = changedFields(collection, base, values)
  const theirs = changedFields(collection, base, fresh)
  const next = { ...fresh }
  for (const name of mine) next[name] = values[name]
  return {
    values: next,
    clashes: mine.filter(
      (name) =>
        theirs.includes(name) &&
        changedFields(collection, fresh, next).includes(name),
    ),
  }
}

/** Returns a changed copy of the record, or the untouched record with reasons */
export function applyChange(
  collection: Collection,
  record: Rec,
  change: Change,
  roles: Roles,
): Result<Rec> {
  const fail = (issues: Issue[]): Result<Rec> => ({
    ok: false,
    value: record,
    issues,
  })
  if (versionOf(record) > collection.version)
    return fail([{ code: "newer_version", path: "schemaVersion" }])
  if (!allows(collection.access?.update, roles))
    return fail([{ code: "forbidden", path: "" }])
  if (change.type === "restore" && change.from.version > collection.version)
    return fail([{ code: "newer_version", path: "schemaVersion" }])

  const known = dataFields(collection.fields)
  const next = { ...record }
  const issues: Issue[] = []
  const touched: DataField[] = []

  const put = (field: DataField, value: unknown) => {
    const clean = cleanValue(field, value)
    if (same(field, cleanValue(field, record[field.name]), clean)) return
    if (field.readOnly || field.virtual)
      issues.push({ code: "read_only", path: field.name })
    else if (!allows(field.access?.update, roles))
      issues.push({ code: "forbidden", path: field.name })
    else {
      write(next, field, clean)
      touched.push(field)
    }
  }

  if (change.type === "restore") {
    for (const field of known) {
      if (field.readOnly || field.virtual || field.keepOnRestore) continue
      if (field.name === collection.draftField) continue
      put(field, change.from.record[field.name])
    }
  } else {
    for (const [name, value] of Object.entries(change.values)) {
      const field = known.find((item) => item.name === name)
      if (!field) issues.push({ code: "unknown_field", path: name })
      // The draft mark changes only through `publish`, which checks the record
      else if (name === collection.draftField)
        issues.push({ code: "read_only", path: name })
      else put(field, value)
    }
  }

  const { draftField } = collection
  const wasDraft = draftField !== undefined && record[draftField] === true
  const publish = change.type === "set" && change.publish === true && wasDraft
  if (publish) delete next[draftField]

  // An old version was accepted once, so its values come back as they were
  if (change.type === "set")
    for (const field of touched) {
      const before = cleanValue(field, record[field.name])
      issues.push(...newIssues(field, before, next[field.name]))
    }
  // A draft may have gaps. A published record must not get new ones, but an
  // old gap elsewhere does not block an unrelated change.
  const published = !wasDraft || publish
  if (published)
    issues.push(
      ...missingFields(collection, next).filter(
        (gap) => publish || touched.some((field) => field.name === gap.path),
      ),
    )

  if (issues.length) return fail(issues)
  const fields = touched.map((field) => field.name)
  if (publish) fields.push(draftField)
  if (!fields.length) return { ok: true, value: record, changed: false, fields }
  if (collection.version > 1) next.schemaVersion = collection.version
  return { ok: true, value: next, changed: true, fields }
}

/** One change for many records: all of them or none */
export function applyToAll(
  collection: Collection,
  records: readonly { id: string; record: Rec }[],
  change: Change,
  roles: Roles,
): Result<{ id: string; record: Rec; fields: string[] }[]> {
  const input = records.map((item) => ({ ...item, fields: [] as string[] }))
  const issues: Issue[] = []
  const next = records.map(({ id, record }) => {
    const result = applyChange(collection, record, change, roles)
    if (result.ok) return { id, record: result.value, fields: result.fields }
    issues.push(...result.issues.map((issue) => ({ ...issue, record: id })))
    return { id, record, fields: [] }
  })
  if (issues.length) return { ok: false, value: input, issues }
  const fields = [...new Set(next.flatMap((item) => item.fields))]
  return { ok: true, value: next, changed: fields.length > 0, fields }
}

export function takeSnapshot(record: Rec): Snapshot {
  return { version: versionOf(record), record }
}

/** Reads a stored version. A version written by newer code is refused as it is */
export function readSnapshot(
  collection: Collection,
  snapshot: Snapshot,
): Result<Rec> {
  return snapshot.version > collection.version
    ? {
        ok: false,
        value: snapshot.record,
        issues: [{ code: "newer_version", path: "schemaVersion" }],
      }
    : { ok: true, value: snapshot.record, changed: false, fields: [] }
}
