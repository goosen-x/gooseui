"use client"

import * as React from "react"
import { Calendar, type CalendarRange } from "@/registry/gooseui/ui/calendar"

export function SingleDemo({
  locale,
  prompt,
}: {
  locale: string
  prompt: string
}) {
  const [value, setValue] = React.useState<string | null>("2026-12-15")
  return (
    <div className="space-y-3">
      <Calendar
        value={value}
        onValueChange={setValue}
        locale={locale}
        defaultMonth="2026-12"
      />
      <p className="text-center text-sm text-muted-foreground">
        {value ?? prompt}
      </p>
    </div>
  )
}

export function RangeDemo({
  locale,
  prompt,
}: {
  locale: string
  prompt: string
}) {
  const [range, setRange] = React.useState<CalendarRange>({
    from: "2026-12-10",
    to: "2026-12-17",
  })
  return (
    <div className="space-y-3">
      <Calendar
        mode="range"
        value={range}
        onValueChange={setRange}
        locale={locale}
        weekStartsOn={1}
        defaultMonth="2026-12"
      />
      <p className="text-center text-sm text-muted-foreground">
        {range.from ? `${range.from} - ${range.to ?? "..."}` : prompt}
      </p>
    </div>
  )
}

export function LimitsDemo({ locale }: { locale: string }) {
  return (
    <Calendar
      locale={locale}
      defaultMonth="2026-12"
      defaultValue="2026-12-16"
      minDate="2026-12-08"
      maxDate="2027-01-20"
      disabledDates={["2026-12-24", "2026-12-25", "2026-12-31"]}
    />
  )
}
