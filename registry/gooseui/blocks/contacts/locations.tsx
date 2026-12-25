"use client"

import { MapPin, Phone } from "lucide-react"
import { type ReactNode, useId } from "react"
import { cn } from "@/lib/utils"
import {
  formatDays,
  type HoursLabels,
  hoursLabels,
  OpenBadge,
  type Place,
} from "@/registry/gooseui/blocks/contacts/opening-hours"
import { Button } from "@/registry/gooseui/ui/button"

export type LocationsProps = {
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

/** Addresses with opening hours and a live open or closed status. */
export function Locations({
  title = "Where to find us",
  description,
  places = demo,
  labels,
  className,
}: LocationsProps = {}) {
  const id = useId()
  const text = { ...hoursLabels, ...labels }
  return (
    <section
      aria-labelledby={title ? id : undefined}
      className={cn("@container", className)}
    >
      {title && (
        <h2
          id={id}
          className="mb-8 text-3xl font-semibold tracking-tight text-balance @3xl:text-5xl"
        >
          {title}
        </h2>
      )}
      {description && (
        <p className="mb-8 max-w-2xl text-pretty text-muted-foreground">
          {description}
        </p>
      )}
      <ul
        className={cn(
          "grid gap-5",
          places.length > 1 && "@3xl:grid-cols-2",
          places.length > 2 && places.length !== 4 && "@5xl:grid-cols-3",
        )}
      >
        {places.map((place) => (
          <li
            key={place.id}
            className={cn(
              "rounded-xl border bg-card p-6 text-card-foreground",
              places.length > 1
                ? "flex flex-col"
                : "@3xl:grid @3xl:grid-cols-2 @3xl:gap-x-16 @3xl:p-8",
            )}
          >
            <div>
              <div className="mb-3 flex min-h-6 flex-wrap items-center justify-between gap-2">
                <h3 className="text-xl leading-tight font-semibold">
                  {place.name}
                </h3>
                <OpenBadge place={place} labels={text} />
              </div>
              <address className="text-pretty not-italic">
                {place.address}
              </address>
              {place.note && (
                <p className="mt-1 text-sm text-muted-foreground">
                  {place.note}
                </p>
              )}
            </div>
            <dl
              className={cn(
                "my-5 self-start border-t text-sm",
                places.length > 1 ? "w-full" : "@3xl:row-span-2 @3xl:my-0",
              )}
            >
              {place.hours.map((slot) => (
                <div
                  key={slot.days.join() + slot.open}
                  className="flex justify-between gap-4 border-b py-2.5"
                >
                  <dt className="text-muted-foreground">
                    {formatDays(slot.days, text.weekdays)}
                  </dt>
                  <dd className="tabular-nums">
                    {slot.open === slot.close
                      ? text.allDay
                      : `${slot.open}–${slot.close}`}
                  </dd>
                </div>
              ))}
            </dl>
            <div className="mt-auto flex flex-wrap gap-3 @3xl:pt-5">
              {place.mapHref && (
                <Button asChild variant="outline">
                  <a
                    href={place.mapHref}
                    target="_blank"
                    rel="noreferrer"
                    aria-label={`${text.route}: ${place.name}`}
                  >
                    <MapPin aria-hidden="true" />
                    {text.route}
                  </a>
                </Button>
              )}
              {place.phone && (
                <Button
                  asChild
                  variant="ghost"
                  className="h-auto min-h-9 max-w-full px-2 text-start whitespace-normal"
                >
                  <a href={place.phone.href}>
                    <Phone aria-hidden="true" />
                    {place.phone.label}
                  </a>
                </Button>
              )}
            </div>
          </li>
        ))}
      </ul>
    </section>
  )
}
