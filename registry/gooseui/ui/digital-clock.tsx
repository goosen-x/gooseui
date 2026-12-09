"use client"

import * as React from "react"
import { cn } from "@/lib/utils"

interface DigitalClockProps {
  className?: string
  /** Show the seconds digits (default: true) */
  showSeconds?: boolean
  /** 24-hour format when true, 12-hour when false (default: true) */
  use24Hour?: boolean
  /** IANA time zone, e.g. "Europe/Berlin". Defaults to the local zone. */
  timeZone?: string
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

// [x, y, width, height] in a 60 x 110 viewBox
const RECTS: [number, number, number, number][] = [
  [10, 0, 40, 10],
  [10, 50, 40, 10],
  [10, 100, 40, 10],
  [0, 10, 10, 40],
  [50, 10, 10, 40],
  [0, 60, 10, 40],
  [50, 60, 10, 40],
]

const BLINK_CSS = `
@keyframes gooseui-clock-blink {
  0%, 49.99% { opacity: 1; }
  50%, 100% { opacity: 0.14; }
}
.gooseui-clock-colon { animation: gooseui-clock-blink 1s linear infinite; }
@media (prefers-reduced-motion: reduce) {
  .gooseui-clock-colon { animation: none; }
}
`

function getParts(date: Date, use24Hour: boolean, timeZone?: string) {
  const formatter = new Intl.DateTimeFormat("en-GB", {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hourCycle: use24Hour ? "h23" : "h12",
    timeZone,
  })
  const get = (type: string) =>
    formatter.formatToParts(date).find((p) => p.type === type)?.value ?? "00"
  return { hours: get("hour"), minutes: get("minute"), seconds: get("second") }
}

export function DigitalClock({
  className,
  showSeconds = true,
  use24Hour = true,
  timeZone,
}: DigitalClockProps) {
  const [time, setTime] = React.useState<Date | null>(null)

  React.useEffect(() => {
    setTime(new Date())
    const id = setInterval(() => setTime(new Date()), 1000)
    return () => clearInterval(id)
  }, [])

  // Before mount render zeros so server and client markup match.
  const { hours, minutes, seconds } = time
    ? getParts(time, use24Hour, timeZone)
    : { hours: "00", minutes: "00", seconds: "00" }

  const label = time
    ? [hours, minutes, ...(showSeconds ? [seconds] : [])].join(":")
    : undefined

  const groups = [hours, minutes, ...(showSeconds ? [seconds] : [])]

  return (
    <div
      role="timer"
      aria-label={label ? `Current time ${label}` : "Clock"}
      className={cn(
        "inline-flex items-center justify-center gap-[0.1em] text-5xl text-primary",
        className,
      )}
    >
      <style>{BLINK_CSS}</style>
      {groups.map((pair, i) => (
        <React.Fragment key={i}>
          {i > 0 && <Colon />}
          <Digit digit={Number(pair[0])} />
          <Digit digit={Number(pair[1])} />
        </React.Fragment>
      ))}
    </div>
  )
}

function Colon() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 10 110"
      fill="currentColor"
      className="gooseui-clock-colon mx-[0.1em] block h-[1.1em] w-[0.1em] shrink-0"
    >
      <rect x="0" y="40" width="10" height="10" />
      <rect x="0" y="70" width="10" height="10" />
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
      {RECTS.map(([x, y, w, h], i) => (
        <rect
          key={i}
          x={x}
          y={y}
          width={w}
          height={h}
          className={pattern[i] ? "opacity-100" : "opacity-[0.14]"}
        />
      ))}
    </svg>
  )
}
