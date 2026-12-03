"use client"

import * as React from "react"
import { cn } from "@/lib/utils"
import { Button } from "@/registry/gooseui/ui/button"

export type CalendarRange = { from?: string; to?: string }

export type CalendarLabels = {
  previousMonth: string
  nextMonth: string
}

export type CalendarClientProps = {
  mode: "single" | "range"
  value?: string | null | CalendarRange
  defaultValue?: string | null | CalendarRange
  onValueChange?: (value: never) => void
  /** Month shown first: "YYYY-MM" or "YYYY-MM-DD" */
  defaultMonth?: string
  minDate?: string
  maxDate?: string
  disabledDates?: string[]
  name?: string
  locale: string
  weekStartsOn: number
  labels: CalendarLabels
  className?: string
}

const pad = (n: number) => String(n).padStart(2, "0")
const toKey = (y: number, m: number, d: number) =>
  `${y}-${pad(m + 1)}-${pad(d)}`
const parse = (key: string) => {
  const [y, m, d] = key.split("-").map(Number)
  return { y, m: m - 1, d: d || 1 }
}
const utc = (key: string) => {
  const { y, m, d } = parse(key)
  return new Date(Date.UTC(y, m, d))
}
const fromUtc = (date: Date) =>
  toKey(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate())
const addDays = (key: string, n: number) => {
  const date = utc(key)
  date.setUTCDate(date.getUTCDate() + n)
  return fromUtc(date)
}
// Adds months and keeps the day inside the target month
const addMonths = (key: string, n: number) => {
  const { y, m, d } = parse(key)
  const index = y * 12 + m + n
  const ty = Math.floor(index / 12)
  const tm = ((index % 12) + 12) % 12
  const last = new Date(Date.UTC(ty, tm + 1, 0)).getUTCDate()
  return toKey(ty, tm, Math.min(d, last))
}
const todayKey = () => {
  const now = new Date()
  return toKey(now.getFullYear(), now.getMonth(), now.getDate())
}
const normalize = (
  v: string | null | CalendarRange | undefined,
): CalendarRange => (typeof v === "string" ? { from: v, to: v } : (v ?? {}))

const navIcon = (left: boolean) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <path d={left ? "m15 18-6-6 6-6" : "m9 18 6-6-6-6"} />
  </svg>
)

/**
 * Client island of Calendar: month state, selection and arrow-key navigation
 * over a <table role="grid"> with a roving tabindex.
 */
