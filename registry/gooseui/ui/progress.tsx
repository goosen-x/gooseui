import type * as React from "react"
import { cn } from "@/lib/utils"

/**
 * Linear progress bar. Server component, no JavaScript.
 *
 * A div with role="progressbar" and aria-valuenow / aria-valuemin /
 * aria-valuemax, like Radix Progress, so the bar and the indicator stay fully
 * styleable with tokens in every browser. Without a value it is indeterminate:
 * aria-valuenow is left out and a stripe slides across the track.
 *
 * A value above max is not hidden: the bar is full and red, data-state is
 * "over" and aria-valuetext says the real numbers, e.g. "11 / 10".
 */

// Not in a layer: it has to beat the w-full / transition utilities of the indicator
const STYLES = `
[data-slot=progress][data-state=indeterminate] [data-slot=progress-indicator] {
  width: 40%;
  animation: gooseui-progress-slide 1.4s ease-in-out infinite;
}
@keyframes gooseui-progress-slide {
  from { transform: translateX(-100%); }
  to { transform: translateX(250%); }
}
@keyframes gooseui-progress-pulse {
  50% { opacity: .4; }
}
@media (prefers-reduced-motion: reduce) {
  [data-slot=progress-indicator] { transition: none; }
  [data-slot=progress][data-state=indeterminate] [data-slot=progress-indicator] {
    width: 100%;
    transform: none;
    animation: gooseui-progress-pulse 2s ease-in-out infinite;
  }
}
`

export type ProgressProps = Omit<React.ComponentProps<"div">, "children"> & {
  /** Current value. Above `max` the bar turns red, `null` or omitted makes it indeterminate */
  value?: number | null
  /** Value that means complete */
  max?: number
  /** Classes for the filled part, e.g. a different color */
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
      className={cn(
        "relative h-2 w-full overflow-hidden rounded-full bg-primary/20",
        className,
      )}
    >
      <style href="gooseui-progress" precedence="default">
        {STYLES}
      </style>
      <div
        data-slot="progress-indicator"
        className={cn(
          "h-full w-full flex-1 rounded-full bg-primary transition-transform duration-300",
          over && "bg-destructive",
          indicatorClassName,
        )}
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
