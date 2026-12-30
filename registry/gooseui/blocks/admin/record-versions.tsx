"use client"

import * as React from "react"
import type { Collection, Rec } from "@/registry/gooseui/lib/admin-core"
import { Badge } from "@/registry/gooseui/ui/badge"
import { Button } from "@/registry/gooseui/ui/button"
import { DataTable } from "@/registry/gooseui/ui/data-table"
import { Select, SelectOption } from "@/registry/gooseui/ui/select"
import { Spinner } from "@/registry/gooseui/ui/spinner"
import { toast } from "@/registry/gooseui/ui/toast"
import { fill } from "./admin-labels"
import { useAdmin } from "./admin-provider"
import { ConfirmDialog } from "./confirm-dialog"
import { RecordDiff } from "./record-diff"
import type { SaveResult } from "./record-form"
import { fieldNames, formatDate } from "./record-value"

export type RecordVersion = {
  revision: number
  time: string
  /** Who saved it. Missing for content older than the history */
  name?: string
  /** Names of the changed fields, "price, notes" */
  fields: string
  note?: string
  /** False when only the fact of the change is known */
  hasContent: boolean
}

export type RecordVersionsProps = {
  collection: Collection
  versions: RecordVersion[]
  /** Number of the change that is stored now */
  current: number
  /** Address of the versions, for example "/admin/coins/1/versions/" */
  path: string
  /** Content of an empty list */
  emptyState?: React.ReactNode
}

function useVersionText() {
  const { locale, timeZone, labels } = useAdmin()
  return {
    title: (version: RecordVersion) =>
      fill(labels.versionName, { revision: version.revision }),
    time: (version: RecordVersion) =>
      formatDate(version.time, locale, { time: true, timeZone }),
  }
}

/** Every stored change of a record, newest first */
export function RecordVersions({
  collection,
  versions,
  current,
  path,
  emptyState,
}: RecordVersionsProps) {
  const { labels } = useAdmin()
  const text = useVersionText()
  return (
    <DataTable
      data={versions}
      getRowId={(row) => String(row.revision)}
      caption={labels.version}
      emptyState={emptyState ?? labels.empty}
      noMatchState={labels.noMatch}
      labels={{
        scrollLeft: labels.scrollLeft,
        scrollRight: labels.scrollRight,
      }}
      columns={[
        {
          id: "revision",
          header: labels.version,
          accessor: (row) => row.revision,
          cell: (row) => (
            <span className="inline-flex items-center gap-2">
              {row.hasContent ? (
                <a
                  href={`${path}${row.revision}/`}
                  className="cursor-pointer rounded-sm underline underline-offset-4 outline-none hover:text-primary focus-visible:ring-[3px] focus-visible:ring-ring/50"
                >
                  {text.title(row)}
                </a>
              ) : (
                text.title(row)
              )}
              {row.revision === current ? (
                <Badge variant="outline" size="sm">
                  {labels.current}
                </Badge>
              ) : null}
            </span>
          ),
        },
        { id: "time", header: labels.when, accessor: text.time },
        { id: "name", header: labels.who, accessor: (row) => row.name },
        {
          id: "fields",
          header: labels.what,
          accessor: (row) => row.fields,
          cell: (row) => (
            <span className="block min-w-56 whitespace-normal">
              {row.note || fieldNames(collection, row.fields)}
              {row.hasContent ? null : (
                <span className="block text-muted-foreground">
                  {labels.noContent}
                </span>
              )}
            </span>
          ),
        },
      ]}
    />
  )
}

export type VersionCompareProps = Omit<RecordVersionsProps, "emptyState"> & {
  version: RecordVersion
  record: Rec
  /** The other version. Missing when there is nothing to compare with */
  other?: RecordVersion
  otherRecord?: Rec
  /** Restores the version as a new change. Left out, the button is hidden */
  onRestore?: () => Promise<SaveResult>
  /** Where to go after restoring */
  restoredHref?: string
}

/** One version next to another: only the fields that differ, with a restore button */
export function VersionCompare({
  collection,
  versions,
  current,
  path,
  version,
  record,
  other,
  otherRecord,
  onRestore,
  restoredHref,
}: VersionCompareProps) {
  const { labels, navigate } = useAdmin()
  const text = useVersionText()
  const [asking, setAsking] = React.useState(false)
  const [pending, startTransition] = React.useTransition()

  // The older one always stands on the left, whichever was opened first
  const flip = other !== undefined && other.revision > version.revision
  const [left, right] = flip
    ? [version, other as RecordVersion]
    : [other, version]
  const [before, after] = flip
    ? [record, otherRecord ?? {}]
    : [otherRecord ?? {}, record]

  const restore = () =>
    startTransition(async () => {
      try {
        const result = await onRestore?.()
        setAsking(false)
        if (!result) return
        if (!result.ok) {
          toast.error(result.message)
          return
        }
        toast.success(
          result.changed
            ? fill(labels.restored, { revision: version.revision })
            : labels.same,
        )
        if (restoredHref) navigate(restoredHref)
      } catch {
        toast.error(labels.failed)
      }
    })

  const heading = (item: RecordVersion) => (
    <>
      {text.title(item)}
      <span className="block font-normal">
        {[text.time(item), item.name].filter(Boolean).join(", ")}
      </span>
    </>
  )

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <label className="flex min-w-0 flex-1 basis-64 flex-col gap-2 text-sm sm:max-w-sm">
          {labels.compareWith}
          <Select
            value={other ? String(other.revision) : ""}
            placeholder={labels.compareWith}
            onValueChange={(revision) =>
              navigate(`${path}${version.revision}/?with=${revision}`)
            }
          >
            {versions
              .filter(
                (item) => item.hasContent && item.revision !== version.revision,
              )
              .map((item) => (
                <SelectOption key={item.revision} value={String(item.revision)}>
                  {`${text.title(item)}, ${text.time(item)}`}
                </SelectOption>
              ))}
          </Select>
        </label>
        {onRestore && version.revision !== current ? (
          <Button
            type="button"
            variant="outline"
            disabled={pending}
            onClick={() => setAsking(true)}
          >
            {pending ? <Spinner aria-hidden="true" /> : null}
            {labels.restore}
          </Button>
        ) : null}
      </div>
      {left && right ? (
        <RecordDiff
          collection={collection}
          before={before}
          after={after}
          beforeTitle={heading(left)}
          afterTitle={heading(right)}
        />
      ) : null}
      <ConfirmDialog
        open={asking}
        onOpenChange={setAsking}
        pending={pending}
        question={{
          title: fill(labels.restoreTitle, { revision: version.revision }),
          text: labels.restoreText,
          action: labels.restore,
        }}
        onConfirm={restore}
      />
    </div>
  )
}
