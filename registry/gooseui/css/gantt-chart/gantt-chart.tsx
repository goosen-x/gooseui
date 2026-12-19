import type * as React from "react"

import { GanttNow, GanttNowMarker } from "./gantt-chart.client"
import styles from "./gantt-chart.module.css"

const cx = (...names: (string | false | null | undefined)[]) =>
  names.filter(Boolean).join(" ")

/** Minutes from the range start, or an absolute Date */
export type GanttTime = number | Date

export type GanttStatus = "planned" | "running" | "done" | "delayed" | "failed"

export type GanttItem = {
  id: string
  label: string
  group?: string
  planned?: [GanttTime, GanttTime]
  actual?: [GanttTime, GanttTime]
  status?: GanttStatus
}

export type GanttGroup = { id: string; label: string }

export type GanttLabels = {
  name?: string
  planned?: string
  actual?: string
  now?: string
  shaded?: string
  status?: Partial<Record<GanttStatus, string>>
}

export type GanttChartProps = Omit<React.ComponentProps<"div">, "children"> & {
  items: GanttItem[]
  /** Range start: minutes (default 0) or a Date. Date values in items are measured from it */
  start?: GanttTime
  /** Range end: minutes (default 1440, one day) or a Date */
  end?: GanttTime
  /** Optional titles and order for groups; otherwise the `group` string is the title */
  groups?: GanttGroup[]
  /** Group ids collapsed on first render */
  defaultCollapsed?: string[]
  /** Tick step in minutes */
  tickStep?: number
  /** "auto" follows the clock in a small client part; a time pins the line; null hides it */
  now?: GanttTime | "auto" | null
  /** Hatched intervals, e.g. off hours */
  shaded?: [GanttTime, GanttTime][]
  /** BCP 47 locale for time labels */
  locale?: string
  /** IANA time zone for reading Dates and labels. Set it with SSR: without it the server and browser zones may differ */
  timeZone?: string
  rowHeight?: number
  /** Width of the sticky name column, px */
  labelWidth?: number
  /** Minimum width of the time scale before it scrolls, px. Tick labels are thinned for this width */
  minTimelineWidth?: number
  showLegend?: boolean
  labels?: GanttLabels
}

const STATUS_LABEL: Record<GanttStatus, string> = {
  planned: "Planned",
  running: "Running",
  done: "Done",
  delayed: "Delayed",
  failed: "Failed",
}

type Interval = [number, number]

const pad = (n: number) => String(n).padStart(2, "0")

function ChevronIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
    >
      <path d="m6 9 6 6 6-6" />
    </svg>
  )
}

