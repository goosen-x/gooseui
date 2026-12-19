"use client"

import * as React from "react"

import styles from "./gantt-chart.module.css"

const pad = (n: number) => String(n).padStart(2, "0")

export type GanttNowProps = {
  from: number
  to: number
  /** Range start in ms when the range is given in Dates */
  startMs: number | null
  timeZone?: string
  locale: string
}

/** The live "now" line: the only part of GanttChart that needs the clock */
export function GanttNow({
  from,
  to,
  startMs,
  timeZone,
  locale,
}: GanttNowProps) {
  const [now, setNow] = React.useState<number | null>(null)

  React.useEffect(() => {
    const zone = timeZone
      ? new Intl.DateTimeFormat("en-US", {
          hour: "numeric",
          minute: "numeric",
          second: "numeric",
          hourCycle: "h23",
          timeZone,
        })
      : null
    const tick = () => {
      const d = new Date()
      if (startMs !== null) return setNow((d.getTime() - startMs) / 60_000)
      if (zone) {
        const p = Object.fromEntries(
          zone.formatToParts(d).map((x) => [x.type, Number(x.value)]),
        )
        return setNow(p.hour * 60 + p.minute + p.second / 60)
      }
      setNow(d.getHours() * 60 + d.getMinutes() + d.getSeconds() / 60)
    }
    tick()
    const id = setInterval(tick, 30_000)
    return () => clearInterval(id)
  }, [startMs, timeZone])

  if (now === null || now < from || now > to) return null

  const ratio = (now - from) / Math.max(1, to - from)
  const label =
    startMs !== null
      ? new Intl.DateTimeFormat(locale, {
          hour: "2-digit",
          minute: "2-digit",
          hourCycle: "h23",
          timeZone,
        }).format(new Date(startMs + now * 60_000))
      : `${pad(Math.floor(now / 60) % 24)}:${pad(Math.floor(now % 60))}`

  return <GanttNowMarker ratio={ratio} label={label} />
}

export function GanttNowMarker({
  ratio,
  label,
}: {
  ratio: number
  label: string
}) {
  const left = `${ratio * 100}%`
  return (
    <>
      <span className={styles.nowLine} style={{ insetInlineStart: left }} />
      <span
        className={styles.nowLabel}
        data-edge={ratio < 0.04 ? "start" : ratio > 0.96 ? "end" : undefined}
        style={{ insetInlineStart: left }}
      >
        {label}
      </span>
    </>
  )
}
