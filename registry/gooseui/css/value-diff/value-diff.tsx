import type * as React from "react"
import styles from "./value-diff.module.css"

const cx = (...names: (string | undefined)[]) => names.filter(Boolean).join(" ")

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
  const nothing = <span className={styles.muted}>{t.nothing}</span>
  return (
    <div className={styles.root}>
      <table
        data-slot="value-diff"
        className={cx(styles.table, className)}
        {...props}
      >
        <thead className={styles.head}>
          <tr>
            <th scope="col">{t.field}</th>
            <th scope="col">{before}</th>
            <th scope="col">{after}</th>
          </tr>
        </thead>
        <tbody className={styles.body}>
          {items.map((item) => (
            <tr key={item.id} data-kind={item.kind} className={styles.row}>
              <th scope="row" className={styles.label}>
                {item.label}
                <span className={styles.kind}>{t[item.kind]}</span>
              </th>
              {(["before", "after"] as const).map((side) => (
                <td key={side} className={styles.cell}>
                  <span aria-hidden="true" className={styles.caption}>
                    {side === "before" ? before : after}
                  </span>
                  <div
                    className={cx(
                      styles.value,
                      side === "before" && item.kind !== "added"
                        ? styles.old
                        : side === "after" && item.kind !== "removed"
                          ? styles.new
                          : undefined,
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
