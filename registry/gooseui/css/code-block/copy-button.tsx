"use client"

import type * as React from "react"
import { useCopyToClipboard } from "@/registry/gooseui/hooks/use-copy-to-clipboard"
import styles from "./code-block.module.css"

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
        className={[styles.copy, className].filter(Boolean).join(" ")}
        data-size={size}
        {...props}
      >
        <svg
          aria-hidden="true"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          {copied ? (
            <path d="m5 12 4 4L19 6" />
          ) : (
            <>
              <rect x="8" y="8" width="13" height="13" rx="2" />
              <path d="M16 5V3H3v13h2" />
            </>
          )}
        </svg>
        {withLabel && name}
      </button>
      <span className={styles.srOnly} aria-live="polite">
        {copied && text.copied}
      </span>
    </>
  )
}
