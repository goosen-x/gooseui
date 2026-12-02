import type * as React from "react"
import { cn } from "@/lib/utils"

/**
 * Loading indicator. Server component, no JavaScript.
 *
 * role="status" with visually hidden text for screen readers; the icon itself
 * is hidden from them. Size and color come from className (size-*, text-*).
 */

export type SpinnerProps = Omit<React.ComponentProps<"span">, "children"> & {
  /** Text for screen readers */
  label?: string
}

function Spinner({ className, label = "Loading", ...props }: SpinnerProps) {
  return (
    <span
      role="status"
      data-slot="spinner"
      className={cn("inline-flex size-4 shrink-0", className)}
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
        className="size-full animate-spin motion-reduce:animate-[spin_1.5s_linear_infinite]"
      >
        <path d="M21 12a9 9 0 1 1-6.219-8.56" />
      </svg>
      <span className="sr-only">{label}</span>
    </span>
  )
}

export { Spinner }
