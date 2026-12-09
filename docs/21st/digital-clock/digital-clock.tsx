"use client"

import * as React from "react"
import { cn } from "@/lib/utils"

export interface DigitalClockProps
  extends Omit<React.ComponentProps<"div">, "children"> {
  /** Show the seconds digits. Default: true */
  showSeconds?: boolean
  /** 24-hour format when true, 12-hour when false. Default: true */
  use24Hour?: boolean
  /** Show the AM / PM indicator in 12-hour mode. Default: true */
  showMeridiem?: boolean
  /** Blink the colons once per second. Default: true */
  blink?: boolean
  /** IANA time zone, e.g. "Europe/Berlin". Defaults to the visitor's zone. */
  timeZone?: string
  /** Prefix of the accessible name, e.g. "Time in Tokyo". Default: "Current time" */
  label?: string
}

// Segments: [top, middle, bottom, topLeft, topRight, bottomLeft, bottomRight]
const PATTERNS: boolean[][] = [
  [true, false, true, true, true, true, true],
  [false, false, false, false, true, false, true],
  [true, true, true, false, true, true, false],
  [true, true, true, false, true, false, true],
  [false, true, false, true, true, false, true],
  [true, true, true, true, false, false, true],
  [true, true, true, true, false, true, true],
  [true, false, false, false, true, false, true],
  [true, true, true, true, true, true, true],
  [true, true, true, true, true, false, true],
]

// Bevelled segments in a 60 × 110 viewBox, 10 units thick, 1 unit apart.
const horizontal = (cy: number) =>
  `6,${cy} 11,${cy - 5} 49,${cy - 5} 54,${cy} 49,${cy + 5} 11,${cy + 5}`
const vertical = (cx: number, top: number) =>
  `${cx},${top + 1} ${cx + 5},${top + 6} ${cx + 5},${top + 44} ${cx},${top + 49} ${cx - 5},${top + 44} ${cx - 5},${top + 6}`

const SEGMENTS = [
  horizontal(5),
  horizontal(55),
  horizontal(105),
  vertical(5, 5),
  vertical(55, 5),
  vertical(5, 55),
  vertical(55, 55),
]

const BLINK_CSS = `
@keyframes gooseui-clock-blink {
  0%, 49.99% { opacity: 1; }
  50%, 100% { opacity: 0.15; }
}
.gooseui-clock-colon[data-blink="true"] { animation: gooseui-clock-blink 1s linear infinite; }
@media (prefers-reduced-motion: reduce) {
  .gooseui-clock-colon[data-blink="true"] { animation: none; }
}
`

type Parts = { hours: string; minutes: string; seconds: string; period: "AM" | "PM" }

function getParts(date: Date, use24Hour: boolean, timeZone?: string): Parts {
  let formatter: Intl.DateTimeFormat
  const options: Intl.DateTimeFormatOptions = {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hourCycle: use24Hour ? "h23" : "h12",
  }
  try {
    formatter = new Intl.DateTimeFormat("en-US", { ...options, timeZone })
  } catch {
    // Unknown time zone: fall back to the local one instead of crashing
    formatter = new Intl.DateTimeFormat("en-US", options)
  }
  const parts = formatter.formatToParts(date)
  const get = (type: Intl.DateTimeFormatPartTypes) =>
    parts.find((p) => p.type === type)?.value ?? "00"
  const h24 = Number(
    new Intl.DateTimeFormat("en-US", {
      hour: "numeric",
      hourCycle: "h23",
      timeZone: formatter.resolvedOptions().timeZone,
    }).format(date),
  )
  return {
    hours: get("hour").padStart(2, "0"),
    minutes: get("minute"),
    seconds: get("second"),
    period: h24 < 12 ? "AM" : "PM",
  }
}

/**
 * Live seven-segment clock. Digits are SVG and scale with font-size,
 * colour follows `currentColor` (text-primary by default).
 */
export function DigitalClock({
  className,
  showSeconds = true,
  use24Hour = true,
  showMeridiem = true,
  blink = true,
  timeZone,
  label = "Current time",
  ...props
}: DigitalClockProps) {
  const [time, setTime] = React.useState<Date | null>(null)

  React.useEffect(() => {
    setTime(new Date())
    const id = setInterval(() => setTime(new Date()), 1000)
    return () => clearInterval(id)
  }, [])

  // Before mount render zeros so server and client markup match.
  const { hours, minutes, seconds, period } = time
    ? getParts(time, use24Hour, timeZone)
    : { hours: "00", minutes: "00", seconds: "00", period: "AM" as const }

  const groups = [hours, minutes, ...(showSeconds ? [seconds] : [])]
  const meridiem = !use24Hour && showMeridiem
  const spoken = `${groups.join(":")}${meridiem ? ` ${period}` : ""}`

  return (
    <div
      role="timer"
      aria-label={time ? `${label} ${spoken}` : label}
      className={cn(
        "inline-flex items-center justify-center gap-[0.08em] text-5xl text-primary",
        className,
      )}
      {...props}
    >
      <style href="gooseui-digital-clock" precedence="default">
        {BLINK_CSS}
      </style>
      {groups.map((pair, i) => (
        <React.Fragment key={i}>
          {i > 0 && <Colon blink={blink} />}
          <Digit digit={Number(pair[0])} />
          <Digit digit={Number(pair[1])} />
        </React.Fragment>
      ))}
      {meridiem && (
        <span
          aria-hidden="true"
          className="ml-[0.15em] flex h-[1.1em] flex-col justify-between py-[0.05em] font-mono text-[0.22em] leading-none font-semibold tracking-wider"
        >
          {(["AM", "PM"] as const).map((p) => (
            <span
              key={p}
              className={cn(
                "motion-safe:transition-opacity motion-safe:duration-300",
                p === period ? "opacity-100" : "opacity-15",
              )}
            >
              {p}
            </span>
          ))}
        </span>
      )}
    </div>
  )
}

function Colon({ blink }: { blink: boolean }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 10 110"
      fill="currentColor"
      data-blink={blink}
      className="gooseui-clock-colon mx-[0.06em] block h-[1.1em] w-[0.1em] shrink-0"
    >
      <rect x="0" y="32" width="10" height="10" rx="2" />
      <rect x="0" y="68" width="10" height="10" rx="2" />
    </svg>
  )
}

function Digit({ digit }: { digit: number }) {
  const pattern = PATTERNS[digit] ?? PATTERNS[0]
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 60 110"
      fill="currentColor"
      className="block h-[1.1em] w-[0.6em] shrink-0"
    >
      {SEGMENTS.map((points, i) => (
        <polygon
          key={i}
          points={points}
          className={cn(
            "motion-safe:transition-opacity motion-safe:duration-200",
            pattern[i] ? "opacity-100" : "opacity-[0.12]",
          )}
        />
      ))}
    </svg>
  )
}
