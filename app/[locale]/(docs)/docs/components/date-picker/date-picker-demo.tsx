"use client"

import * as React from "react"
import type { Locale } from "@/i18n/routing"
import { Button } from "@/registry/gooseui/ui/button"
import type { CalendarRange } from "@/registry/gooseui/ui/calendar"
import {
  DatePicker,
  type DatePickerLabels,
} from "@/registry/gooseui/ui/date-picker"
import { Label } from "@/registry/gooseui/ui/label"

const ruLabels: DatePickerLabels = {
  placeholder: "Выберите дату",
  rangePlaceholder: "Выберите период",
  clear: "Очистить дату",
  clearRange: "Очистить период",
  calendar: "Выбор даты",
  previousMonth: "Предыдущий месяц",
  nextMonth: "Следующий месяц",
  unavailableRange: "В этом периоде есть недоступный день.",
}

export function DatePickerDemo({ locale }: { locale: Locale }) {
  const [value, setValue] = React.useState<string | null>(null)
  const id = React.useId()
  const [saved, setSaved] = React.useState("")
  const ru = locale === "ru"
  return (
    <form
      className="w-full max-w-sm space-y-4"
      onSubmit={(event) => {
        event.preventDefault()
        setSaved(
          String(
            new FormData(event.currentTarget).get("appointment") ||
              (ru ? "Не выбрана" : "Not selected"),
          ),
        )
      }}
    >
      <div className="space-y-2">
        <Label htmlFor={id}>{ru ? "Дата встречи" : "Appointment date"}</Label>
        <DatePicker
          id={id}
          name="appointment"
          value={value}
          onValueChange={setValue}
          defaultMonth="2026-12"
          minDate="2026-12-01"
          locale={ru ? "ru-RU" : "en-US"}
          labels={ru ? ruLabels : undefined}
          weekStartsOn={ru ? 1 : 0}
          clearable
          className="w-full"
        />
      </div>
      <p className="text-sm text-muted-foreground">
        {ru ? "Значение формы: " : "Form value: "}
        <code>{value || "—"}</code>
      </p>
      <Button type="submit" variant="outline">
        {ru ? "Прочитать форму" : "Read form"}
      </Button>
      <p role="status" className="text-sm">
        {saved && `${ru ? "Получено" : "Received"}: ${saved}`}
      </p>
    </form>
  )
}

export function DatePickerRangeDemo({ locale }: { locale: Locale }) {
  const [value, setValue] = React.useState<CalendarRange>({
    from: "2026-12-10",
    to: "2026-12-16",
  })
  const id = React.useId()
  const ru = locale === "ru"
  return (
    <div className="w-full max-w-sm space-y-3">
      <Label htmlFor={id}>{ru ? "Период отчёта" : "Report period"}</Label>
      <DatePicker
        id={id}
        mode="range"
        name="period"
        value={value}
        onValueChange={setValue}
        defaultMonth="2026-12"
        disabledDates={["2026-12-25"]}
        locale={ru ? "ru-RU" : "en-US"}
        labels={ru ? ruLabels : undefined}
        weekStartsOn={1}
        clearable
        className="w-full"
      />
      <p className="text-sm text-muted-foreground">
        {ru
          ? "25 декабря недоступно. Сначала выберите начало, затем конец периода."
          : "December 25 is unavailable. Select the start, then the end of the range."}
      </p>
      <output className="block text-sm tabular-nums">
        {value.from || "—"} → {value.to || "—"}
      </output>
    </div>
  )
}
