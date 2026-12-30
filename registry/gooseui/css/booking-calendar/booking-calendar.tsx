import * as React from "react"

import { BookingCalendarSubmit } from "./booking-calendar.client"
import styles from "./booking-calendar.module.css"

const cx = (...names: (string | false | null | undefined)[]) =>
  names.filter(Boolean).join(" ")

/** Free times per day: `{ "2026-03-14": ["10:00", "11:30"] }` */
export type BookingSlots = Record<string, string[]>

export type BookingCalendarLabels = {
  previousMonth: string
  nextMonth: string
  timeHeading: string
  selectDay: string
  noTimes: string
  unavailable: string
  book: string
  booking: string
  error: string
}

const DEFAULT_LABELS: BookingCalendarLabels = {
  previousMonth: "Previous month",
  nextMonth: "Next month",
  timeHeading: "Available times",
  selectDay: "Pick a highlighted day to see free times.",
  noTimes: "No free times on this day.",
  unavailable: "no free times",
  book: "Book",
  booking: "Booking…",
  error: "Could not book this time. Please try again.",
}

export type BookingCalendarProps = Omit<
  React.ComponentProps<"div">,
  "defaultValue" | "onChange"
> & {
  /** Free times keyed by "YYYY-MM-DD" */
  slots: BookingSlots
  /** Called with the chosen day and time. May return a promise. Loads a small client island */
  onBook?: (date: string, time: string) => void | Promise<void>
  /** Called when the selected day changes. Loads a small client island */
  onDateChange?: (date: string) => void
  /** Form field name of the day radios */
  name?: string
  /** Form field name of the time radios */
  timeName?: string
  /** BCP 47 locale for month and weekday names */
  locale?: string
  /** First day of the week: 0 = Sunday, 1 = Monday */
  weekStartsOn?: 0 | 1 | 2 | 3 | 4 | 5 | 6
  /** Earliest bookable day, "YYYY-MM-DD" or Date */
  minDate?: string | Date
  /** Latest bookable day, "YYYY-MM-DD" or Date */
  maxDate?: string | Date
  /** Day selected on first render */
  defaultDate?: string
  /** Day marked as today. Pass it when the server and the visitor can be in different time zones */
  today?: string | Date
  /** Format a time string for display */
  formatTime?: (time: string) => string
  /** Small note under the time heading, e.g. a time zone */
  note?: React.ReactNode
  labels?: Partial<BookingCalendarLabels>
}

const pad = (n: number) => String(n).padStart(2, "0")
const toKey = (y: number, m: number, d: number) =>
  `${y}-${pad(m + 1)}-${pad(d)}`
const utc = (key: string) => {
  const [y, m, d] = key.split("-").map(Number)
  return new Date(Date.UTC(y, m - 1, d))
}
const daysIn = (y: number, m: number) =>
  new Date(Date.UTC(y, m + 1, 0)).getUTCDate()
const toDayKey = (value: string | Date | undefined) => {
  if (value === undefined) return undefined
  if (typeof value === "string") return value.slice(0, 10)
  return toKey(value.getFullYear(), value.getMonth(), value.getDate())
}
// Months are counted as y * 12 + m
const monthOf = (key: string) => {
  const [y, m] = key.split("-").map(Number)
  return y * 12 + m - 1
}

