"use client"

import type * as React from "react"
import styles from "./copy-field.module.css"

const cx = (...names: (string | false | null | undefined)[]) =>
  names.filter(Boolean).join(" ")

import { CopyButton, type CopyButtonLabels } from "../copy-button/copy-button"

export type CopyFieldLabels = CopyButtonLabels

export type CopyFieldProps = Omit<
  React.ComponentProps<"div">,
  "onCopy" | "children"
> & {
  label: string
  value: string
  /** Text shown instead of the raw value, e.g. a masked token. Copying still uses `value`. */
  displayValue?: React.ReactNode
  mono?: boolean
  /** Cut long values to one line; the full text goes to the tooltip. */
  truncate?: boolean
  timeout?: number
  labels?: Partial<CopyFieldLabels>
  labelClassName?: string
  valueClassName?: string
  onCopy?: (value: string) => void
  onCopyError?: (error: Error) => void
}

const DEFAULT_LABELS: CopyFieldLabels = { copy: "Copy", copied: "Copied" }

/**
 * A “label: value” row with a read-only field and an inline `CopyButton`.
 * All copying, the check mark and the announcements come from CopyButton.
 */
export function CopyField({
  label,
  value,
  displayValue,
  mono = false,
  truncate = true,
  timeout,
  labels,
  labelClassName,
  valueClassName,
  onCopy,
  onCopyError,
  className,
  ...props
}: CopyFieldProps) {
  const text = { ...DEFAULT_LABELS, ...labels }

  return (
    <div
      data-slot="copy-field"
      className={cx(styles.root, className)}
      {...props}
    >
      <span className={cx(styles.label, labelClassName)}>{label}</span>
      <div className={styles.field}>
        <span
          title={truncate ? value : undefined}
          data-truncate={truncate || undefined}
          data-mono={mono || undefined}
          className={cx(styles.value, valueClassName)}
        >
          {displayValue ?? value}
        </span>
        <CopyButton
          variant="inline"
          value={value}
          timeout={timeout}
          labels={{
            copy: `${text.copy}: ${label}`,
            copied: `${text.copied}: ${label}`,
          }}
          onCopy={onCopy}
          onCopyError={onCopyError}
        />
      </div>
    </div>
  )
}
