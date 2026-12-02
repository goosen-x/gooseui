import type * as React from "react"
import { cn } from "@/lib/utils"

/**
 * Linear progress bar. Server component, no JavaScript.
 *
 * A div with role="progressbar" and aria-valuenow / aria-valuemin /
 * aria-valuemax, like Radix Progress, so the bar and the indicator stay fully
 * styleable with tokens in every browser. Without a value it is indeterminate:
 * aria-valuenow is left out and a stripe slides across the track.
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
  /** Current value from 0 to `max`. `null` or omitted makes the bar indeterminate */
  value?: number | null
  /** Value that means complete */
  max?: number
  /** Classes for the filled part, e.g. a different color */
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
