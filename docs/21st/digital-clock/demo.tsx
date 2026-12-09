"use client"

import * as React from "react"
import { cn } from "@/lib/utils"
import { DigitalClock } from "./digital-clock"

const ZONES = [
  { id: "local", label: "Local", timeZone: undefined },
  { id: "tokyo", label: "Tokyo", timeZone: "Asia/Tokyo" },
  { id: "london", label: "London", timeZone: "Europe/London" },
  { id: "ny", label: "New York", timeZone: "America/New_York" },
] as const

function Segmented<T extends string>({
  label,
  value,
  options,
  onChange,
}: {
  label: string
  value: T
  options: { id: T; label: string }[]
  onChange: (id: T) => void
}) {
  return (
    <div
      role="radiogroup"
      aria-label={label}
      className="inline-flex rounded-lg border border-border bg-muted/60 p-1"
    >
      {options.map((o) => (
        <button
          key={o.id}
          type="button"
          role="radio"
          aria-checked={value === o.id}
          onClick={() => onChange(o.id)}
          className={cn(
            "cursor-pointer rounded-md px-3 py-1.5 text-sm font-medium transition-colors",
            "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
            value === o.id
              ? "bg-background text-foreground shadow-sm"
              : "text-muted-foreground hover:text-foreground active:bg-background/60",
          )}
        >
          {o.label}
        </button>
      ))}
    </div>
  )
}

export default function DigitalClockDemo() {
  const [zone, setZone] = React.useState<(typeof ZONES)[number]["id"]>("local")
  const [format, setFormat] = React.useState<"24" | "12">("24")
  const current = ZONES.find((z) => z.id === zone) ?? ZONES[0]

  return (
    <div className="flex min-h-[480px] w-full items-center justify-center bg-background p-4 sm:p-8">
      <div className="flex w-full max-w-5xl flex-col items-center gap-10 rounded-2xl border border-border bg-card px-4 py-10 shadow-sm sm:px-12 sm:py-14">
        <div className="flex w-full items-center justify-between gap-4 text-sm">
          <span className="font-medium text-foreground">World clock</span>
          <span className="flex items-center gap-2 text-muted-foreground">
            <span className="size-2 rounded-full bg-primary motion-safe:animate-pulse" />
            {current.label}
          </span>
        </div>

        <DigitalClock
          timeZone={current.timeZone}
          use24Hour={format === "24"}
          label={`Time in ${current.label}`}
          className="text-[clamp(2.75rem,14vw,11rem)]"
        />

        <div className="flex w-full flex-wrap items-center justify-center gap-3">
          <Segmented
            label="City"
            value={zone}
            options={ZONES.map(({ id, label }) => ({ id, label }))}
            onChange={setZone}
          />
          <Segmented
            label="Hour format"
            value={format}
            options={[
              { id: "24", label: "24h" },
              { id: "12", label: "12h" },
            ]}
            onChange={setFormat}
          />
        </div>
      </div>
    </div>
  )
}
