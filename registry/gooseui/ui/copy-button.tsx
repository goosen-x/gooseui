"use client"

import type * as React from "react"
import { cn } from "@/lib/utils"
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

const ease = "ease-out motion-reduce:transition-none"

// Copy icon that turns into a check mark while copied, CSS only. Paths:
// Lucide (ISC). The back sheet slides onto the front one and merges with it,
// the outline of the front sheet flows into a tick (one path holds both
// shapes, the visible dash moves along it, like the GooseUI Checkbox), and
// the tick pops to the centre at 1.5x with the stroke width compensated.
// Back: the tick shrinks and flows back into the sheet, the back sheet slides
// out. The state comes from data-copied on the button.
const ON = `[data-slot="copy-button"][data-copied]`
const ICON_STYLES = `
.gooseui-copy-back {
  transition:
    transform 320ms cubic-bezier(0.65, 0, 0.35, 1) 520ms,
    opacity 0s linear 520ms;
}
${ON} .gooseui-copy-back {
  transform: translate(6px, 6px);
  opacity: 0;
  transition:
    transform 320ms cubic-bezier(0.65, 0, 0.35, 1),
    opacity 0s linear 320ms;
}
.gooseui-copy-front {
  stroke-width: 2;
  stroke-dasharray: 52.57 999;
  stroke-dashoffset: 0;
  transition:
    stroke-dasharray 500ms ease-out 120ms,
    stroke-dashoffset 500ms ease-out 120ms,
    stroke-width 220ms ease-out;
}
${ON} .gooseui-copy-front {
  stroke-width: 1.3333;
  stroke-dasharray: 15.42 999;
  stroke-dashoffset: -56.94;
  transition:
    stroke-dasharray 500ms ease-out 280ms,
    stroke-dashoffset 500ms ease-out 280ms,
    stroke-width 420ms ease-out 620ms;
}
.gooseui-copy-pop {
  transform-box: view-box;
  transform-origin: 16.55px 15px;
  transition: transform 220ms cubic-bezier(0.4, 0, 0.2, 1);
}
${ON} .gooseui-copy-pop {
  transform: translate(-4.55px, -3.5px) scale(1.5);
  transition: transform 420ms cubic-bezier(0.34, 1.56, 0.64, 1) 620ms;
}
@media (prefers-reduced-motion: reduce) {
  .gooseui-copy-back,
  .gooseui-copy-front,
  .gooseui-copy-pop {
    transition: none !important;
  }
}
`

function CopyIcon({ className }: { className?: string }) {
  return (
    <>
      <style href="gooseui-copy-button" precedence="default">
        {ICON_STYLES}
      </style>
      <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
        className={cn("shrink-0 overflow-visible", className)}
      >
        <path
          className="gooseui-copy-back"
          d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"
        />
        <g className="gooseui-copy-pop">
          <path
            className="gooseui-copy-front"
            d="M8 11.5V20a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V10a2 2 0 0 0-2-2H10a2 2 0 0 0-2 2v1.5l7 7 7-7"
          />
        </g>
      </svg>
    </>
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
        className={cn(
          "group/copy inline-flex shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-md text-sm font-medium outline-none transition-colors",
          "focus-visible:ring-[3px] focus-visible:ring-ring/50 disabled:pointer-events-none disabled:opacity-50",
          variant === "icon" &&
            "text-muted-foreground hover:bg-accent hover:text-accent-foreground",
          variant === "icon" && (size === "sm" ? "size-7" : "size-8"),
          variant === "inline" &&
            "size-6 rounded-sm text-muted-foreground hover:text-foreground",
          withLabel &&
            "border bg-background shadow-xs hover:bg-accent hover:text-accent-foreground",
          withLabel && (size === "sm" ? "h-7 px-2.5 text-xs" : "h-8 px-3"),
          className,
        )}
        {...props}
      >
        <CopyIcon
          className={
            size === "sm" || variant === "inline" ? "size-3.5" : "size-4"
          }
        />
        {withLabel && (
          // Both labels share one grid cell, so the width does not jump.
          <span className="grid overflow-hidden">
            <span
              className={cn(
                "col-start-1 row-start-1 transition-[opacity,translate] duration-200",
                ease,
                "group-data-copied/copy:-translate-y-full group-data-copied/copy:opacity-0",
              )}
            >
              {text.copy}
            </span>
            <span
              aria-hidden="true"
              className={cn(
                "col-start-1 row-start-1 translate-y-full opacity-0 transition-[opacity,translate] duration-200",
                ease,
                "group-data-copied/copy:translate-y-0 group-data-copied/copy:opacity-100",
              )}
            >
              {text.copied}
            </span>
          </span>
        )}
      </button>
      {/* Announced outside the button: live regions inside controls are unreliable. */}
      <span className="sr-only" aria-live="polite">
        {copied ? text.copied : ""}
      </span>
    </>
  )
}
