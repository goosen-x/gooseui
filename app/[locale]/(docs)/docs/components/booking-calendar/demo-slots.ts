import type {
  BookingCalendarLabels,
  BookingSlots,
} from "@/registry/gooseui/ui/booking-calendar"

const pad = (n: number) => String(n).padStart(2, "0")

/** The day in the time zone of whoever runs the code */
export const dayKey = (d: Date) =>
  `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`

export const addDays = (day: string, days: number) => {
  const date = new Date(day)
  date.setUTCDate(date.getUTCDate() + days)
  return date.toISOString().slice(0, 10)
}

const TIMES = ["09:00", "10:30", "12:00", "14:00", "15:30", "17:00", "18:30"]

// Neutral demo data: weekdays only, a different set of times per day
export function buildSlots(today: string, days: number): BookingSlots {
  const slots: BookingSlots = {}
  for (let i = 1; i <= days; i++) {
    const day = addDays(today, i)
    const date = new Date(day)
    const dow = date.getUTCDay()
    const number = date.getUTCDate()
    if (dow === 0 || dow === 6 || number % 5 === 0) continue
    slots[day] = TIMES.filter((_, t) => (t + number) % 3 !== 0)
  }
  return slots
}

export const RU_LABELS: Partial<BookingCalendarLabels> = {
  previousMonth: "Предыдущий месяц",
  nextMonth: "Следующий месяц",
  timeHeading: "Свободное время",
  selectDay: "Выберите подсвеченный день, чтобы увидеть время.",
  noTimes: "В этот день свободного времени нет.",
  unavailable: "нет свободного времени",
  book: "Записаться",
  booking: "Записываем…",
  error: "Не получилось записаться. Попробуйте ещё раз.",
}
