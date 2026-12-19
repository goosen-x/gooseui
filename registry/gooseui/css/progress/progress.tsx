import type * as React from "react"
import styles from "./progress.module.css"

/**
 * Linear progress bar. Server component, no JavaScript.
 *
 * A div with role="progressbar" and aria-valuenow / aria-valuemin /
 * aria-valuemax, so the bar and the indicator stay fully styleable with tokens
 * in every browser. Without a value it is indeterminate: aria-valuenow is left
 * out and a stripe slides across the track.
 */

export type ProgressProps = Omit<React.ComponentProps<"div">, "children"> & {
  /** Current value from 0 to `max`. `null` or omitted makes the bar indeterminate */
  value?: number | null
  /** Value that means complete */
  max?: number
  /** Class for the filled part, e.g. a different color */
  indicatorClassName?: string
}

function Progress({
  value,
  max = 100,
  className,
  indicatorClassName,
  ...props
}: ProgressProps) {
  const total = max > 0 ? max : 100
  const indeterminate = value == null || Number.isNaN(value)
  const current = indeterminate ? 0 : Math.min(Math.max(value, 0), total)
  const percent = (current / total) * 100
  return (
    <div
      role="progressbar"
      aria-valuemin={0}
      aria-valuemax={total}
      aria-valuenow={indeterminate ? undefined : current}
      {...props}
      data-slot="progress"
      data-state={
        indeterminate
          ? "indeterminate"
          : current >= total
            ? "complete"
            : "loading"
      }
      data-value={indeterminate ? undefined : current}
      data-max={total}
      className={[styles.track, className].filter(Boolean).join(" ")}
    >
      <div
        data-slot="progress-indicator"
        className={[styles.indicator, indicatorClassName]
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
