"use client"

import type * as React from "react"
import styles from "./copy-button.module.css"

const cx = (...names: (string | false | null | undefined)[]) =>
  names.filter(Boolean).join(" ")

import { useCopyToClipboard } from "@/registry/gooseui/hooks/use-copy-to-clipboard"

export type CopyButtonLabels = {
  /** Visible text (label variant) and accessible name before copying. */
  copy: string
  /** Visible text (label variant) and accessible name after copying. */
  copied: string
}

export type CopyButtonProps = Omit<
  React.ComponentProps<"button">,
  "value" | "onCopy" | "children"
> & {
  /** Text to copy. A function is called on click, handy for content that changes. */
  value: string | (() => string)
  /**
   * `icon` is a square icon button, `label` adds a text label, `inline` is a
   * small icon for the end of a field.
   */
  variant?: "icon" | "label" | "inline"
  size?: "sm" | "md"
  /** How long the check mark stays, in ms. */
  timeout?: number
  labels?: Partial<CopyButtonLabels>
  onCopy?: (value: string) => void
  onCopyError?: (error: Error) => void
}

const DEFAULT_LABELS: CopyButtonLabels = { copy: "Copy", copied: "Copied" }

// Copy icon that turns into a check mark while copied, CSS only. Paths:
// Lucide (ISC). The back sheet slides onto the front one and merges with it,
// the outline of the front sheet flows into a tick (one path holds both
// shapes, the visible dash moves along it, like the GooseUI Checkbox), and
// the tick pops to the centre at 1.5x with the stroke width compensated.
// Back: the tick shrinks and flows back into the sheet, the back sheet slides
// out. The state comes from data-copied on the button (copy-button.module.css).
function CopyIcon({ className }: { className?: string }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={cx(styles.icon, className)}
    >
      <path
        className={styles.back}
        d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"
      />
      <g className={styles.pop}>
        <path
          className={styles.front}
          d="M8 11.5V20a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V10a2 2 0 0 0-2-2H10a2 2 0 0 0-2 2v1.5l7 7 7-7"
        />
      </g>
    </svg>
  )
}

/**
 * Copies `value` on click. Copying goes through `useCopyToClipboard`, so
 * `onCopy` / `onCopyError` fire once per click and nothing else shows a toast.
 */
export function CopyButton({
  value,
  variant = "icon",
  size = "md",
  timeout = 2000,
  labels,
  onCopy,
  onCopyError,
  onClick,
  className,
  type = "button",
  ...props
}: CopyButtonProps) {
  const text = { ...DEFAULT_LABELS, ...labels }
  const { copy, copied } = useCopyToClipboard({
    timeout,
    onCopy,
    onError: onCopyError,
  })
  const withLabel = variant === "label"
  const name = copied ? text.copied : text.copy

  return (
    <>
      <button
        type={type}
        aria-label={withLabel ? undefined : name}
        title={withLabel ? undefined : name}
        data-slot="copy-button"
        data-variant={variant}
        data-copied={copied ? "" : undefined}
        onClick={(event) => {
          onClick?.(event)
          if (event.defaultPrevented) return
          void copy(typeof value === "function" ? value() : value)
        }}
        data-size={size}
        className={cx(styles.button, className)}
        {...props}
      >
        <CopyIcon />
        {withLabel && (
          // Both labels share one grid cell, so the width does not jump.
          <span className={styles.labels}>
            <span className={styles.copyLabel}>{text.copy}</span>
            <span aria-hidden="true" className={styles.copiedLabel}>
              {text.copied}
            </span>
          </span>
        )}
      </button>
      {/* Announced outside the button: live regions inside controls are unreliable. */}
      <span className={styles.srOnly} aria-live="polite">
        {copied ? text.copied : ""}
      </span>
    </>
  )
}
