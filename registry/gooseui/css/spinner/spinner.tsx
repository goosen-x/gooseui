import type * as React from "react"
import styles from "./spinner.module.css"

/**
 * Loading indicator. Server component, no JavaScript.
 *
 * role="status" with visually hidden text for screen readers; the icon itself
 * is hidden from them. Size comes from `inline-size`/`block-size` on className
 * or the `--spinner-size` variable, colour from `color`.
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
      className={[styles.spinner, className].filter(Boolean).join(" ")}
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
        className={styles.icon}
      >
        <path d="M21 12a9 9 0 1 1-6.219-8.56" />
      </svg>
      <span className={styles.label}>{label}</span>
    </span>
  )
}

export { Spinner }
