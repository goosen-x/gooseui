import type * as React from "react"
import { cn } from "@/lib/utils"
import { Spinner } from "@/registry/gooseui/ui/spinner"

export type TraceStatus = "pending" | "running" | "success" | "error"
export type TraceItemProps = React.ComponentProps<"details"> & {
  status?: TraceStatus
}

const STYLES = `
[data-slot="trace-item"] {
  --trace-indicator-color: var(--muted-foreground);
  transition: border-color 180ms ease;
}

[data-slot="trace-item"]:is([data-status="running"], [data-status="success"]) {
  --trace-indicator-color: var(--primary);
}

[data-slot="trace-item"][data-status="error"] {
  --trace-indicator-color: var(--destructive);
}

[data-slot="trace-indicator"] {
  color: var(--trace-indicator-color, var(--muted-foreground));
  transition: color 180ms ease;
}

[data-slot="trace-indicator"] > [data-slot="spinner"],
[data-slot="trace-item"][data-status="running"] > [data-slot="trace-trigger"] > [data-slot="trace-indicator"] > [data-slot="trace-dot"] {
  display: none;
}

[data-slot="trace-item"][data-status="running"] > [data-slot="trace-trigger"] > [data-slot="trace-indicator"] > [data-slot="spinner"] {
  display: inline-flex;
}

[data-slot="trace-chevron"] {
  transform-box: view-box;
  transform-origin: center;
  transition: transform 220ms ease-out;
}

[data-slot="trace-item"][open] > [data-slot="trace-trigger"] > [data-slot="trace-chevron"] {
  transform: rotate(90deg);
}

@supports selector(::details-content) and (interpolate-size: allow-keywords) and (transition-behavior: allow-discrete) and (interactivity: inert) {
  [data-slot="trace-item"]::details-content {
    interpolate-size: allow-keywords;
    block-size: 0;
    overflow: clip;
    opacity: 0;
    transition: block-size 240ms ease, opacity 200ms ease, content-visibility 240ms allow-discrete;
  }

  [data-slot="trace-item"][open]::details-content {
    block-size: auto;
    opacity: 1;
  }

  [data-slot="trace-item"]:not([open]) > :not(summary) {
    interactivity: inert;
  }
}

@media (prefers-reduced-motion: reduce) {
  [data-slot="trace-item"],
  [data-slot="trace-indicator"],
  [data-slot="trace-chevron"] {
    transition: none;
  }

  [data-slot="trace-item"]::details-content {
    transition: none;
  }

  [data-slot="trace-indicator"] > [data-slot="spinner"] > svg {
    animation: none;
  }
}
`

function Trace({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div data-slot="trace" className={cn("grid gap-2", className)} {...props} />
  )
}
/** Native details: open/name/onToggle follow the platform's disclosure semantics. */
function TraceItem({
  className,
  status = "pending",
  ...props
}: TraceItemProps) {
  return (
    <>
      <style href="gooseui-trace" precedence="default">
        {STYLES}
      </style>
      <details
        data-slot="trace-item"
        data-status={status}
        className={cn(
          "min-w-0 rounded-lg border bg-card text-card-foreground data-[status=error]:border-destructive",
          className,
        )}
        {...props}
      />
    </>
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
      className={cn(
        "flex cursor-pointer list-none items-center gap-2 rounded-lg px-3 py-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring [&::-webkit-details-marker]:hidden",
        className,
      )}
      {...props}
    >
      <span
        aria-hidden="true"
        data-slot="trace-indicator"
        className="inline-flex size-3.5 shrink-0 items-center justify-center"
      >
        <span
          data-slot="trace-dot"
          className="size-2 rounded-full bg-current"
        />
        <Spinner className="size-full" role="presentation" />
      </span>
      <span className="min-w-0 flex-1 wrap-anywhere">{children}</span>
      <svg
        aria-hidden="true"
        data-slot="trace-chevron"
        className="size-3.5 shrink-0 text-muted-foreground"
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
      className={cn("block text-sm font-medium", className)}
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
      className={cn("block text-xs text-muted-foreground", className)}
      {...props}
    />
  )
}
function TraceContent({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="trace-content"
      className={cn(
        "min-w-0 wrap-anywhere border-t px-3 py-3 text-sm [&_a]:cursor-pointer [&_a]:underline [&_button]:cursor-pointer [&>pre]:whitespace-pre-wrap",
        className,
      )}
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
