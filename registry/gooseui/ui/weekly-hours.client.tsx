"use client"

import * as React from "react"
import { cn } from "@/lib/utils"
import { Switch } from "@/registry/gooseui/ui/switch"
import type { DayHours, WeekDay, WeeklyHoursProps } from "./weekly-hours"
import { isTime, WeeklyHoursTime } from "./weekly-hours-time.client"

const days: WeekDay[] = [
  "monday",
  "tuesday",
  "wednesday",
  "thursday",
  "friday",
  "saturday",
  "sunday",
]
const dayNames: Record<WeekDay, string> = {
  monday: "Monday",
  tuesday: "Tuesday",
  wednesday: "Wednesday",
  thursday: "Thursday",
  friday: "Friday",
  saturday: "Saturday",
  sunday: "Sunday",
}
const initialWeek = (value?: DayHours[]): DayHours[] =>
  days.map((day, index) => ({
    day,
    enabled: index < 5,
    start: "09:00",
    end: "17:00",
    ...value?.find((item) => item.day === day),
  }))

export function WeeklyHoursEditor({
  value,
  defaultValue,
  onValueChange,
  name,
  labels,
  disabled,
  readOnly = false,
  className,
  children,
  ...props
}: WeeklyHoursProps) {
  const initial = React.useRef(initialWeek(defaultValue))
  const [internal, setInternal] = React.useState(initial.current)
  const week = value === undefined ? internal : initialWeek(value)
  const fieldset = React.useRef<HTMLFieldSetElement>(null)
  const id = React.useId()
  const locked = disabled || readOnly
  const update = (day: WeekDay, patch: Partial<DayHours>) => {
    if (locked) return
    const next = week.map((item) =>
      item.day === day ? { ...item, ...patch } : item,
    )
    if (value === undefined) setInternal(next)
    onValueChange?.(next)
  }

  React.useEffect(() => {
    const form = fieldset.current?.form
    const reset = (event: Event) => {
      queueMicrotask(() => {
        if (!event.defaultPrevented && value === undefined)
          setInternal(initial.current)
      })
    }
    form?.addEventListener("reset", reset)
    return () => form?.removeEventListener("reset", reset)
  }, [value])

  React.useEffect(() => {
    fieldset.current
      ?.querySelectorAll<HTMLInputElement>("input[data-end]")
      .forEach((input) => {
        const item = week.find((day) => day.day === input.dataset.end)
        input.setCustomValidity(
          item?.enabled &&
            isTime(item.start) &&
            isTime(item.end) &&
            item.start >= item.end
            ? (labels?.invalidRange ??
                "Closing time must be after opening time.")
            : "",
        )
      })
  }, [week, labels?.invalidRange])

  return (
    <fieldset
      {...props}
      ref={fieldset}
      disabled={disabled}
      data-slot="weekly-hours"
      className={cn(
        "w-full min-w-0 rounded-xl border bg-card p-4 text-card-foreground sm:p-6",
        className,
      )}
    >
      <legend className="px-2 text-sm font-semibold">
        {labels?.legend ?? "Opening hours"}
      </legend>
      {name && (
        <input
          type="hidden"
          name={name}
          value={JSON.stringify(week)}
          disabled={disabled}
        />
      )}
      <div className="divide-y">
        {week.map((item) => {
          const day = labels?.days?.[item.day] ?? dayNames[item.day]
          const invalid =
            item.enabled &&
            isTime(item.start) &&
            isTime(item.end) &&
            item.start >= item.end
          const opening = `${day} ${labels?.opening ?? "opening time"}`
          const closing = `${day} ${labels?.closing ?? "closing time"}`
          return (
            <div
              key={item.day}
              className="flex flex-wrap items-start gap-x-4 gap-y-2 py-3 first:pt-0 last:pb-0"
            >
              <div className="flex min-h-9 w-40 max-w-full shrink-0 items-center gap-3">
                <Switch
                  id={`${id}-${item.day}`}
                  checked={item.enabled}
                  disabled={locked}
                  onChange={(event) =>
                    update(item.day, { enabled: event.target.checked })
                  }
                />
                <div className="grid min-w-0 wrap-anywhere">
                  <label
                    htmlFor={`${id}-${item.day}`}
                    className="cursor-pointer text-sm font-medium"
                  >
                    {day}
                  </label>
                  {!item.enabled && (
                    <span className="text-xs text-muted-foreground">
                      {labels?.closed ?? "Closed"}
                    </span>
                  )}
                </div>
              </div>
              <div className="grid min-w-0 flex-[1_1_12rem] grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-2">
                <WeeklyHoursTime
                  label={opening}
                  labels={labels}
                  value={item.start}
                  required={item.enabled}
                  disabled={disabled || !item.enabled}
                  readOnly={readOnly}
                  onValueChange={(start) => update(item.day, { start })}
                />
                <span aria-hidden="true" className="text-muted-foreground">
                  –
                </span>
                <WeeklyHoursTime
                  label={closing}
                  labels={labels}
                  value={item.end}
                  endDay={item.day}
                  aria-invalid={invalid || undefined}
                  aria-describedby={
                    invalid ? `${id}-${item.day}-error` : undefined
                  }
                  required={item.enabled}
                  disabled={disabled || !item.enabled}
                  readOnly={readOnly}
                  onValueChange={(end) => update(item.day, { end })}
                />
                {invalid && (
                  <p
                    id={`${id}-${item.day}-error`}
                    className="col-span-full text-xs text-destructive"
                  >
                    {labels?.invalidRange ??
                      "Closing time must be after opening time."}
                  </p>
                )}
              </div>
            </div>
          )
        })}
      </div>
      {children}
    </fieldset>
  )
}
