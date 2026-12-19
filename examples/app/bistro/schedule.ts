import { demoSchedule } from "@/lib/demo-schedule"

export const parties = [
  "1 гость",
  "2 гостя",
  "3 гостя",
  "4 гостя",
  "5 гостей",
  "6 гостей",
].map((title) => ({ title }))
export type Appointment = { party: number; date: string; time: string }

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
    slots[key] = ["14:00", "16:00", "18:00", "20:00"].filter(
      (time) =>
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
  return demoSchedule<Appointment>("bistro", schedule(new Date()), change)
}
