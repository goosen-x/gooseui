"use client"

import type * as React from "react"
import {
  type Collection,
  type DataField,
  diffRecords,
  diffWords,
  isUnknown,
  type Rec,
} from "@/registry/gooseui/lib/admin-core"
import { ValueDiff } from "@/registry/gooseui/ui/value-diff"
import { useAdmin } from "./admin-provider"
import { valueText } from "./record-value"

export type RecordDiffProps = {
  collection: Collection
  before: Rec
  after: Rec
  beforeTitle: React.ReactNode
  afterTitle: React.ReactNode
  /** Names of the fields to compare. Default: all */
  only?: readonly string[]
}

/** Fields that differ between two records, side by side, with changed words marked */
export function RecordDiff({
  collection,
  before,
  after,
  beforeTitle,
  afterTitle,
  only,
}: RecordDiffProps) {
  const { locale, timeZone, labels } = useAdmin()
  const differences = diffRecords(collection, before, after).filter(
    ({ path }) => !only || only.includes(path.split(".")[0]),
  )

  const show = (
    field: DataField,
    value: unknown,
    pair: unknown,
    side: "before" | "after",
  ) => {
    if (isUnknown(value)) return undefined
    const isText = field.type === "text" || field.type === "textarea"
    if (!isText || isUnknown(pair))
      return valueText(field, value, { locale, timeZone, labels })
    const [a, b] = side === "before" ? [value, pair] : [pair, value]
    return diffWords(String(a), String(b))
      .filter((part) => part.kind !== (side === "before" ? "added" : "removed"))
      .map((part, index) =>
        part.kind === "same" ? (
          part.text
        ) : (
          <mark
            key={index}
            className={
              side === "before"
                ? "rounded-xs bg-destructive/30 text-inherit"
                : "rounded-xs bg-success/30 text-inherit"
            }
          >
            {part.text}
          </mark>
        ),
      )
  }

  if (!differences.length)
    return <p className="text-sm text-muted-foreground">{labels.same}</p>
  return (
    <ValueDiff
      beforeTitle={beforeTitle}
      afterTitle={afterTitle}
      labels={{
        field: labels.diffField,
        nothing: labels.unknown,
        added: labels.added,
        removed: labels.removed,
        changed: labels.changed,
      }}
      items={differences.map((item) => ({
        id: item.path,
        label: item.label,
        kind: item.kind,
        before: show(item.field, item.before, item.after, "before"),
        after: show(item.field, item.after, item.before, "after"),
      }))}
    />
  )
}
