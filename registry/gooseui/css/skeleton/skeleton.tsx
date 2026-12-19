import type * as React from "react"
import styles from "./skeleton.module.css"

/**
 * Skeleton placeholders in plain CSS: a server component, no JavaScript.
 *
 * - `pulse` (default) fades the block in and out.
 * - `shimmer` runs a soft highlight across the block.
 * - `wave` lights blocks up one after another, top to bottom.
 *
 * Inside <SkeletonGroup> the highlight is ONE band shared by every block: each
 * block draws a highlight layer the size of the whole group (the group is the
 * containing block of `position: fixed` because it has a transform), all layers
 * run the same `background-position` animation, and each block clips its layer
 * to its own rounded box with `clip-path: border-box`.
 *
 * The group renders its children directly (no wrapper), so layout styles on the
 * group apply to the blocks as expected.
 */

type SkeletonVariant = "pulse" | "shimmer" | "wave"
type SkeletonShape = "rect" | "text" | "circle"

const shapes: Record<SkeletonShape, string> = {
  rect: styles.rect,
  text: styles.text,
  circle: styles.circle,
}

type SkeletonProps = React.ComponentProps<"div"> & {
  /** Animation. Falls back to the surrounding SkeletonGroup, then to "pulse". */
  variant?: SkeletonVariant
  /** Ready-made form: a text line, a circle or a free rectangle. */
  shape?: SkeletonShape
  /**
   * With children: `true` shows the placeholder and keeps the children invisible
   * but laid out (so nothing jumps), `false` fades the children in.
   */
  loading?: boolean
}

function Skeleton({
  className,
  variant,
  shape = "rect",
  loading,
  children,
  ...props
}: SkeletonProps) {
  const wraps = children !== undefined && children !== null
  const active = !wraps || loading !== false
  return (
    <div
      data-slot="skeleton"
      data-variant={variant}
      data-shape={shape}
      data-loading={wraps ? String(active) : undefined}
      aria-busy={wraps && active ? true : undefined}
      className={[styles.skeleton, shapes[shape], className]
        .filter(Boolean)
        .join(" ")}
      {...props}
    >
      {wraps ? (
        <span
          data-slot="skeleton-content"
          aria-hidden={active ? true : undefined}
          className={styles.content}
        >
          {children}
        </span>
      ) : null}
    </div>
  )
}

type SkeletonGroupProps = React.ComponentProps<"div"> & {
  /** Animation shared by the blocks inside. Default "shimmer". */
  variant?: SkeletonVariant
  /** Text for screen readers. Default "Loading…". */
  label?: string
}

/** Wraps blocks so shimmer and wave run as one wave across all of them. */
function SkeletonGroup({
  className,
  variant = "shimmer",
  label = "Loading…",
  children,
  ...props
}: SkeletonGroupProps) {
  return (
    <div
      data-slot="skeleton-group"
      data-variant={variant}
      role="status"
      aria-busy="true"
      className={[styles.group, className].filter(Boolean).join(" ")}
      {...props}
    >
      <span className={styles.label}>{label}</span>
      {children}
    </div>
  )
}

/** Line widths in percent: fixed, so server and client render the same markup. */
const LINE_WIDTHS = [100, 94, 97, 88]
const LAST_LINE_WIDTH = 62

type SkeletonTextProps = Omit<React.ComponentProps<"div">, "children"> & {
  /** Number of lines. Default 3. */
  lines?: number
  variant?: SkeletonVariant
  /** Class for every line, for example a height. */
  lineClassName?: string
}

/** A paragraph of text lines; the last line is shorter. */
function SkeletonText({
  className,
  lines = 3,
  variant,
  lineClassName,
  ...props
}: SkeletonTextProps) {
  const count = Math.max(1, Math.floor(lines))
  return (
    <div
      data-slot="skeleton-text"
      className={[styles.lines, className].filter(Boolean).join(" ")}
      {...props}
    >
      {Array.from({ length: count }, (_, index) => {
        const last = index === count - 1 && count > 1
        const width = last
          ? LAST_LINE_WIDTH
          : LINE_WIDTHS[index % LINE_WIDTHS.length]
        return (
          <Skeleton
            key={index}
            shape="text"
            variant={variant}
            className={lineClassName}
            style={{ inlineSize: `${width}%` }}
          />
        )
      })}
    </div>
  )
}

/**
 * Wrap real content that replaces a placeholder (for example a Suspense
 * boundary): it fades in on mount through `@starting-style`. Browsers without
 * it just show the content.
 */
function SkeletonReveal({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="skeleton-reveal"
      className={[styles.reveal, className].filter(Boolean).join(" ")}
      {...props}
    />
  )
}

export { Skeleton, SkeletonGroup, SkeletonReveal, SkeletonText }
export type {
  SkeletonGroupProps,
  SkeletonProps,
  SkeletonShape,
  SkeletonTextProps,
  SkeletonVariant,
}