export function CalendarGrid({
  mode,
  value,
  defaultValue,
  onValueChange,
  defaultMonth,
  minDate,
  maxDate,
  disabledDates,
  name,
  locale,
  weekStartsOn,
  labels,
  className,
}: CalendarClientProps) {
  const uid = React.useId()
  const isRange = mode === "range"
  const controlled = value !== undefined
  const [inner, setInner] = React.useState<CalendarRange>(() =>
    isRange
      ? normalize(defaultValue)
      : defaultValue
        ? { from: defaultValue as string, to: defaultValue as string }
        : {},
  )
  const current = controlled
    ? isRange
      ? normalize(value)
      : normalize(value as string | null)
    : inner

  const [focusKey, setFocusKey] = React.useState<string>(
    () =>
      current.from ??
      (defaultMonth ? `${defaultMonth.slice(0, 7)}-01` : todayKey()),
  )
  // Day to place focus on after the next render, set only by the keyboard
  const pendingFocus = React.useRef(false)
  const gridRef = React.useRef<HTMLTableElement>(null)

  const disabledSet = React.useMemo(
    () => new Set(disabledDates),
    [disabledDates],
  )
  const isDisabled = (key: string) =>
    (minDate !== undefined && key < minDate) ||
    (maxDate !== undefined && key > maxDate) ||
    disabledSet.has(key)

  const monthKey = focusKey.slice(0, 7)
  const { y, m } = parse(focusKey)

  // Slide direction of the month change: read the previous month during
  // render, store the new one after commit. 0 on first render = no animation.
  const prevMonth = React.useRef(monthKey)
  const lastDir = React.useRef<0 | 1 | -1>(0)
  const dir =
    monthKey === prevMonth.current
      ? lastDir.current
      : monthKey > prevMonth.current
        ? 1
        : -1
  React.useEffect(() => {
    prevMonth.current = monthKey
    lastDir.current = dir
  }, [monthKey, dir])

  const fmt = (options: Intl.DateTimeFormatOptions) =>
    new Intl.DateTimeFormat(locale, { ...options, timeZone: "UTC" })
  const title = fmt({ month: "long", year: "numeric" }).format(
    new Date(Date.UTC(y, m, 1)),
  )
  const dayLabel = fmt({
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  })
  const weekdayShort = fmt({ weekday: "short" })
  const weekdayLong = fmt({ weekday: "long" })
  // 2023-01-01 is a Sunday
  const weekdays = Array.from({ length: 7 }, (_, i) => {
    const date = new Date(Date.UTC(2023, 0, 1 + ((weekStartsOn + i) % 7)))
    return { short: weekdayShort.format(date), long: weekdayLong.format(date) }
  })

  const first = new Date(Date.UTC(y, m, 1)).getUTCDay()
  const offset = (first - weekStartsOn + 7) % 7
  const count = new Date(Date.UTC(y, m + 1, 0)).getUTCDate()
  const cells: (number | null)[] = [
    ...Array<null>(offset).fill(null),
    ...Array.from({ length: count }, (_, i) => i + 1),
  ]
  while (cells.length % 7) cells.push(null)
  const rows = Array.from({ length: cells.length / 7 }, (_, r) =>
    cells.slice(r * 7, r * 7 + 7),
  )

  const commit = (next: CalendarRange) => {
    if (!controlled) setInner(next)
    if (isRange)
      (onValueChange as ((v: CalendarRange) => void) | undefined)?.(next)
    else
      (onValueChange as ((v: string | null) => void) | undefined)?.(
        next.from ?? null,
      )
  }

  const select = (key: string) => {
    setFocusKey(key)
    if (!isRange) {
      commit({ from: key, to: key })
      return
    }
    const picking = current.from && !current.to
    if (picking && key >= (current.from as string)) {
      commit({ from: current.from, to: key })
    } else {
      commit({ from: key })
    }
  }

  // Moves the focused day, skipping nothing: disabled days stay focusable
  // (aria-disabled) so arrows never get stuck
  const move = (key: string) => {
    pendingFocus.current = true
    setFocusKey(key)
  }

  React.useEffect(() => {
    if (!pendingFocus.current) return
    pendingFocus.current = false
    gridRef.current
      ?.querySelector<HTMLButtonElement>(`[data-day="${focusKey}"]`)
      ?.focus()
  })

  const onKeyDown = (event: React.KeyboardEvent) => {
    const col = (parse(focusKey).d - 1 + offset) % 7
    let next: string | undefined
    switch (event.key) {
      case "ArrowLeft":
        next = addDays(focusKey, -1)
        break
      case "ArrowRight":
        next = addDays(focusKey, 1)
        break
      case "ArrowUp":
        next = addDays(focusKey, -7)
        break
      case "ArrowDown":
        next = addDays(focusKey, 7)
        break
      case "Home":
        next = addDays(focusKey, -col)
        break
      case "End":
        next = addDays(focusKey, 6 - col)
        break
      case "PageUp":
        next = addMonths(focusKey, event.shiftKey ? -12 : -1)
        break
      case "PageDown":
        next = addMonths(focusKey, event.shiftKey ? 12 : 1)
        break
      default:
        return
    }
    event.preventDefault()
    move(next)
  }

  const today = React.useSyncExternalStore(
    () => () => {},
    todayKey,
    () => "",
  )
  const inRange = (key: string) =>
    current.from !== undefined &&
    current.to !== undefined &&
    key >= current.from &&
    key <= current.to

  const titleId = `${uid}-title`
  const prevDisabled =
    minDate !== undefined &&
    `${addMonths(`${monthKey}-01`, -1).slice(0, 7)}-31` < minDate
  const nextDisabled =
    maxDate !== undefined &&
    `${addMonths(`${monthKey}-01`, 1).slice(0, 7)}-01` > maxDate

  return (
    <div
      data-slot="calendar"
      className={cn(
        "w-fit rounded-xl border bg-card p-3 text-card-foreground",
        className,
      )}
    >
      <style href="gooseui-calendar" precedence="default">
        {CALENDAR_STYLES}
      </style>
      <div className="mb-2 flex items-center justify-between gap-2">
        <Button
          type="button"
          variant="outline"
          size="icon"
          className="size-8"
          disabled={prevDisabled}
          onClick={() => setFocusKey(addMonths(focusKey, -1))}
        >
          {navIcon(true)}
          <span className="sr-only">{labels.previousMonth}</span>
        </Button>
        <div
          id={titleId}
          aria-live="polite"
          className="text-sm font-medium capitalize"
        >
          {title}
        </div>
        <Button
          type="button"
          variant="outline"
          size="icon"
          className="size-8"
          disabled={nextDisabled}
          onClick={() => setFocusKey(addMonths(focusKey, 1))}
        >
          {navIcon(false)}
          <span className="sr-only">{labels.nextMonth}</span>
        </Button>
      </div>
      <table
        ref={gridRef}
        role="grid"
        aria-labelledby={titleId}
        aria-multiselectable={isRange || undefined}
        onKeyDown={onKeyDown}
        className="border-separate border-spacing-x-0 border-spacing-y-1"
      >
        <thead>
          <tr>
            {weekdays.map((w) => (
              <th
                key={w.long}
                scope="col"
                abbr={w.long}
                className="size-9 pb-1 text-center text-xs font-normal text-muted-foreground"
              >
                <span aria-hidden="true">{w.short}</span>
                <span className="sr-only">{w.long}</span>
              </th>
            ))}
          </tr>
        </thead>
        <tbody
          key={monthKey}
          data-calendar-body=""
          data-dir={dir === 1 ? "next" : dir === -1 ? "prev" : undefined}
        >
          {rows.map((row, r) => (
            <tr key={`${monthKey}-${r}`}>
              {row.map((day, c) => {
                if (day === null) return <td key={`e${c}`} role="gridcell" />
                const key = toKey(y, m, day)
                const selected = inRange(key) || current.from === key
                const start = current.from === key
                const end = (current.to ?? current.from) === key
                const disabled = isDisabled(key)
                return (
                  <td
                    key={key}
                    role="gridcell"
                    aria-selected={selected}
                    className={cn(
                      "p-0 text-center transition-colors duration-200",
                      isRange && selected && "bg-accent",
                      isRange && (start || c === 0) && "rounded-s-md",
                      isRange && (end || c === 6) && "rounded-e-md",
                    )}
                  >
                    <Button
                      type="button"
                      variant="ghost"
                      data-day={key}
                      data-today={key === today || undefined}
                      data-selected={selected || undefined}
                      aria-label={dayLabel.format(utc(key))}
                      aria-current={key === today ? "date" : undefined}
                      aria-disabled={disabled || undefined}
                      tabIndex={key === focusKey ? 0 : -1}
                      onClick={() => {
                        if (!disabled) select(key)
                      }}
                      className={cn(
                        "size-9 p-0 font-normal tabular-nums hover:scale-100 active:scale-100",
                        key === today &&
                          !selected &&
                          "bg-accent text-accent-foreground",
                        selected &&
                          (!isRange || start || end) &&
                          "bg-primary text-primary-foreground hover:bg-primary/90 hover:text-primary-foreground",
                        isRange &&
                          selected &&
                          !start &&
                          !end &&
                          "bg-transparent hover:bg-accent-foreground/10",
                        disabled &&
                          "pointer-events-auto cursor-not-allowed text-muted-foreground opacity-40",
                      )}
                    >
                      {day}
                    </Button>
                  </td>
                )
              })}
            </tr>
          ))}
        </tbody>
      </table>
      {name !== undefined && (
        <>
          <input
            type="hidden"
            name={isRange ? `${name}-from` : name}
            value={current.from ?? ""}
          />
          {isRange && (
            <input type="hidden" name={`${name}-to`} value={current.to ?? ""} />
          )}
        </>
      )}
    </div>
  )
}