export function GanttChart({
  items,
  start = 0,
  end = 1440,
  groups,
  defaultCollapsed,
  tickStep = 60,
  now = "auto",
  shaded,
  locale = "en-US",
  timeZone,
  rowHeight = 36,
  labelWidth = 200,
  minTimelineWidth = 640,
  showLegend = true,
  labels,
  className,
  style,
  ...props
}: GanttChartProps) {
  const startMs = start instanceof Date ? start.getTime() : null
  // Time of day in a fixed zone, so the result does not depend on the server zone
  const zoneFmt = timeZone
    ? new Intl.DateTimeFormat("en-US", {
        hour: "numeric",
        minute: "numeric",
        second: "numeric",
        hourCycle: "h23",
        timeZone,
      })
    : null
  const toMin = (t: GanttTime) => {
    if (typeof t === "number") return t
    if (startMs !== null) return (t.getTime() - startMs) / 60_000
    // Numeric range with a Date value: time of day in timeZone or local time
    if (zoneFmt) {
      const parts = zoneFmt.formatToParts(t)
      const get = (type: Intl.DateTimeFormatPartTypes) =>
        Number(parts.find((p) => p.type === type)?.value ?? 0)
      return get("hour") * 60 + get("minute") + get("second") / 60
    }
    return t.getHours() * 60 + t.getMinutes() + t.getSeconds() / 60
  }
  const from = typeof start === "number" ? start : 0
  const to = toMin(end)
  const span = Math.max(1, to - from)
  const ratio = (m: number) => (Math.max(from, Math.min(to, m)) - from) / span
  const pct = (m: number) => `${ratio(m) * 100}%`
  // Bar minimums stay in rem: 16 px per rem
  const width = (a: number, b: number, minPx: number) =>
    `max(${minPx / 16}rem, calc(${pct(b)} - ${pct(a)}))`

  const timeFmt = new Intl.DateTimeFormat(locale, {
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
    timeZone,
  })
  const fmt = (m: number) => {
    if (startMs !== null) return timeFmt.format(new Date(startMs + m * 60_000))
    const total = Math.round(m)
    const h = Math.floor(total / 60)
    return `${pad(((h % 24) + 24) % 24)}:${pad(((total % 60) + 60) % 60)}`
  }

  const pinned = now === "auto" || now === null ? null : toMin(now)
  const showPinned = pinned !== null && pinned >= from && pinned <= to

  const iv = (r?: [GanttTime, GanttTime]): Interval | null => {
    if (!r) return null
    const a = toMin(r[0])
    const b = toMin(r[1])
    return a <= b ? [a, b] : [b, a]
  }
  const order: string[] = groups?.map((g) => g.id) ?? []
  const byGroup = new Map<string, GanttItem[]>()
  const loose: GanttItem[] = []
  for (const it of items) {
    if (!it.group) {
      loose.push(it)
      continue
    }
    if (!byGroup.has(it.group)) {
      byGroup.set(it.group, [])
      if (!order.includes(it.group)) order.push(it.group)
    }
    byGroup.get(it.group)?.push(it)
  }

  const ticks: number[] = []
  const stepSafe = Math.max(1, tickStep)
  for (let m = from; m <= to + 1e-6 && ticks.length < 500; m += stepSafe)
    ticks.push(m)
  const lastTick = ticks.length - 1
  // ~56px per "00:00" label at the narrowest scale, so labels never overlap
  const labelEvery = Math.max(
    1,
    Math.ceil((ticks.length * 56) / Math.max(1, minTimelineWidth)),
  )

  const statusText = (s: GanttStatus) => labels?.status?.[s] ?? STATUS_LABEL[s]
  const L = {
    name: labels?.name ?? "Name",
    planned: labels?.planned ?? "Planned",
    actual: labels?.actual ?? "Actual",
    now: labels?.now ?? "Now",
    shaded: labels?.shaded ?? "Off hours",
  }
  const range = (r: Interval) => `${fmt(r[0])}–${fmt(r[1])}`

  const itemRow = (item: GanttItem, nested: boolean) => {
    const planned = iv(item.planned)
    const actual = iv(item.actual)
    return (
      <div key={item.id} className={styles.row}>
        <div className={styles.name} data-nested={nested ? "" : undefined}>
          <span className={styles.label} title={item.label}>
            {item.label}
          </span>
          {item.status && (
            <span className={styles.badge} data-status={item.status}>
              {statusText(item.status)}
            </span>
          )}
          <span className={styles.srOnly}>
            {[
              planned && `${L.planned} ${range(planned)}`,
              actual && `${L.actual} ${range(actual)}`,
            ]
              .filter(Boolean)
              .join(", ")}
          </span>
        </div>
        <div className={styles.track} aria-hidden="true">
          {planned && (
            <span
              title={`${L.planned}: ${range(planned)}`}
              className={styles.planned}
              style={{
                insetInlineStart: pct(planned[0]),
                inlineSize: width(planned[0], planned[1], 6),
              }}
            />
          )}
          {actual && (
            <span
              title={`${L.actual}: ${range(actual)}`}
              className={styles.actual}
              data-status={item.status}
              style={{
                insetInlineStart: pct(actual[0]),
                inlineSize: width(actual[0], actual[1], 4),
              }}
            />
          )}
        </div>
      </div>
    )
  }

  const vars = {
    "--gantt-row": `${rowHeight / 16}rem`,
    "--gantt-label": `${labelWidth / 16}rem`,
    "--gantt-min": `${minTimelineWidth / 16}rem`,
    "--gantt-head": "2.75rem",
    ...style,
  } as React.CSSProperties

  return (
    <div
      data-slot="gantt-chart"
      className={cx(styles.gantt, className)}
      style={vars}
      {...props}
    >
      {showLegend && (
        <div className={styles.legend}>
          <span className={styles.legendItem}>
            <span className={styles.swatch} data-kind="planned" />
            {L.planned}
          </span>
          <span className={styles.legendItem}>
            <span className={styles.swatch} data-kind="actual" />
            {L.actual}
          </span>
          {shaded?.length ? (
            <span className={styles.legendItem}>
              <span className={styles.swatch} data-kind="shaded" />
              {L.shaded}
            </span>
          ) : null}
          {(now === "auto" || showPinned) && (
            <span className={styles.legendItem}>
              <span className={styles.swatch} data-kind="now" />
              {L.now}
            </span>
          )}
        </div>
      )}

      <div className={styles.scroller}>
        <div className={styles.canvas}>
          {/* Grid lines and hatching sit under the rows */}
          <div aria-hidden="true" className={styles.underlay}>
            {shaded?.map(([a, b]) => {
              const x = toMin(a)
              const y = toMin(b)
              return (
                <span
                  key={`${x}-${y}`}
                  className={styles.hatch}
                  style={{
                    insetInlineStart: pct(Math.min(x, y)),
                    inlineSize: width(Math.min(x, y), Math.max(x, y), 0),
                  }}
                />
              )
            })}
            {ticks.slice(1, -1).map((m) => (
              <span
                key={m}
                className={styles.gridLine}
                style={{ insetInlineStart: pct(m) }}
              />
            ))}
          </div>

          <div className={styles.row} data-head="">
            <div className={styles.name}>{L.name}</div>
            <div aria-hidden="true" className={styles.scale}>
              {ticks.map((m, i) =>
                i !== lastTick &&
                (i % labelEvery !== 0 || lastTick - i < labelEvery) ? null : (
                  <span
                    key={m}
                    className={styles.tick}
                    data-edge={i === 0 ? "start" : m >= to ? "end" : undefined}
                    style={{ insetInlineStart: pct(m) }}
                  >
                    {fmt(m)}
                  </span>
                ),
              )}
            </div>
          </div>

          {loose.map((item) => itemRow(item, false))}

          {order.map((gid) => {
            const list = byGroup.get(gid)
            if (!list?.length) return null
            const bounds = list
              .flatMap((it) => [iv(it.planned), iv(it.actual)])
              .filter((x): x is Interval => !!x)
            const groupSpan: Interval | null = bounds.length
              ? [
                  Math.min(...bounds.map((b) => b[0])),
                  Math.max(...bounds.map((b) => b[1])),
                ]
              : null
            return (
              <details
                key={gid}
                open={!defaultCollapsed?.includes(gid)}
                className={styles.group}
              >
                <summary className={cx(styles.row, styles.summary)}>
                  <span className={styles.name}>
                    <ChevronIcon className={styles.chevron} />
                    <span className={styles.label}>
                      {groups?.find((g) => g.id === gid)?.label ?? gid}
                    </span>
                    <span className={styles.count}>{list.length}</span>
                  </span>
                  <span className={styles.track} aria-hidden="true">
                    {groupSpan && (
                      <span
                        className={styles.span}
                        style={{
                          insetInlineStart: pct(groupSpan[0]),
                          inlineSize: width(groupSpan[0], groupSpan[1], 4),
                        }}
                      />
                    )}
                  </span>
                </summary>
                {list.map((item) => itemRow(item, true))}
              </details>
            )
          })}

          {now !== null && (
            <div aria-hidden="true" className={styles.nowLayer}>
              {now === "auto" ? (
                <GanttNow
                  from={from}
                  to={to}
                  startMs={startMs}
                  timeZone={timeZone}
                  locale={locale}
                />
              ) : (
                showPinned && (
                  <GanttNowMarker ratio={ratio(pinned)} label={fmt(pinned)} />
                )
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
