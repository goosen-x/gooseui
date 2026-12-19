import { demoSchedule } from "@/lib/demo-schedule"

export const services = [
  {
    title: "Консультация",
    info: "Знакомство с врачом, осмотр и обсуждение плана лечения.",
  },
  {
    title: "Лечение зубов",
    info: "Лечение кариеса и корневых каналов, восстановление формы зуба.",
  },
  {
    title: "Гигиена и отбеливание",
    info: "Профессиональная чистка, подбор домашнего ухода и консультация по отбеливанию.",
  },
  {
    title: "Эстетическая стоматология",
    info: "Реставрация сколов, подбор формы и оттенка виниров.",
  },
  {
    title: "Исправление прикуса",
    info: "Консультация ортодонта по лечению на брекетах и элайнерах.",
  },
  {
    title: "Детская стоматология",
    info: "Знакомство с кабинетом, профилактика и лечение молочных и постоянных зубов.",
  },
  {
    title: "Имплантация и протезирование",
    info: "Обсуждение вариантов восстановления зубов с помощью коронок, мостов и имплантатов.",
  },
]

export type Appointment = { service: number; date: string; time: string }

export function dayKey(day: Date) {
  return [
    day.getFullYear(),
    String(day.getMonth() + 1).padStart(2, "0"),
    String(day.getDate()).padStart(2, "0"),
  ].join("-")
}
export function displayDate(
  date: string,
  options: Intl.DateTimeFormatOptions = {
    day: "numeric",
    month: "long",
    weekday: "long",
  },
) {
  return new Date(date + "T12:00").toLocaleDateString("ru-RU", options)
}

export function schedule(now: Date) {
  const slots: Record<string, string[]> = {}
  for (let n = 0; n < 63; n++) {
    const day = new Date(now.getFullYear(), now.getMonth(), now.getDate() + n)
    const key = dayKey(day)
    slots[key] = [
      "09:00",
      "10:30",
      "12:00",
      "13:30",
      "15:00",
      "16:30",
      "18:00",
      "19:30",
    ].filter(
      (time, i) =>
        (i + day.getDate()) % 4 !== 0 &&
        (day.getDay() !== 0 || i < 5) &&
        new Date(key + "T" + time).getTime() > now.getTime() + 30 * 60000,
    )
  }
  return slots
}

export type Availability = {
  slots: ReturnType<typeof schedule>
  appointment: Appointment | null
}
export function requestSchedule(change?: Appointment | null) {
  return demoSchedule<Appointment>("dental", schedule(new Date()), change)
}
