import type { ComponentProps, ReactNode } from "react"
import styles from "./progress-ring.module.css"

const cx = (...names: (string | false | null | undefined)[]) =>
  names.filter(Boolean).join(" ")

import { SlidingNumber } from "../sliding-number/sliding-number"

export type ProgressRingThreshold = {
  /** Percentage from which this color applies, above 100 for values over `max` */
  from: number
  /** Any CSS color, e.g. "var(--destructive)" */
  color: string
}

export type ProgressRingProps = Omit<ComponentProps<"div">, "children"> & {
  /** Current value. Outside 0…`max` the arc stops, the texts show the real number */
  value?: number
  /** Maximum value */
  max?: number
  /** Diameter in px */
  size?: number
  /** Stroke width in px */
  thickness?: number
  /** Spinning arc without a known value */
  indeterminate?: boolean
  /** Colors by percentage, the highest matching "from" wins */
  thresholds?: ProgressRingThreshold[]
  /** Indicator color when no threshold matches */
  color?: string
  /** Show the percentage in the center */
  showValue?: boolean
  /** Roll the digits of the default percentage, the % sign stays still */
  animateValue?: boolean
  /** Custom formatter for the center value */
  formatValue?: (value: number, max: number) => ReactNode
  /** Custom center content, replaces the value */
  children?: ReactNode
  /** Accessible name */
  label?: string
  /** Round stroke ends */
  rounded?: boolean
  trackClassName?: string
  indicatorClassName?: string
}

function pickColor(
  percent: number,
  thresholds: ProgressRingThreshold[] | undefined,
  fallback: string,
) {
  if (!thresholds?.length) return fallback
  let color = fallback
  let best = Number.NEGATIVE_INFINITY
  for (const t of thresholds) {
    if (percent >= t.from && t.from >= best) {
      best = t.from
      color = t.color
    }
  }
  return color
}

// 15 digits drop the tail of 0.1 + 0.2
const tidy = (n: number) => Number(Number(n).toPrecision(15))

export function ProgressRing({
  value = 0,
  max = 100,
  size = 64,
  thickness = 6,
  indeterminate = false,
  thresholds,
  color = "var(--primary)",
  showValue = true,
  animateValue = true,
  formatValue,
  children,
  label = "Progress",
  rounded = true,
  trackClassName,
  indicatorClassName,
  className,
  style,
  "aria-valuetext": valueText,
  ...props
}: ProgressRingProps) {
  const safeMax = max > 0 ? max : 100
  const finite = Number.isFinite(value) ? value : 0
  const clamped = Math.min(Math.max(finite, 0), safeMax)
  const percent = (clamped / safeMax) * 100
  // A float tail is not a step over the limit: 0.8 is not over 0.1 + 0.7
  const slack = safeMax * 1e-13
  const outside = finite - safeMax > slack || finite < -slack
  const real = outside ? tidy(finite) : clamped
  const realPercent = (real / safeMax) * 100

  // A stroke wider than half the ring would push the radius below zero
  const strokeWidth = Math.min(Math.max(thickness, 0), size / 2)
  const radius = (size - strokeWidth) / 2
  const circumference = 2 * Math.PI * radius
  const offset = indeterminate
    ? circumference * 0.75
    : circumference * (1 - percent / 100)
  const stroke = pickColor(realPercent, thresholds, color)

  const shownPercent = Math.round(realPercent)
  const defaultValue = animateValue ? (
    <span className={styles.percent}>
      <SlidingNumber value={shownPercent} className={styles.number} />%
    </span>
  ) : (
    `${shownPercent}%`
  )

  const center =
    children ??
    (showValue && !indeterminate
      ? (formatValue?.(real, safeMax) ?? defaultValue)
      : null)

  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuemin={indeterminate ? undefined : 0}
      aria-valuemax={indeterminate ? undefined : safeMax}
      aria-valuenow={indeterminate ? undefined : clamped}
      aria-valuetext={
        valueText ??
        (outside && !indeterminate ? `${real} / ${tidy(safeMax)}` : undefined)
      }
      aria-busy={indeterminate || undefined}
      data-slot="progress-ring"
      className={cx(styles.root, className)}
      style={{
        inlineSize: `${size / 16}rem`,
        blockSize: `${size / 16}rem`,
        ...style,
      }}
      {...props}
    >
      <svg
        width={size}
        height={size}
        viewBox={`0 0 ${size} ${size}`}
        data-indeterminate={indeterminate || undefined}
        className={styles.svg}
        aria-hidden
      >
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          strokeWidth={strokeWidth}
          className={cx(styles.track, trackClassName)}
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          strokeWidth={strokeWidth}
          strokeLinecap={rounded ? "round" : "butt"}
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          style={{
            stroke,
            // A round cap still draws a dot at 0%
            opacity: !indeterminate && percent === 0 ? 0 : 1,
          }}
          className={cx(styles.indicator, indicatorClassName)}
        />
      </svg>
      {center !== null && (
        <span
          aria-hidden={children ? undefined : true}
          className={styles.center}
          style={{ fontSize: `${Math.max(10, size * 0.22) / 16}rem` }}
        >
          {center}
        </span>
      )}
    </div>
  )
}
