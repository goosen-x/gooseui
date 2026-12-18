"use client"

import * as React from "react"
import { cn } from "@/lib/utils"
import { Button } from "@/registry/gooseui/ui/button"
import { Calendar, type CalendarRange } from "@/registry/gooseui/ui/calendar"
import {
  formatISODate,
  isISODate,
} from "@/registry/gooseui/ui/date-picker-utils"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/registry/gooseui/ui/popover"

export type DatePickerLabels = {
  placeholder: string
  rangePlaceholder: string
  clear: string
  clearRange: string
  calendar: string
  previousMonth: string
  nextMonth: string
  unavailableRange: string
}

const DEFAULT_LABELS: DatePickerLabels = {
  placeholder: "Pick a date",
  rangePlaceholder: "Pick a date range",
  clear: "Clear date",
  clearRange: "Clear date range",
  calendar: "Choose date",
  previousMonth: "Previous month",
  nextMonth: "Next month",
  unavailableRange: "This range includes an unavailable date.",
}

type DatePickerBase = Omit<
  React.ComponentProps<"button">,
  "value" | "defaultValue" | "onChange" | "children" | "name"
> & {
  /** Form key; range mode uses `${name}-from` and `${name}-to`. */
  name?: string
  locale?: string
  /** Initial calendar month, YYYY-MM. */
  defaultMonth?: string
  minDate?: string
  maxDate?: string
  disabledDates?: string[]
  weekStartsOn?: 0 | 1 | 2 | 3 | 4 | 5 | 6
  labels?: Partial<DatePickerLabels>
  /** Show a separate clear button once a value is selected. */
  clearable?: boolean
}

export type DatePickerProps = DatePickerBase &
  (
    | {
        mode?: "single"
        value?: string | null
        defaultValue?: string | null
        onValueChange?: (value: string | null) => void
      }
    | {
        mode: "range"
        value?: CalendarRange
        defaultValue?: CalendarRange
        onValueChange?: (value: CalendarRange) => void
      }
  )

