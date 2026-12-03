import {
  CalendarGrid,
  type CalendarLabels,
} from "@/registry/gooseui/ui/calendar.client"

export type {
  CalendarLabels,
  CalendarRange,
} from "@/registry/gooseui/ui/calendar.client"

import type { CalendarRange } from "@/registry/gooseui/ui/calendar.client"

/**
 * Month calendar on a <table role="grid"> with single date and date range
 * selection. Dates are "YYYY-MM-DD" strings, so no time zone ever shifts a
 * day. The only JavaScript is the small client island in calendar.client.tsx
 * (month state, selection, arrow keys). Month and weekday names come from Intl.
 */

const DEFAULT_LABELS: CalendarLabels = {
  previousMonth: "Previous month",
  nextMonth: "Next month",
}

type CalendarBase = {
  /** Month shown first: "YYYY-MM" or "YYYY-MM-DD". Defaults to the value or today */
  defaultMonth?: string
  /** Earliest selectable day, "YYYY-MM-DD" */
  minDate?: string
  /** Latest selectable day, "YYYY-MM-DD" */
  maxDate?: string
  /** Days that cannot be selected, "YYYY-MM-DD" */
  disabledDates?: string[]
  /** Adds hidden inputs for forms: `name`, or `name-from` and `name-to` in range mode */
  name?: string
  /** BCP 47 locale for month and weekday names */
  locale?: string
  /** First day of the week: 0 = Sunday, 1 = Monday */
  weekStartsOn?: 0 | 1 | 2 | 3 | 4 | 5 | 6
  labels?: Partial<CalendarLabels>
  className?: string
}

export type CalendarProps = CalendarBase &
  (
    | {
        mode?: "single"
        /** Selected day, "YYYY-MM-DD". Makes the calendar controlled */
        value?: string | null
        defaultValue?: string | null
        onValueChange?: (value: string | null) => void
      }
    | {
        mode: "range"
        /** Selected range. Makes the calendar controlled */
        value?: CalendarRange
        defaultValue?: CalendarRange
        onValueChange?: (value: CalendarRange) => void
      }
  )

function Calendar({
  mode = "single",
  locale = "en-US",
  weekStartsOn = 0,
  labels,
  ...props
}: CalendarProps) {
  return (
    <CalendarGrid
      mode={mode}
      locale={locale}
      weekStartsOn={weekStartsOn}
      labels={{ ...DEFAULT_LABELS, ...labels }}
      {...(props as object)}
    />
  )
}

export { Calendar }
