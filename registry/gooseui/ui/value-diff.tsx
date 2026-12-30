import type * as React from "react"
import { cn } from "@/lib/utils"

export type ValueDiffLabels = {
  field: string
  before: string
  after: string
  added: string
  removed: string
  changed: string
  /** Shown in place of a value that is not there */
  nothing: string
}

const defaultLabels: ValueDiffLabels = {
  field: "Field",
  before: "Before",
  after: "After",
  added: "added",
  removed: "removed",
  changed: "changed",
  nothing: "Empty",
}

export type ValueDiffItem = {
  id: string
  label: React.ReactNode
  kind: "added" | "removed" | "changed"
  before?: React.ReactNode
  after?: React.ReactNode
}

export type ValueDiffProps = Omit<React.ComponentProps<"table">, "children"> & {
  items: readonly ValueDiffItem[]
  /** Headings of the columns, for example "Version 3" and "Version 7" */
  beforeTitle?: React.ReactNode
  afterTitle?: React.ReactNode
  labels?: Partial<ValueDiffLabels>
}

/**
 * Two states of a record side by side, one row per field. On narrow containers
 * the columns turn into blocks under each other. Server component.
 */
export function ValueDiff({
  items,
  beforeTitle,
  afterTitle,
  labels: labelsProp,
  className,
  ...props
}: ValueDiffProps) {
  const t = { ...defaultLabels, ...labelsProp }
  const before = beforeTitle ?? t.before
  const after = afterTitle ?? t.after
  const nothing = <span className="text-muted-foreground">{t.nothing}</span>
  return (
    <div className="@container min-w-0">
      <table
        data-slot="value-diff"
        className={cn(
          "block w-full text-sm @2xl:table @2xl:table-fixed",
          className,
        )}
        {...props}
      >
        <thead className="sr-only @2xl:not-sr-only @2xl:table-header-group">
          <tr className="text-left text-xs text-muted-foreground">
            <th scope="col" className="w-1/5 px-3 py-2 font-medium">
              {t.field}
            </th>
            <th scope="col" className="w-2/5 px-3 py-2 font-medium">
              {before}
            </th>
            <th scope="col" className="w-2/5 px-3 py-2 font-medium">
              {after}
            </th>
          </tr>
        </thead>
        <tbody className="block @2xl:table-row-group">
          {items.map((item) => (
            <tr
              key={item.id}
              data-kind={item.kind}
              className="block border-t py-3 @2xl:table-row @2xl:py-0"
            >
              <th
                scope="row"
                className="block px-3 pb-2 text-left align-top font-medium @2xl:table-cell @2xl:py-3"
              >
                {item.label}
                <span className="block text-xs font-normal text-muted-foreground">
                  {t[item.kind]}
                </span>
              </th>
              {(["before", "after"] as const).map((side) => (
                <td
                  key={side}
                  className="block min-w-0 px-3 py-1 align-top @2xl:table-cell @2xl:py-3"
                >
                  <span
                    aria-hidden="true"
                    className="mb-1 block text-xs text-muted-foreground @2xl:hidden"
                  >
                    {side === "before" ? before : after}
                  </span>
                  <div
                    className={cn(
                      "rounded-md border-l-2 px-3 py-2 break-words whitespace-pre-wrap",
                      side === "before" && item.kind !== "added"
                        ? "border-destructive bg-destructive/10"
                        : side === "after" && item.kind !== "removed"
                          ? "border-success bg-success/10"
                          : "bg-muted/50",
                    )}
                  >
                    {item[side] ?? nothing}
                  </div>
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
