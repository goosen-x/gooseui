"use client"

import { useLocale } from "next-intl"
import * as React from "react"
import type { Dict } from "@/i18n/dict"
import type { Locale } from "@/i18n/routing"
import { customToast } from "@/lib/toast"
import {
  BookingCalendar,
  type BookingCalendarLabels,
} from "@/registry/gooseui/ui/booking-calendar"
import { addDays, buildSlots, dayKey, RU_LABELS } from "./demo-slots"

const en = {
  intl: "en-US",
  booked: "Booked",
  note: "Times are shown in your local time zone",
  rangeNote: "Booking is open for the next two weeks",
  labels: undefined as Partial<BookingCalendarLabels> | undefined,
}

const content: Dict<typeof en> = {
  en,
  ru: {
    intl: "ru-RU",
    booked: "Вы записаны",
    note: "Время указано по вашему часовому поясу",
    rangeNote: "Запись открыта на ближайшие две недели",
    labels: RU_LABELS,
  },
}

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))

const never = () => () => {}

/** Starts from the day on the server, then takes the visitor's day */
function useDemo(serverDay: string, days: number) {
  const t = content[useLocale() as Locale]
  const today = React.useSyncExternalStore(
    never,
    () => dayKey(new Date()),
    () => serverDay,
  )
  const slots = React.useMemo(() => buildSlots(today, days), [today, days])
  const onBook = async (date: string, time: string) => {
    await wait(1200)
    customToast.success(t.booked, { description: `${date} · ${time}` })
  }
  return { t, today, slots, onBook }
}

type DemoProps = { today: string }

export function BookingCalendarDemo(props: DemoProps) {
  const { t, today, slots, onBook } = useDemo(props.today, 60)
  return (
    <BookingCalendar
      key={today}
      className="max-w-2xl"
      slots={slots}
      locale={t.intl}
      today={today}
      minDate={today}
      note={t.note}
      labels={t.labels}
      onBook={onBook}
    />
  )
}

export function BookingCalendarFormDemo(props: DemoProps) {
  const { t, today, slots } = useDemo(props.today, 45)
  return (
    <BookingCalendar
      key={today}
      className="max-w-2xl"
      slots={slots}
      locale={t.intl}
      today={today}
      minDate={today}
      labels={t.labels}
    />
  )
}

export function BookingCalendarSundayDemo(props: DemoProps) {
  const { t, today, slots, onBook } = useDemo(props.today, 60)
  return (
    <BookingCalendar
      key={today}
      className="max-w-2xl"
      slots={slots}
      locale="en-US"
      today={today}
      weekStartsOn={0}
      labels={t.labels}
      onBook={onBook}
    />
  )
}

export function BookingCalendarRangeDemo(props: DemoProps) {
  const { t, today, slots, onBook } = useDemo(props.today, 14)
  return (
    <BookingCalendar
      key={today}
      className="max-w-sm"
      slots={slots}
      locale={t.intl}
      today={today}
      minDate={today}
      maxDate={addDays(today, 14)}
      note={t.rangeNote}
      labels={t.labels}
      onBook={onBook}
    />
  )
}

export function BookingCalendarErrorDemo(props: DemoProps) {
  const { t, today, slots } = useDemo(props.today, 30)
  return (
    <BookingCalendar
      key={today}
      className="max-w-2xl"
      slots={slots}
      locale={t.intl}
      today={today}
      labels={t.labels}
      onBook={async () => {
        await wait(900)
        throw new Error("Slot taken")
      }}
    />
  )
}
