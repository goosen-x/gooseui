import type * as React from "react"
import { cn } from "@/lib/utils"
import {
  SparklinePlot,
  type SparklineStop,
} from "@/registry/gooseui/ui/sparkline.client"

/**
 * A line without axes, as tall as two lines of text, for cards and tables. The
 * server draws it. The small client part shows the exact number of one point.
 */

export type SparklinePoint = {
  /** Name of the point: a day, an hour, a version */
  label: string
  /** null is a gap: the line breaks there. A share of zero, NaN or Infinity, is a gap too */
  value: number | null
}

export type SparklineLabels = {
  /** Words before the first and the last number in the phrase for screen readers */
  first: string
  last: string
  /** For a chart without numbers and for a gap */
  empty: string
}

const defaultLabels: SparklineLabels = {
  first: "first",
  last: "last",
  empty: "No data",
}

const tones = {
  default: "text-muted-foreground",
  success: "text-success",
  warning: "text-warning",
  danger: "text-destructive",
  info: "text-info",
}

export type SparklineProps = Omit<React.ComponentProps<"div">, "children"> & {
  /** What the line shows. Read aloud with the first and the last number */
  label: string
  points: SparklinePoint[]
  /** The smallest difference that fills the height. Without it a tremble of 0.01 looks like a jump */
  minSpan?: number
  /** How a number is written. By default Intl.NumberFormat of the locale */
  formatValue?: (value: number) => string
  tone?: keyof typeof tones
  /** Tints the area under the line */
  fill?: boolean
  /** BCP 47 locale for Intl.NumberFormat */
  locale?: string
  labels?: Partial<SparklineLabels>
}

export function Sparkline({
  label,
  points,
  minSpan = 0,
  locale = "en",
  formatValue,
  tone = "default",
  fill = false,
  labels: labelsProp,
  className,
  ...props
}: SparklineProps) {
  const labels = { ...defaultLabels, ...labelsProp }
  const values = points.map(({ value }) =>
    Number.isFinite(value) ? value : null,
  )
  const numbers = values.filter((value) => value !== null)
  if (!numbers.length) {
    return (
      <div
        data-slot="sparkline"
        className={cn(
          "flex h-10 w-full items-center text-sm text-muted-foreground",
          className,
        )}
        {...props}
      >
        <span className="sr-only">{label}: </span>
        {labels.empty}
      </div>
    )
  }

  const plain = new Intl.NumberFormat(locale)
  // Screen readers often skip a hyphen and always read a minus
  const write =
    formatValue ?? ((value: number) => plain.format(value).replace("-", "−"))
  const low = Math.min(...numbers)
  const high = Math.max(...numbers)
  const span = Math.max(high - low, minSpan) || 1
  const top = (low + high + span) / 2
  const round = (n: number) => Math.round(n * 100) / 100
  const stops: SparklineStop[] = values.map((value, i) => ({
    label: points[i].label,
    text: value === null ? labels.empty : write(value),
    // A single point stands at the end, where the newest one always is
    x: points.length > 1 ? round((i / (points.length - 1)) * 100) : 100,
    // 15% above and below leave room for the line and the dots
    y: value === null ? null : round(15 + ((top - value) / span) * 70),
  }))

  const known = stops.filter((stop) => stop.y !== null)
  const [first, last] = [known[0], known[known.length - 1]]
  let line = ""
  let area = ""
  const dots = [last]
  stops.forEach((stop, i) => {
    if (stop.y === null) return
    const starts = (stops[i - 1]?.y ?? null) === null
    const ends = (stops[i + 1]?.y ?? null) === null
    line += `${starts ? "M" : "L"}${stop.x} ${stop.y}`
    area += `${starts ? `M${stop.x} 100` : ""}L${stop.x} ${stop.y}${ends ? "V100Z" : ""}`
    // A point between two gaps has no line, so it gets a dot
    if (starts && ends && stop !== last) dots.push(stop)
  })

  // The newest number matters most: a grey line ends with a dark dot. It is all border,
  // because print and high contrast themes leave out backgrounds
  const dot = cn(
    "pointer-events-none absolute size-2 -translate-1/2 rounded-full border-4",
    tone === "default" ? "border-foreground" : "border-current",
  )
  return (
    <SparklinePlot
      data-slot="sparkline"
      // Time runs from left to right in every language
      dir="ltr"
      aria-label={
        known.length > 1
          ? `${label}: ${labels.first} ${first.text} (${first.label}), ${labels.last} ${last.text} (${last.label})`
          : `${label}: ${last.text} (${last.label})`
      }
      stops={stops}
      classNames={{
        plot: "relative h-full",
        dot: cn(dot, "ring-2 ring-card"),
        rail: "pointer-events-none absolute inset-x-0 bottom-full z-10 block",
        tip: "block w-max max-w-full rounded-md bg-foreground px-2 py-1 text-center text-xs font-medium text-background wrap-anywhere",
        name: "font-normal opacity-70",
      }}
      className={cn(
        "h-10 w-full touch-pan-y rounded-md px-1.5 focus-visible:outline-hidden focus-visible:ring-[3px] focus-visible:ring-ring/50",
        tones[tone],
        className,
      )}
      {...props}
    >
      <svg
        viewBox="0 0 100 100"
        preserveAspectRatio="none"
        className="size-full overflow-visible"
      >
        {fill && <path d={area} fill="currentColor" fillOpacity={0.12} />}
        <path
          d={line}
          fill="none"
          stroke="currentColor"
          strokeWidth={2}
          strokeLinecap="round"
          strokeLinejoin="round"
          vectorEffect="non-scaling-stroke"
        />
      </svg>
      {dots.map((stop) => (
        <span
          key={stop.x}
          className={dot}
          style={{
            insetInlineStart: `${stop.x}%`,
            insetBlockStart: `${stop.y}%`,
          }}
        />
      ))}
    </SparklinePlot>
  )
}