/** A calendar popover with timezone-independent ISO values and form fields. */
export function DatePicker({
  mode = "single",
  value,
  defaultValue,
  onValueChange,
  name,
  locale = "en-US",
  defaultMonth,
  minDate,
  maxDate,
  disabledDates = [],
  weekStartsOn,
  labels,
  clearable = false,
  disabled,
  className,
  ...props
}: DatePickerProps) {
  const t = { ...DEFAULT_LABELS, ...labels }
  const [inner, setInner] = React.useState<string | null | CalendarRange>(
    defaultValue ?? (mode === "range" ? {} : null),
  )
  const [open, setOpen] = React.useState(false)
  const [error, setError] = React.useState("")
  React.useEffect(() => {
    if (disabled) setOpen(false)
  }, [disabled])
  const raw = value === undefined ? inner : value
  const allowed = (date: unknown): date is string =>
    isISODate(date) &&
    (!isISODate(minDate) || date >= minDate) &&
    (!isISODate(maxDate) || date <= maxDate) &&
    !disabledDates.includes(date)
  const range = typeof raw === "object" && raw ? raw : {}
  const from = mode === "range" ? range.from : raw
  const candidateStart = allowed(from) ? from : undefined
  const candidateEnd =
    mode === "range" &&
    candidateStart &&
    allowed(range.to) &&
    range.to >= candidateStart
      ? range.to
      : undefined
  const invalidRange =
    mode === "range" &&
    range.to !== undefined &&
    (!candidateStart ||
      !candidateEnd ||
      disabledDates.some(
        (date) =>
          isISODate(date) && date >= candidateStart && date <= candidateEnd,
      ))
  const start = invalidRange ? undefined : candidateStart
  const end = invalidRange ? undefined : candidateEnd
  const current = mode === "range" ? { from: start, to: end } : (start ?? null)
  const selected = Boolean(start)
  const label = start
    ? formatISODate(start, locale) +
      (end ? ` – ${formatISODate(end, locale)}` : "")
    : mode === "range"
      ? t.rangePlaceholder
      : t.placeholder

  const commit = (next: string | null | CalendarRange) => {
    if (disabled) return
    if (typeof next === "string" && !allowed(next)) return
    if (typeof next === "object" && next?.from && next.to) {
      if (
        disabledDates.some(
          (date) => isISODate(date) && date >= next.from! && date <= next.to!,
        )
      ) {
        setError(t.unavailableRange)
        return
      }
    }
    setError("")
    if (value === undefined) setInner(next)
    if (mode === "range")
      (onValueChange as ((value: CalendarRange) => void) | undefined)?.(
        (next as CalendarRange) ?? {},
      )
    else
      (onValueChange as ((value: string | null) => void) | undefined)?.(
        next as string | null,
      )
    if (mode === "single" || (typeof next === "object" && next?.to))
      setOpen(false)
  }

  return (
    <div
      data-slot="date-picker"
      className={cn("inline-flex max-w-full items-center gap-1", className)}
    >
      <Popover open={!disabled && open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <Button
            {...props}
            type="button"
            variant="outline"
            disabled={disabled}
            data-date-picker-trigger=""
            className={cn(
              "min-w-0 flex-1 shrink justify-start gap-2 text-start font-normal hover:scale-100 active:scale-100",
              !selected && "text-muted-foreground",
            )}
          >
            <svg
              aria-hidden="true"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              className="size-4 shrink-0"
            >
              <rect x="3" y="5" width="18" height="16" rx="2" />
              <path d="M16 3v4M8 3v4M3 11h18" />
            </svg>
            <span className="truncate">{label}</span>
          </Button>
        </PopoverTrigger>
        <PopoverContent
          align="start"
          aria-label={t.calendar}
          className="w-auto max-w-[calc(100dvw-2rem)] p-2"
        >
          <Calendar
            key={open ? "open" : "closed"}
            className="rounded-none border-0 bg-transparent shadow-none"
            {...(mode === "range"
              ? {
                  mode: "range",
                  value: current as CalendarRange,
                  onValueChange: commit,
                }
              : {
                  mode: "single",
                  value: current as string | null,
                  onValueChange: commit,
                })}
            defaultMonth={
              defaultMonth && /^\d{4}-(0[1-9]|1[0-2])$/.test(defaultMonth)
                ? defaultMonth
                : undefined
            }
            minDate={isISODate(minDate) ? minDate : undefined}
            maxDate={isISODate(maxDate) ? maxDate : undefined}
            disabledDates={disabledDates}
            locale={locale}
            weekStartsOn={weekStartsOn}
            labels={{ previousMonth: t.previousMonth, nextMonth: t.nextMonth }}
          />
          {(error || invalidRange) && (
            <p
              role="alert"
              className="max-w-72 px-2 pb-2 text-sm text-destructive"
            >
              {error || t.unavailableRange}
            </p>
          )}
        </PopoverContent>
      </Popover>
      {clearable && selected && (
        <Button
          type="button"
          variant="ghost"
          size="icon"
          disabled={disabled}
          aria-label={mode === "range" ? t.clearRange : t.clear}
          onClick={() => {
            commit(mode === "range" ? {} : null)
            setOpen(false)
          }}
        >
          <svg
            aria-hidden="true"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            className="size-4"
          >
            <path d="m6 6 12 12M18 6 6 18" />
          </svg>
        </Button>
      )}
      {name &&
        (mode === "range" ? (
          <>
            <input
              type="hidden"
              name={`${name}-from`}
              form={props.form}
              value={start ?? ""}
              disabled={disabled}
            />
            <input
              type="hidden"
              name={`${name}-to`}
              form={props.form}
              value={end ?? ""}
              disabled={disabled}
            />
          </>
        ) : (
          <input
            type="hidden"
            name={name}
            form={props.form}
            value={start ?? ""}
            disabled={disabled}
          />
        ))}
    </div>
  )
}