const CALENDAR_STYLES = `
@keyframes gooseui-calendar-in-next {
  from { opacity: 0; translate: 0.75rem 0; }
}
@keyframes gooseui-calendar-in-prev {
  from { opacity: 0; translate: -0.75rem 0; }
}
@keyframes gooseui-calendar-pop {
  0% { scale: 0.8; }
  60% { scale: 1.08; }
  100% { scale: 1; }
}
[data-slot="calendar"] [data-calendar-body][data-dir="next"] {
  animation: gooseui-calendar-in-next 220ms cubic-bezier(0.2, 0.8, 0.2, 1);
}
[data-slot="calendar"] [data-calendar-body][data-dir="prev"] {
  animation: gooseui-calendar-in-prev 220ms cubic-bezier(0.2, 0.8, 0.2, 1);
}
[data-slot="calendar"] [data-day] {
  transition: background-color 150ms, color 150ms;
}
[data-slot="calendar"] [data-day][data-selected].bg-primary {
  animation: gooseui-calendar-pop 260ms cubic-bezier(0.2, 0.8, 0.2, 1);
}
@media (prefers-reduced-motion: reduce) {
  [data-slot="calendar"] [data-calendar-body],
  [data-slot="calendar"] [data-day] {
    animation: none !important;
    transition: none !important;
  }
}
`
