"use client"

import { type ReactNode, useId } from "react"
import { cn } from "@/lib/utils"
import {
  formatHours,
  type HoursLabels,
  hoursLabels,
  OpenBadge,
  type Place,
} from "@/registry/gooseui/blocks/contacts/opening-hours"

export type LocationListProps = {
  title?: ReactNode
  description?: ReactNode
  places?: Place[]
  labels?: Partial<HoursLabels>
  className?: string
}

const demo: Place[] = [
  {
    id: "center",
    name: "Old Town",
    address: "12 Baker Street",
    hours: [
      { days: [1, 2, 3, 4, 5], open: "08:00", close: "21:00" },
      { days: [6, 7], open: "09:00", close: "22:00" },
    ],
    timeZone: "Europe/London",
    phone: { label: "+44 20 0000 0000", href: "tel:+442000000000" },
    mapHref: "https://www.openstreetmap.org/",
  },
  {
    id: "park",
    name: "By the park",
    address: "4 Garden Lane",
    note: "The entrance is from the yard.",
    hours: [{ days: [1, 2, 3, 4, 5, 6, 7], open: "10:00", close: "20:00" }],
    timeZone: "Europe/London",
    mapHref: "https://www.openstreetmap.org/",
  },
]
const link =
  "rounded-sm py-1 font-medium underline decoration-foreground/30 underline-offset-4 hover:decoration-current focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"

/** Many addresses in a compact list next to the title. */
export function LocationList({
  title = "Where to find us",
  description,
  places = demo,
  labels,
  className,
}: LocationListProps = {}) {
  const id = useId()
  const text = { ...hoursLabels, ...labels }
  return (
    <section
      aria-labelledby={title ? id : undefined}
      className={cn("@container", className)}
    >
      <div className="grid gap-x-16 @4xl:grid-cols-[2fr_3fr]">
        <div className="@4xl:sticky @4xl:top-24 @4xl:self-start">
          {title && (
            <h2
              id={id}
              className="mb-8 text-3xl font-semibold tracking-tight text-balance @3xl:text-5xl"
            >
              {title}
            </h2>
          )}
          {description && (
            <p className="mb-10 max-w-[44ch] text-lg text-pretty text-muted-foreground">
              {description}
            </p>
          )}
        </div>
        <ul className="divide-y border-y">
          {places.map((place) => (
            <li
              key={place.id}
              className="grid gap-x-8 gap-y-4 py-7 @2xl:grid-cols-2"
            >
              <div>
                <h3 className="mb-1 text-xl leading-tight font-semibold">
                  {place.name}
                </h3>
                <address className="text-pretty not-italic">
                  {place.address}
                </address>
                {place.note && (
                  <p className="mt-1 text-sm text-muted-foreground">
                    {place.note}
                  </p>
                )}
                <p className="mt-2 flex flex-wrap gap-x-5 gap-y-1">
                  {place.mapHref && (
                    <a
                      href={place.mapHref}
                      target="_blank"
                      rel="noreferrer"
                      aria-label={`${text.route}: ${place.name}`}
                      className={link}
                    >
                      {text.route}
                    </a>
                  )}
                  {place.phone && (
                    <a href={place.phone.href} className={link}>
                      {place.phone.label}
                    </a>
                  )}
                </p>
              </div>
              <div className="@2xl:text-end">
                <OpenBadge place={place} labels={text} />
                <ul className="mt-2 text-sm tabular-nums">
                  {place.hours.map((slot) => (
                    <li key={slot.days.join() + slot.open}>
                      {formatHours(slot, text)}
                    </li>
                  ))}
                </ul>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
