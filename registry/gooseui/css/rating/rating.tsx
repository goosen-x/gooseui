"use client"

import * as React from "react"
import styles from "./rating.module.css"

const cx = (...names: (string | false | null | undefined)[]) =>
  names.filter(Boolean).join(" ")

export type RatingShape = "star" | "sparkle"
export type RatingSize = "sm" | "md" | "lg"

export type RatingLabels = {
  /** Accessible name of the whole rating */
  group: string
  /** Accessible name of a single option in interactive mode */
  item: (value: number, max: number) => string
  /** Screen reader text in read-only mode */
  summary: (value: number, max: number) => string
  /** Accessible name of the "no rating" option added by allowClear */
  clear: string
}

export type RatingProps = Omit<
  React.ComponentProps<"div">,
  "defaultValue" | "onChange" | "children"
> & {
  value?: number | null
  defaultValue?: number | null
  /**
   * Called with the new score, or null after clearing.
   * Works when Rating is rendered inside a client component.
   */
  onValueChange?: (value: number | null) => void
  max?: number
  size?: RatingSize
  shape?: RatingShape
  readOnly?: boolean
  disabled?: boolean
  /** Name of the radio group, so the score is sent with a form */
  name?: string
  /** The form must have a score before it can be sent */
  required?: boolean
  /** Clicking the selected star again clears the rating */
  allowClear?: boolean
  labels?: Partial<RatingLabels>
}

const defaultLabels: RatingLabels = {
  group: "Rating",
  item: (value, max) => `${value} of ${max}`,
  summary: (value, max) => `Rated ${Number(value.toFixed(1))} out of ${max}`,
  clear: "No rating",
}

/* classes: sm md lg */
const sizeClass: Record<RatingSize, string> = {
  sm: styles.sm,
  md: styles.md,
  lg: styles.lg,
}

// Star polygon centred in a 24×24 box with the first point facing up.
function polygon(points: number, outer: number, inner: number) {
  const coords: string[] = []
  for (let i = 0; i < points * 2; i++) {
    const r = i % 2 === 0 ? outer : inner
    const angle = (Math.PI / points) * i - Math.PI / 2
    coords.push(
      `${(12 + r * Math.cos(angle)).toFixed(2)},${(12 + r * Math.sin(angle)).toFixed(2)}`,
    )
  }
  return coords.join(" ")
}

const SHAPES: Record<RatingShape, string> = {
  star: polygon(5, 10.5, 4.4),
  sparkle: polygon(8, 10.5, 5),
}

// One keyframes name per score (rating.module.css): switching 3 → 4 changes the
// name on every lit star, which restarts the flash without any JavaScript.
function ShapeIcon({
  shape,
  className,
  filled,
}: {
  shape: RatingShape
  className?: string
  filled: boolean
}) {
  return (
    <svg
      viewBox="0 0 24 24"
      aria-hidden="true"
      className={cx(styles.svg, className)}
    >
      <polygon
        points={SHAPES[shape]}
        fill={filled ? "currentColor" : "none"}
        stroke="currentColor"
        strokeWidth={1.5}
        strokeLinejoin="round"
      />
    </svg>
  )
}

function ReadOnlyRating({
  value,
  max,
  size,
  shape,
  labels,
  className,
  ...rest
}: Omit<
  React.ComponentProps<"div">,
  "defaultValue" | "onChange" | "children"
> & {
  value: number
  max: number
  size: RatingSize
  shape: RatingShape
  labels: RatingLabels
}) {
  const clamped = Math.max(0, Math.min(max, value))
  return (
    <div
      role="img"
      aria-label={labels.summary(clamped, max)}
      data-slot="rating"
      className={cx(styles.readOnly, className)}
      {...rest}
    >
      {Array.from({ length: max }, (_, i) => {
        const fraction = Math.max(0, Math.min(1, clamped - i))
        return (
          <span key={i} className={cx(styles.slot, sizeClass[size])}>
            <ShapeIcon shape={shape} filled={false} className={styles.empty} />
            <span
              className={styles.fill}
              style={{ inlineSize: `${fraction * 100}%` }}
            >
              <ShapeIcon
                shape={shape}
                filled
                className={cx(styles.full, sizeClass[size])}
              />
            </span>
          </span>
        )
      })}
    </div>
  )
}

/**
 * Star rating on native radio inputs. Hover preview, fill and the flash on
 * selection are plain CSS, so it works in Server Components and without JS.
 */
export function Rating({
  value,
  defaultValue,
  onValueChange,
  max = 5,
  size = "md",
  shape = "star",
  readOnly = false,
  disabled = false,
  name,
  required,
  allowClear = false,
  labels: labelsProp,
  className,
  ...rest
}: RatingProps) {
  const labels = { ...defaultLabels, ...labelsProp }
  const id = React.useId()

  if (readOnly) {
    return (
      <ReadOnlyRating
        value={value ?? defaultValue ?? 0}
        max={max}
        size={size}
        shape={shape}
        labels={labels}
        className={className}
        {...rest}
      />
    )
  }

  // Controlled only with a handler, otherwise value is just the start state
  const controlled = value !== undefined && onValueChange !== undefined
  const initial = value !== undefined ? value : (defaultValue ?? null)
  const state = (n: number | null) =>
    controlled ? { checked: value === n } : { defaultChecked: initial === n }
  const input = (n: number | null) => ({
    type: "radio" as const,
    name: name ?? `gooseui-rating${id}`,
    // Without a name the group stays out of any surrounding form
    form: name ? undefined : `${id}-none`,
    value: n ?? "",
    disabled,
    required,
    onChange: onValueChange ? () => onValueChange(n) : undefined,
    ...state(n),
  })
  const clearId = `${id}-clear`

  return (
    <div
      role="radiogroup"
      aria-label={labels.group}
      aria-disabled={disabled || undefined}
      data-disabled={disabled ? "" : undefined}
      data-slot="rating"
      className={cx(styles.root, className)}
      {...rest}
    >
      {allowClear && (
        <input
          {...input(null)}
          id={clearId}
          aria-label={labels.clear}
          className={cx(styles.srOnly, styles.clear)}
        />
      )}
      {Array.from({ length: max }, (_, i) => {
        const n = i + 1
        return (
          <span
            key={n}
            className={styles.cell}
            style={{ "--gr-i": i } as React.CSSProperties}
          >
            <label className={styles.star}>
              <input
                {...input(n)}
                aria-label={labels.item(n, max)}
                className={styles.srOnly}
              />
              <svg
                viewBox="0 0 24 24"
                aria-hidden="true"
                className={cx(styles.svg, sizeClass[size])}
              >
                <circle
                  cx={12}
                  cy={12}
                  r={10}
                  fill="none"
                  stroke="currentColor"
                  className={styles.ring}
                />
                <polygon
                  points={SHAPES[shape]}
                  fill="none"
                  stroke="currentColor"
                  strokeWidth={1.5}
                  strokeLinejoin="round"
                  className={styles.off}
                />
                <polygon
                  points={SHAPES[shape]}
                  fill="currentColor"
                  stroke="currentColor"
                  strokeWidth={1.5}
                  strokeLinejoin="round"
                  className={styles.on}
                />
              </svg>
            </label>
            {allowClear && !disabled && (
              // Covers the selected star: a second click picks "no rating"
              <label
                htmlFor={clearId}
                aria-hidden="true"
                className={styles.unset}
              />
            )}
          </span>
        )
      })}
    </div>
  )
}