function Chevron({ left }: { left?: boolean }) {
  return (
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
}

/**
 * Server-rendered month grid. Day and time are native radio inputs, months
 * switch through hidden radios and :checked, the times of the checked day are
 * shown with a sibling selector. JavaScript is loaded only for onBook and
 * onDateChange.
 */
function BookingCalendar({
  slots,
  onBook,
  onDateChange,
  name = "date",
  timeName = "time",
  locale = "en-US",
  weekStartsOn = 1,
  minDate,
  maxDate,
  defaultDate,
  today: todayProp,
  formatTime = (t) => t,
  note,
  labels: labelsProp,
  className,
  ...props
}: BookingCalendarProps) {
  const labels = { ...DEFAULT_LABELS, ...labelsProp }
  const min = toDayKey(minDate)
  const max = toDayKey(maxDate)
  const uid = React.useId()
  const todayKey = toDayKey(todayProp ?? new Date()) as string

  const isOpen = (key: string) =>
    (slots[key]?.length ?? 0) > 0 &&
    (!min || key >= min) &&
    (!max || key <= max)
  const openKeys = Object.keys(slots).filter(isOpen).sort()

  const first = min ?? openKeys[0] ?? defaultDate ?? todayKey
  const startMonth = monthOf(first)
  const endMonth = Math.min(
    startMonth + 23,
    Math.max(startMonth, monthOf(max ?? openKeys.at(-1) ?? first)),
  )
  const initialMonth = monthOf(defaultDate ?? openKeys[0] ?? first)

  const fmt = (options: Intl.DateTimeFormatOptions) =>
    new Intl.DateTimeFormat(locale, { ...options, timeZone: "UTC" })
  const monthFormat = fmt({ month: "long", year: "numeric" })
  const dayFormat = fmt({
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

  const monthId = (index: number) => `${uid}-m${index}`
  const months = Array.from(
    { length: endMonth - startMonth + 1 },
    (_, i) => startMonth + i,
  )

  return (
    <div
      data-slot="booking-calendar"
      className={cx(styles.calendar, className)}
      {...props}
    >
      {months.map((month, index) => {
        const y = Math.floor(month / 12)
        const m = month % 12
        const title = monthFormat.format(new Date(Date.UTC(y, m, 1)))
        const offset =
          (new Date(Date.UTC(y, m, 1)).getUTCDay() - weekStartsOn + 7) % 7
        const count = daysIn(y, m)
        const weeks = Math.ceil((offset + count) / 7)
        const titleId = `${monthId(index)}-title`
        return (
          <React.Fragment key={month}>
            <input
              type="radio"
              id={monthId(index)}
              name={`${uid}-month`}
              // Points to no form, so the month never lands in FormData
              form={`${uid}-none`}
              aria-label={title}
              defaultChecked={month === initialMonth}
              className={cx(styles.monthRadio, styles.srOnly)}
            />
            <section
              aria-labelledby={titleId}
              className={styles.month}
              style={{ "--bc-weeks": weeks } as React.CSSProperties}
            >
              <div className={styles.grid}>
                <div className={styles.head}>
                  {index > 0 ? (
                    <label htmlFor={monthId(index - 1)} className={styles.nav}>
                      <Chevron left />
                      <span className={styles.srOnly}>
                        {labels.previousMonth}
                      </span>
                    </label>
                  ) : (
                    <span className={styles.nav} data-disabled="">
                      <Chevron left />
                    </span>
                  )}
                  <h3 id={titleId} className={styles.title}>
                    {title}
                  </h3>
                  {index < months.length - 1 ? (
                    <label htmlFor={monthId(index + 1)} className={styles.nav}>
                      <Chevron />
                      <span className={styles.srOnly}>{labels.nextMonth}</span>
                    </label>
                  ) : (
                    <span className={styles.nav} data-disabled="">
                      <Chevron />
                    </span>
                  )}
                </div>

                {weekdays.map((w, i) => (
                  <abbr
                    key={w.long}
                    title={w.long}
                    aria-hidden="true"
                    style={{ gridColumn: i + 1 }}
                    className={styles.weekday}
                  >
                    {w.short}
                  </abbr>
                ))}

                {Array.from({ length: count }, (_, i) => {
                  const key = toKey(y, m, i + 1)
                  const column = ((offset + i) % 7) + 1
                  const label = dayFormat.format(utc(key))
                  const today = key === todayKey
                  if (!isOpen(key)) {
                    return (
                      <span
                        key={key}
                        style={{ gridColumn: column }}
                        data-today={today ? "" : undefined}
                        className={styles.closed}
                      >
                        <span aria-hidden="true">{i + 1}</span>
                        <span className={styles.srOnly}>
                          {label}, {labels.unavailable}
                        </span>
                      </span>
                    )
                  }
                  const times = slots[key] ?? []
                  const id = `${uid}-${key}`
                  return (
                    <React.Fragment key={key}>
                      <input
                        type="radio"
                        id={id}
                        name={name}
                        value={key}
                        data-day=""
                        aria-label={label}
                        aria-current={today ? "date" : undefined}
                        defaultChecked={key === defaultDate}
                        className={cx(styles.dayRadio, styles.srOnly)}
                      />
                      <label
                        htmlFor={id}
                        style={{ gridColumn: column }}
                        data-today={today ? "" : undefined}
                        className={styles.day}
                      >
                        {i + 1}
                      </label>
                      <div
                        role="radiogroup"
                        aria-label={`${labels.timeHeading}: ${label}`}
                        className={styles.times}
                      >
                        {times.map((time, timeIndex) => (
                          <div
                            key={time}
                            style={
                              {
                                "--i": Math.min(timeIndex, 7),
                              } as React.CSSProperties
                            }
                          >
                            <label className={styles.time}>
                              <input
                                type="radio"
                                name={timeName}
                                value={time}
                                data-time=""
                                className={styles.srOnly}
                              />
                              {formatTime(time)}
                            </label>
                          </div>
                        ))}
                      </div>
                    </React.Fragment>
                  )
                })}

                <div className={styles.side}>
                  <div className={styles.sideTitle}>{labels.timeHeading}</div>
                  {note && <div className={styles.note}>{note}</div>}
                </div>
                <p className={styles.empty}>
                  {openKeys.length > 0 ? labels.selectDay : labels.noTimes}
                </p>
              </div>
            </section>
          </React.Fragment>
        )
      })}

      <div className={styles.footer}>
        {onBook || onDateChange ? (
          <BookingCalendarSubmit
            onBook={onBook}
            onDateChange={onDateChange}
            labels={labels}
          />
        ) : (
          <button type="submit" className={styles.book}>
            {labels.book}
          </button>
        )}
      </div>
    </div>
  )
}

export { BookingCalendar }
