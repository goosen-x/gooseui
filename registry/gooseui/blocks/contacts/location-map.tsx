"use client"

import { MapPin } from "lucide-react"
import { type ReactNode, useId, useState } from "react"
import { cn } from "@/lib/utils"
import {
  formatHours,
  type HoursLabels,
  hoursLabels,
  OpenBadge,
  type Place,
} from "@/registry/gooseui/blocks/contacts/opening-hours"
import { Button } from "@/registry/gooseui/ui/button"

export type LocationMapProps = {
  title?: ReactNode
  description?: ReactNode
  places?: (Place & {
    /** Address of a map page that may be shown in a frame */
    mapEmbed: string
  })[]
  labels?: Partial<HoursLabels & typeof mapLabels>
  className?: string
}

const mapLabels = {
  show: "Show the map",
  source: "The map will load from {host}",
  map: "Map",
}
const demo: LocationMapProps["places"] = [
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
    mapEmbed:
      "https://www.openstreetmap.org/export/embed.html?bbox=-0.1627%2C51.5197%2C-0.1507%2C51.5257&marker=51.5227%2C-0.1567",
  },
  {
    id: "park",
    name: "By the park",
    address: "4 Garden Lane",
    note: "The entrance is from the yard.",
    hours: [{ days: [1, 2, 3, 4, 5, 6, 7], open: "10:00", close: "20:00" }],
    timeZone: "Europe/London",
    mapHref: "https://www.openstreetmap.org/",
    mapEmbed:
      "https://www.openstreetmap.org/export/embed.html?bbox=-0.1310%2C51.5220%2C-0.1190%2C51.5280&marker=51.5250%2C-0.1250",
  },
]

/**
 * Pick an address, see it on the map. The map comes from another site, so it
 * loads only after a click.
 */
export function LocationMap({
  title = "Where to find us",
  description,
  places = demo ?? [],
  labels,
  className,
}: LocationMapProps = {}) {
  const id = useId()
  const [index, setIndex] = useState(0)
  const [shown, setShown] = useState(false)
  const text = { ...hoursLabels, ...mapLabels, ...labels }
  const current = places[index] ?? places[0]
  if (!current) return null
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
        <p className="mb-10 max-w-2xl text-lg text-pretty text-muted-foreground">
          {description}
        </p>
      )}
      <div className="grid gap-5 @4xl:grid-cols-[2fr_3fr]">
        <fieldset aria-labelledby={title ? id : undefined} className="min-w-0">
          <div className="grid gap-3">
            {places.map((place, position) => (
              <div
                key={place.id}
                className="relative rounded-xl border bg-card p-5 text-card-foreground transition-colors has-checked:border-primary has-checked:ring-1 has-checked:ring-primary has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-ring"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <label className="cursor-pointer text-lg leading-tight font-semibold after:absolute after:inset-0">
                    <input
                      type="radio"
                      name={id}
                      checked={place === current}
                      onChange={() => setIndex(position)}
                      className="me-3 size-4 cursor-pointer align-[-0.1em] accent-primary outline-none"
                    />
                    {place.name}
                  </label>
                  <OpenBadge place={place} labels={text} />
                </div>
                <address className="mt-1.5 text-pretty not-italic">
                  {place.address}
                </address>
                {place.note && (
                  <p className="text-sm text-muted-foreground">{place.note}</p>
                )}
                <ul className="mt-2 text-sm text-muted-foreground tabular-nums">
                  {place.hours.map((slot) => (
                    <li key={slot.days.join() + slot.open}>
                      {formatHours(slot, text)}
                    </li>
                  ))}
                </ul>
                {(place.mapHref || place.phone) && (
                  <p className="relative z-10 mt-2 flex w-fit flex-wrap gap-x-5 font-medium">
                    {place.mapHref && (
                      <a
                        href={place.mapHref}
                        target="_blank"
                        rel="noreferrer"
                        aria-label={`${text.route}: ${place.name}`}
                        className="rounded-sm py-1 underline decoration-foreground/30 underline-offset-4 hover:decoration-current"
                      >
                        {text.route}
                      </a>
                    )}
                    {place.phone && (
                      <a
                        href={place.phone.href}
                        className="rounded-sm py-1 underline decoration-foreground/30 underline-offset-4 hover:decoration-current"
                      >
                        {place.phone.label}
                      </a>
                    )}
                  </p>
                )}
              </div>
            ))}
          </div>
        </fieldset>
        <div className="grid min-h-80 overflow-hidden rounded-xl border bg-foreground/4 @4xl:min-h-[30rem]">
          {shown ? (
            <iframe
              // A new frame per address keeps the Back button working.
              key={current.id}
              src={current.mapEmbed}
              title={`${text.map}: ${current.name}`}
              referrerPolicy="strict-origin-when-cross-origin"
              className="size-full border-0"
            />
          ) : (
            <div className="flex flex-col items-center justify-center gap-3 p-6 text-center">
              <MapPin
                aria-hidden="true"
                strokeWidth={1.5}
                className="size-10 text-primary"
              />
              <p className="text-lg font-semibold">{current.address}</p>
              <Button type="button" size="lg" onClick={() => setShown(true)}>
                {text.show}
              </Button>
              <p className="text-sm text-foreground/75">
                {text.source.replace("{host}", new URL(current.mapEmbed).host)}
              </p>
            </div>
          )}
        </div>
      </div>
    </section>
  )
}
