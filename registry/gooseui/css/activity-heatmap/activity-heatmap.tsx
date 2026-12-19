import type * as React from "react"
import { ActivityHeatmapGrid } from "./activity-heatmap.client"
import styles from "./activity-heatmap.module.css"

const cx = (...names: (string | false | null | undefined)[]) =>
  names.filter(Boolean).join(" ")

export type ActivityDay = { date: string; count: number }

export type ActivityHeatmapLabels = {
  less?: string
  more?: string
  /** Text for the tooltip and the cell's accessible name */
  cell?: (count: number, date: string) => string
  /** Accessible name of the grid */
  grid?: string
}

export type ActivityHeatmapProps = Omit<
  React.ComponentProps<"div">,
  "children"
> & {
  data: ActivityDay[]
  /** First day, "YYYY-MM-DD". Defaults to 52 weeks before `to` */
  from?: string
  /** Last day, "YYYY-MM-DD". Defaults to the latest date in data, or today */
  to?: string
  /** 0 = Sunday, 1 = Monday, … */
  weekStartsOn?: 0 | 1 | 2 | 3 | 4 | 5 | 6
  /** BCP 47 locale for month, weekday and date labels */
  locale?: string
  /** Maps a count to a level 0–4. Defaults to quarters of the max */
  getLevel?: (count: number, max: number) => 0 | 1 | 2 | 3 | 4
  cellSize?: number
  gap?: number
  showWeekdays?: boolean
  showMonths?: boolean
  showLegend?: boolean
  labels?: ActivityHeatmapLabels
  /** Works when the heatmap is rendered from a client component */
  onCellClick?: (day: ActivityDay) => void
}

const DAY = 86_400_000
const LEVELS = [0, 1, 2, 3, 4] as const
const rem = (n: number) => `${n / 16}rem`

function parseDay(s: string): number | null {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s)
  if (!m) return null
  return Math.floor(Date.UTC(+m[1], +m[2] - 1, +m[3]) / DAY)
}

function toKey(day: number) {
  return new Date(day * DAY).toISOString().slice(0, 10)
}

// 1970-01-01 was a Thursday
const weekday = (day: number) => (((day + 4) % 7) + 7) % 7

function defaultLevel(count: number, max: number): 0 | 1 | 2 | 3 | 4 {
  if (count <= 0 || max <= 0) return 0
  return Math.min(4, Math.max(1, Math.ceil((count / max) * 4))) as 1 | 2 | 3 | 4
}

