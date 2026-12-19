import type * as React from "react"
import { Children, cloneElement, isValidElement } from "react"
import styles from "./timeline.module.css"

const cx = (...names: (string | false | null | undefined)[]) =>
  names.filter(Boolean).join(" ")

export type TimelineOrientation = "vertical" | "horizontal"
export type TimelinePosition = "left" | "right" | "alternate"
export type TimelineStatus = "completed" | "current" | "upcoming"

export type TimelineLabels = Record<TimelineStatus, string>

const DEFAULT_LABELS: TimelineLabels = {
  completed: "Completed",
  current: "Current",
  upcoming: "Upcoming",
}

function CheckIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={3}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M20 6 9 17l-5-5" pathLength={1} />
    </svg>
  )
}

/** CSS string literal for a custom property, read back with content: var(). */
const cssString = (value: string) => JSON.stringify(value)

export type TimelineProps = React.ComponentProps<"ol"> & {
  orientation?: TimelineOrientation
  /**
   * Where the content sits relative to the line. In horizontal mode
   * `left` means below and `right` means above.
   */
  position?: TimelinePosition
  /** Screen reader text for each status. */
  labels?: Partial<TimelineLabels>
  /**
   * Index of the current step. Items before it become completed, the item at
   * it becomes current, the rest become upcoming. A `status` set on an item
   * wins over this.
   */
  activeIndex?: number
  /**
   * The previous `activeIndex`. When given, transitions across several steps
   * play one after another instead of all at once.
   */
  fromIndex?: number
}

const STEP_MS = 450

export function Timeline({
  orientation = "vertical",
  position = "left",
  labels,
  activeIndex,
  fromIndex,
  className,
  style,
  children,
  ...props
}: TimelineProps) {
  const text = { ...DEFAULT_LABELS, ...labels }
  let index = 0
  const items =
    activeIndex === undefined
      ? children
      : Children.map(children, (child) => {
          if (
            !isValidElement<TimelineItemProps>(child) ||
            child.type !== TimelineItem
          ) {
            return child
          }
          const i = index++
          const status: TimelineStatus =
            i < activeIndex
              ? "completed"
              : i === activeIndex
                ? "current"
                : "upcoming"
          const from = fromIndex ?? activeIndex
          const forward = activeIndex >= from
          const delays = {
            "--timeline-delay": `${Math.abs(i - from) * STEP_MS}ms`,
            "--timeline-line-delay": `${Math.max(0, forward ? i - from : from - 1 - i) * STEP_MS}ms`,
          }
          return cloneElement(child, {
            status: child.props.status ?? status,
            style: { ...delays, ...child.props.style } as React.CSSProperties,
          })
        })
  return (
    <ol
      data-slot="timeline"
      data-orientation={orientation}
      data-position={position}
      className={cx(styles.timeline, className)}
      {...props}
      // Status names reach every marker through inherited custom properties
      style={
        {
          "--timeline-label-completed": cssString(text.completed),
          "--timeline-label-current": cssString(text.current),
          "--timeline-label-upcoming": cssString(text.upcoming),
          ...style,
        } as React.CSSProperties
      }
    >
      {items}
    </ol>
  )
}

export type TimelineItemProps = React.ComponentProps<"li"> & {
  status?: TimelineStatus
}

export function TimelineItem({
  status,
  className,
  ...props
}: TimelineItemProps) {
  return (
    <li
      data-slot="timeline-item"
      data-status={status}
      aria-current={status === "current" ? "step" : undefined}
      className={cx(styles.item, className)}
      {...props}
    />
  )
}

export type TimelineMarkerProps = React.ComponentProps<"span">

/** Dot or icon on the line. Pass an icon as children to replace the default. */
export function TimelineMarker({
  className,
  children,
  ...props
}: TimelineMarkerProps) {
  // The status lives on the parent item, so the look is picked in CSS
  return (
    <span
      data-slot="timeline-marker"
      className={cx(styles.marker, className)}
      {...props}
    >
      <span aria-hidden="true" className={styles.markerInner}>
        {children ?? (
          <span data-slot="timeline-fallback" className={styles.fallback}>
            <span
              data-for="none"
              className={cx(styles.glyph, styles.dotNone)}
            />
            <span
              data-for="current"
              className={cx(styles.glyph, styles.dotCurrent)}
            />
            <span
              data-for="completed"
              className={cx(styles.glyph, styles.checkGlyph)}
            >
              <CheckIcon />
            </span>
          </span>
        )}
      </span>
      <span data-slot="timeline-status" className={styles.status} />
    </span>
  )
}

export type TimelineConnectorProps = React.ComponentProps<"span"> & {
  variant?: "solid" | "dashed"
}

export function TimelineConnector({
  variant = "solid",
  className,
  ...props
}: TimelineConnectorProps) {
  // Size and side come from the stylesheet, keyed off the timeline orientation
  return (
    <span
      data-slot="timeline-connector"
      data-variant={variant}
      aria-hidden="true"
      className={cx(styles.connector, className)}
      {...props}
    />
  )
}

export function TimelineContent({
  className,
  ...props
}: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="timeline-content"
      className={cx(styles.content, className)}
      {...props}
    />
  )
}

export function TimelineTitle({
  className,
  ...props
}: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="timeline-title"
      className={cx(styles.title, className)}
      {...props}
    />
  )
}

export function TimelineDescription({
  className,
  ...props
}: React.ComponentProps<"p">) {
  return (
    <p
      data-slot="timeline-description"
      className={cx(styles.description, className)}
      {...props}
    />
  )
}

export function TimelineTime({
  className,
  ...props
}: React.ComponentProps<"time">) {
  return (
    <time
      data-slot="timeline-time"
      className={cx(styles.time, className)}
      {...props}
    />
  )
}
