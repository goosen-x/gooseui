"use client"

import { useEffect, useState } from "react"
import { Badge } from "@/registry/gooseui/ui/badge"

export type OpeningHours = {
  /** ISO weekdays, 1 is Monday and 7 is Sunday */
  days: number[]
  /** "08:00" */
  open: string
  /** "22:00". A time earlier than `open` means after midnight */
  close: string
}
export type Place = {
  id: string
  name: string
  address: string
  note?: string
  hours: OpeningHours[]
  /** IANA name, e.g. "Europe/Moscow" */
  timeZone: string
  phone?: { label: string; href: string }
  mapHref?: string
}
export type HoursLabels = {
  openUntil: string
  opensAt: string
  closed: string
  allDay: string
  route: string
  /** From Monday to Sunday. Intl spells them differently in every browser */
  weekdays: string[]
}

export const hoursLabels: HoursLabels = {
  openUntil: "Open until {time}",
  opensAt: "Closed, opens {day} at {time}",
  closed: "Closed",
  allDay: "Open 24 hours",
  route: "Directions",
  weekdays: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"],
}

const day = 24 * 60
const week = 7 * day
const minutes = (time: string) => {
  const [hours, rest] = time.split(":").map(Number)
  return hours * 60 + rest
}
const names = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"]

export type OpenStatus =
  | { open: true; until: string; allDay: boolean }
  | { open: false; weekday?: number; time?: string }

/** Works in the time zone of the place, not of the visitor. */
export function openStatus(
  hours: OpeningHours[],
  timeZone: string,
  now: Date,
): OpenStatus {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone,
    weekday: "short",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(now)
  const get = (type: string) =>
    parts.find((part) => part.type === type)?.value ?? ""
  const at =
    names.indexOf(get("weekday")) * day +
    minutes(get("hour") + ":" + get("minute"))
  let next: { wait: number; weekday: number; time: string } | undefined
  for (const slot of hours) {
    const start = minutes(slot.open)
    const length = (minutes(slot.close) - start + day) % day || day
    for (const weekday of slot.days) {
      // Minutes since this opening, counted around the week.
      const passed = (at - (weekday - 1) * day - start + week) % week
      if (passed < length)
        return { open: true, until: slot.close, allDay: length === day }
      const wait = week - passed
      if (!next || wait < next.wait) next = { wait, weekday, time: slot.open }
    }
  }
  return { open: false, weekday: next?.weekday, time: next?.time }
}

export function formatDays(days: number[], weekdays: string[]) {
  const sorted = [...new Set(days)].sort((a, b) => a - b)
  const ranges: [number, number][] = []
  for (const weekday of sorted) {
    const last = ranges[ranges.length - 1]
    if (last && weekday === last[1] + 1) last[1] = weekday
    else ranges.push([weekday, weekday])
  }
  const name = (weekday: number) => weekdays[weekday - 1]
  return ranges
    .map(([from, to]) =>
      from === to
        ? name(from)
        : name(from) + (to === from + 1 ? ", " : "–") + name(to),
    )
    .join(", ")
}

export function formatHours(slot: OpeningHours, labels: HoursLabels) {
  const hours =
    slot.open === slot.close ? labels.allDay : `${slot.open}–${slot.close}`
  return `${formatDays(slot.days, labels.weekdays)} ${hours}`
}

/** Open or closed right now, by the clock of the place. */
export function OpenBadge({
  place,
  labels,
}: {
  place: Place
  labels: HoursLabels
}) {
  // The server does not know the visitor's moment, so the badge comes later.
  const [now, setNow] = useState<Date>()
  useEffect(() => {
    setNow(new Date())
    const timer = setInterval(() => setNow(new Date()), 60000)
    return () => clearInterval(timer)
  }, [])
  if (!now) return <span className="h-6" aria-hidden="true" />
  const status = openStatus(place.hours, place.timeZone, now)
  let text = labels.closed
  if (status.open)
    text = status.allDay
      ? labels.allDay
      : labels.openUntil.replace("{time}", status.until)
  else if (status.weekday && status.time)
    text = labels.opensAt
      .replace("{day}", labels.weekdays[status.weekday - 1])
      .replace("{time}", status.time)
  return (
    <Badge
      variant="status"
      dot
      tone={status.open ? "success" : "muted"}
      size="lg"
      className="h-auto max-w-full whitespace-normal"
    >
      {text}
    </Badge>
  )
}
