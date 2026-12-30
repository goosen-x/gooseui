import type * as React from "react"
import styles from "./progress.module.css"

/**
 * Linear progress bar. Server component, no JavaScript.
 *
 * A div with role="progressbar" and aria-valuenow / aria-valuemin /
 * aria-valuemax, so the bar and the indicator stay fully styleable with tokens
 * in every browser. Without a value it is indeterminate: aria-valuenow is left
 * out and a stripe slides across the track.
 *
 * A value above max is not hidden: the bar is full and red, data-state is
 * "over" and aria-valuetext says the real numbers, e.g. "11 / 10".
 */

export type ProgressProps = Omit<React.ComponentProps<"div">, "children"> & {
  /** Current value. Above `max` the bar turns red, `null` or omitted makes it indeterminate */
  value?: number | null
  /** Value that means complete */
  max?: number
  /** Class for the filled part, e.g. a different color */
  indicatorClassName?: string
}

// 15 digits drop the tail of 0.1 + 0.2
const tidy = (n: number) => Number(Number(n).toPrecision(15))

function Progress({
  value,
  max = 100,
  className,
  indicatorClassName,
  "aria-valuetext": valueText,
  ...props
}: ProgressProps) {
  const total = max > 0 ? max : 100
  const indeterminate = value == null || Number.isNaN(value)
  const current = indeterminate ? 0 : Math.min(Math.max(value, 0), total)
  const percent = (current / total) * 100
  // A float tail is not a step over the limit: 0.8 is not over 0.1 + 0.7
  const slack = total * 1e-13
  const over = !indeterminate && value - total > slack
  const below = !indeterminate && value < -slack
  const real = over || below ? tidy(value) : current
  return (
    <div
      role="progressbar"
      aria-valuemin={0}
      aria-valuemax={total}
      aria-valuenow={indeterminate ? undefined : current}
      aria-valuetext={
        valueText ?? (over || below ? `${real} / ${tidy(total)}` : undefined)
      }
      {...props}
      data-slot="progress"
      data-state={
        indeterminate
          ? "indeterminate"
          : over
            ? "over"
            : current >= total
              ? "complete"
              : "loading"
      }
      data-value={indeterminate ? undefined : real}
      data-max={total}
      className={[styles.track, className].filter(Boolean).join(" ")}
    >
      <div
        data-slot="progress-indicator"
        className={[styles.indicator, over && styles.over, indicatorClassName]
          .filter(Boolean)
          .join(" ")}
        style={
          indeterminate
            ? undefined
            : { transform: `translateX(-${100 - percent}%)` }
        }
      />
    </div>
  )
}

export { Progress }
