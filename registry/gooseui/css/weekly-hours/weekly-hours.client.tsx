"use client"

import * as React from "react"
import type { DayHours, WeekDay, WeeklyHoursProps } from "./weekly-hours"
import styles from "./weekly-hours.module.css"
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
      className={[styles.root, className].filter(Boolean).join(" ")}
    >
      <legend className={styles.legend}>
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
      <div className={styles.days}>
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
            <div key={item.day} className={styles.day}>
              <div className={styles.dayHeader}>
                <input
                  type="checkbox"
                  role="switch"
                  className={styles.toggle}
                  id={`${id}-${item.day}`}
                  checked={item.enabled}
                  disabled={locked}
                  onChange={(event) =>
                    update(item.day, { enabled: event.target.checked })
                  }
                />
                <div className={styles.dayText}>
                  <label htmlFor={`${id}-${item.day}`} className={styles.label}>
                    {day}
                  </label>
                  {!item.enabled && (
                    <span className={styles.closed}>
                      {labels?.closed ?? "Closed"}
                    </span>
                  )}
                </div>
              </div>
              <div className={styles.range}>
                <WeeklyHoursTime
                  label={opening}
                  labels={labels}
                  value={item.start}
                  required={item.enabled}
                  disabled={disabled || !item.enabled}
                  readOnly={readOnly}
                  onValueChange={(start) => update(item.day, { start })}
                />
                <span aria-hidden="true" className={styles.dash}>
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
                  <p id={`${id}-${item.day}-error`} className={styles.error}>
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
