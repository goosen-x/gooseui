import type * as React from "react"
import styles from "./trace.module.css"

export type TraceStatus = "pending" | "running" | "success" | "error"
export type TraceItemProps = React.ComponentProps<"details"> & {
  status?: TraceStatus
}

function Trace({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="trace"
      className={[styles.root, className].filter(Boolean).join(" ")}
      {...props}
    />
  )
}
/** Native details: open/name/onToggle follow the platform's disclosure semantics. */
function TraceItem({
  className,
  status = "pending",
  ...props
}: TraceItemProps) {
  return (
    <details
      data-slot="trace-item"
      data-status={status}
      className={[styles.item, className].filter(Boolean).join(" ")}
      {...props}
    />
  )
}
function TraceTrigger({
  className,
  children,
  ...props
}: React.ComponentProps<"summary">) {
  return (
    <summary
      data-slot="trace-trigger"
      className={[styles.trigger, className].filter(Boolean).join(" ")}
      {...props}
    >
      <span
        aria-hidden="true"
        data-slot="trace-indicator"
        className={styles.indicator}
      >
        <span data-slot="trace-dot" className={styles.dot} />
        <span
          data-slot="spinner"
          className={styles.spinner}
          aria-hidden="true"
        />
      </span>
      <span className={styles.label}>{children}</span>
      <svg
        aria-hidden="true"
        data-slot="trace-chevron"
        className={styles.chevron}
        viewBox="0 0 16 16"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="m6 4 4 4-4 4" />
      </svg>
    </summary>
  )
}
function TraceTitle({ className, ...props }: React.ComponentProps<"span">) {
  return (
    <span
      data-slot="trace-title"
      className={[styles.title, className].filter(Boolean).join(" ")}
      {...props}
    />
  )
}
function TraceDescription({
  className,
  ...props
}: React.ComponentProps<"span">) {
  return (
    <span
      data-slot="trace-description"
      className={[styles.description, className].filter(Boolean).join(" ")}
      {...props}
    />
  )
}
function TraceContent({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="trace-content"
      className={[styles.content, className].filter(Boolean).join(" ")}
      {...props}
    />
  )
}
export {
  Trace,
  TraceItem,
  TraceTrigger,
  TraceTitle,
  TraceDescription,
  TraceContent,
}
