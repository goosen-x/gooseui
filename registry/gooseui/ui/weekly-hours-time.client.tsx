"use client"

import * as React from "react"
import { cn } from "@/lib/utils"
import { Button } from "@/registry/gooseui/ui/button"
import { Input } from "@/registry/gooseui/ui/input"
import {
  Popover,
  PopoverAnchor,
  PopoverContent,
  PopoverTrigger,
} from "@/registry/gooseui/ui/popover"
import type { WeeklyHoursLabels } from "./weekly-hours"

export const TIME_PATTERN = "([01][0-9]|2[0-3]):[0-5][0-9]"
export const isTime = (value: string) =>
  new RegExp(`^${TIME_PATTERN}$`).test(value)

const STYLES = `
[data-slot=weekly-hours-time-list]{scrollbar-width:thin;scrollbar-color:var(--border) transparent;overscroll-behavior:contain}
[data-slot=weekly-hours-time-list]::-webkit-scrollbar{width:.3rem}
[data-slot=weekly-hours-time-list]::-webkit-scrollbar-thumb{background:var(--border);border-radius:1rem}
`

function TimeColumn({
  count,
  selected,
  label,
  unit,
  onSelect,
}: {
  count: number
  selected: string
  label: string
  unit: "hours" | "minutes"
  onSelect: (value: string) => void
}) {
  return (
    <div className="min-w-0 flex-1">
      <p className="px-2 pb-2 text-center text-xs font-medium text-foreground">
        {label}
      </p>
      <div
        role="listbox"
        aria-label={label}
        data-unit={unit}
        data-slot="weekly-hours-time-list"
        className="max-h-48 space-y-0.5 overflow-y-auto px-1"
        onKeyDown={(event) => {
          const options = Array.from(
            event.currentTarget.querySelectorAll<HTMLButtonElement>(
              '[role="option"]',
            ),
          )
          const index = options.indexOf(
            document.activeElement as HTMLButtonElement,
          )
          if (
            index < 0 ||
            !["ArrowUp", "ArrowDown", "Home", "End"].includes(event.key)
          )
            return
          event.preventDefault()
          const next =
            event.key === "Home"
              ? 0
              : event.key === "End"
                ? count - 1
                : (index + (event.key === "ArrowDown" ? 1 : -1) + count) % count
          onSelect(String(next).padStart(2, "0"))
          options[next]?.focus()
        }}
      >
        {Array.from({ length: count }, (_, index) => {
          const value = String(index).padStart(2, "0")
          return (
            <Button
              key={value}
              type="button"
              variant="ghost"
              size="sm"
              role="option"
              aria-selected={value === selected}
              tabIndex={value === selected ? 0 : -1}
              className={cn(
                "w-full tabular-nums hover:scale-100 active:scale-100",
                value === selected &&
                  "bg-accent text-accent-foreground font-semibold",
              )}
              onClick={() => onSelect(value)}
            >
              {value}
            </Button>
          )
        })}
      </div>
    </div>
  )
}

type WeeklyHoursTimeProps = Omit<
  React.ComponentProps<typeof Input>,
  "value" | "onChange" | "type"
> & {
  value: string
  onValueChange: (value: string) => void
  label: string
  labels?: WeeklyHoursLabels
  endDay?: string
}

export function WeeklyHoursTime({
  value,
  onValueChange,
  label,
  labels,
  disabled,
  readOnly,
  endDay,
  className,
  ...props
}: WeeklyHoursTimeProps) {
  const [open, setOpen] = React.useState(false)
  const panel = React.useRef<HTMLDivElement>(null)
  const id = `hours-${React.useId().replace(/[^a-zA-Z0-9_-]/g, "")}`
  const hour = isTime(value) ? value.slice(0, 2) : "00"
  const minute = isTime(value) ? value.slice(3, 5) : "00"
  const pickerLabel = `${label}: ${labels?.chooseTime ?? "Choose time"}`

  React.useEffect(() => {
    if (!open) return
    panel.current
      ?.querySelectorAll<HTMLElement>('[role="listbox"]')
      .forEach((list) => {
        const selected = list.querySelector<HTMLButtonElement>(
          '[aria-selected="true"]',
        )
        if (selected)
          list.scrollTop =
            selected.offsetTop -
            list.offsetTop -
            list.clientHeight / 2 +
            selected.offsetHeight / 2
      })
    panel.current
      ?.querySelector<HTMLElement>('[data-unit="hours"] [aria-selected="true"]')
      ?.focus({ preventScroll: true })
  }, [open])

  React.useEffect(() => {
    if (disabled || readOnly) setOpen(false)
  }, [disabled, readOnly])

  return (
    <Popover id={id} open={open} onOpenChange={setOpen}>
      <PopoverAnchor className="relative min-w-0">
        <Input
          {...props}
          type="text"
          role="combobox"
          aria-haspopup="dialog"
          aria-expanded={open}
          aria-controls={id}
          aria-label={label}
          value={value}
          disabled={disabled}
          readOnly={readOnly}
          data-end={endDay}
          pattern={TIME_PATTERN}
          maxLength={5}
          placeholder="HH:mm"
          autoComplete="off"
          spellCheck={false}
          className={cn("pe-8 tabular-nums", className)}
          onChange={(event) => onValueChange(event.target.value)}
          onKeyDown={(event) => {
            props.onKeyDown?.(event)
            if (
              !event.defaultPrevented &&
              !readOnly &&
              event.key === "ArrowDown"
            ) {
              event.preventDefault()
              setOpen(true)
            }
          }}
        />
        <PopoverTrigger asChild>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            disabled={disabled || readOnly}
            aria-label={pickerLabel}
            className="absolute end-0.5 top-1/2 size-7 -translate-y-1/2 hover:scale-100 active:scale-100"
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              className="size-3.5"
              aria-hidden="true"
            >
              <circle cx="12" cy="12" r="8" />
              <path
                d="M12 7v5l3 2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </Button>
        </PopoverTrigger>
      </PopoverAnchor>
      <PopoverContent
        ref={panel}
        aria-label={pickerLabel}
        align="start"
        focusOnOpen={false}
        className="w-44 p-2"
      >
        <style href="gooseui-weekly-hours-time" precedence="default">
          {STYLES}
        </style>
        {open && (
          <>
            <div className="flex divide-x py-1">
              <TimeColumn
                unit="hours"
                count={24}
                selected={hour}
                label={labels?.hours ?? "Hours"}
                onSelect={(next) => onValueChange(`${next}:${minute}`)}
              />
              <TimeColumn
                unit="minutes"
                count={60}
                selected={minute}
                label={labels?.minutes ?? "Minutes"}
                onSelect={(next) => onValueChange(`${hour}:${next}`)}
              />
            </div>
            <Button
              type="button"
              variant="secondary"
              size="sm"
              className="mt-2 w-full"
              onClick={() => setOpen(false)}
            >
              {labels?.done ?? "Done"}
            </Button>
          </>
        )}
      </PopoverContent>
    </Popover>
  )
}