export function ActivityHeatmap({
  data,
  from,
  to,
  weekStartsOn = 0,
  locale = "en-US",
  getLevel = defaultLevel,
  cellSize = 12,
  gap = 3,
  showWeekdays = true,
  showMonths = true,
  showLegend = true,
  labels,
  onCellClick,
  className,
  ...props
}: ActivityHeatmapProps) {
  const counts = new Map<number, number>()
  for (const d of data) {
    const day = parseDay(d.date)
    if (day !== null) counts.set(day, (counts.get(day) ?? 0) + d.count)
  }

  let end = to ? parseDay(to) : null
  if (end === null && counts.size) end = Math.max(...counts.keys())
  if (end === null) {
    // Rendered on the server, so "today" is the render date
    const d = new Date()
    end = Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / DAY)
  }
  let start = from ? parseDay(from) : null
  if (start === null || start > end) start = end - 364
  const gridStart = start - ((weekday(start) - weekStartsOn + 7) % 7)
  const weeks = Math.ceil((end - gridStart + 1) / 7)

  let max = 0
  for (const [day, c] of counts)
    if (day >= start && day <= end) max = Math.max(max, c)

  const fmtMonth = new Intl.DateTimeFormat(locale, {
    month: "short",
    timeZone: "UTC",
  })
  const fmtWeekday = new Intl.DateTimeFormat(locale, {
    weekday: "short",
    timeZone: "UTC",
  })
  const fmtDate = new Intl.DateTimeFormat(locale, {
    dateStyle: "medium",
    timeZone: "UTC",
  })

  const cellText =
    labels?.cell ??
    ((count: number, date: string) =>
      `${count === 0 ? "No" : count} ${count === 1 ? "activity" : "activities"} on ${date}`)

  // A month is labelled on the first column whose last day falls into it
  const months: { col: number; text: string }[] = []
  let prevMonth = -1
  for (let c = 0; c < weeks; c++) {
    const last = Math.min(end, gridStart + c * 7 + 6)
    const date = new Date(last * DAY)
    if (date.getUTCMonth() !== prevMonth) {
      months.push({ col: c, text: fmtMonth.format(date) })
      prevMonth = date.getUTCMonth()
    }
  }
  if (months.length > 1 && months[1].col - months[0].col < 3) months.shift()

  const weekdayLabel = (r: number) =>
    fmtWeekday.format(new Date((3 + weekStartsOn + r) * DAY))
  const vars = {
    "--ah-cell": rem(cellSize),
    "--ah-gap": rem(gap),
    ...props.style,
  } as React.CSSProperties

  return (
    <div
      data-slot="activity-heatmap"
      className={cx(styles.root, className)}
      data-weekdays={showWeekdays || undefined}
      data-months={showMonths || undefined}
      {...props}
      style={vars}
    >
      <div className={styles.scroller}>
        <div className={styles.canvas}>
          {showMonths && (
            <div aria-hidden="true" className={styles.months}>
              {months.map((m) => (
                <span
                  key={m.col}
                  className={styles.month}
                  style={{ "--ah-col": m.col } as React.CSSProperties}
                >
                  {m.text}
                </span>
              ))}
            </div>
          )}
          <ActivityHeatmapGrid
            start={start}
            end={end}
            gridStart={gridStart}
            weeks={weeks}
            onCellClick={onCellClick}
            aria-label={labels?.grid ?? "Activity"}
            className={styles.grid}
          >
            {Array.from({ length: 7 }, (_, r) => (
              <div key={r} role="row" className={styles.row}>
                {showWeekdays && (
                  <span aria-hidden="true" className={styles.weekday}>
                    {r % 2 === 1 ? weekdayLabel(r) : ""}
                  </span>
                )}
                {Array.from({ length: weeks }, (_, c) => {
                  const day = gridStart + c * 7 + r
                  if (day < start || day > end) {
                    return (
                      <span
                        key={c}
                        role="gridcell"
                        aria-hidden="true"
                        className={styles.blank}
                      />
                    )
                  }
                  const count = counts.get(day) ?? 0
                  const level = getLevel(count, max)
                  const text = cellText(
                    count,
                    fmtDate.format(new Date(day * DAY)),
                  )
                  return (
                    <span
                      key={c}
                      role="gridcell"
                      tabIndex={day === end ? 0 : -1}
                      aria-label={text}
                      data-day={day}
                      data-date={toKey(day)}
                      data-count={count}
                      data-level={level}
                      data-clickable={onCellClick ? "" : undefined}
                      className={styles.cell}
                    >
                      {/* The scroll box clips overflow, so top rows show the
                          tip below and edge columns align it to that edge */}
                      <span
                        aria-hidden="true"
                        className={styles.tip}
                        data-block={r < 2 ? "below" : "above"}
                        data-inline={
                          c < 8 ? "start" : c > weeks - 9 ? "end" : "center"
                        }
                      >
                        {text}
                      </span>
                    </span>
                  )
                })}
              </div>
            ))}
          </ActivityHeatmapGrid>
        </div>
      </div>
      {showLegend && (
        <div aria-hidden="true" className={styles.legend}>
          <span>{labels?.less ?? "Less"}</span>
          {LEVELS.map((level) => (
            <span key={level} className={styles.swatch} data-level={level} />
          ))}
          <span>{labels?.more ?? "More"}</span>
        </div>
      )}
    </div>
  )
}
