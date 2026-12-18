"use client"

import { useLocale } from "next-intl"
import { useState } from "react"
import { customToast } from "@/lib/toast"
import { Button } from "@/registry/gooseui/ui/button"
import {
  type DayHours,
  WeeklyHours,
  type WeeklyHoursLabels,
} from "@/registry/gooseui/ui/weekly-hours"

export function WeeklyHoursDemo({
  controlled = false,
}: {
  controlled?: boolean
}) {
  const ru = useLocale() === "ru"
  const [result, setResult] = useState("")
  const [value, setValue] = useState<DayHours[]>([])
  const labels: WeeklyHoursLabels | undefined = ru
    ? {
        legend: "Часы работы",
        chooseTime: "Выбрать время",
        hours: "Часы",
        minutes: "Минуты",
        done: "Готово",
        opening: "начало работы",
        closing: "окончание работы",
        closed: "Закрыто",
        invalidRange: "Время окончания должно быть позже времени начала.",
        days: {
          monday: "Понедельник",
          tuesday: "Вторник",
          wednesday: "Среда",
          thursday: "Четверг",
          friday: "Пятница",
          saturday: "Суббота",
          sunday: "Воскресенье",
        },
      }
    : undefined
  return (
    <form
      className="w-full max-w-xl space-y-4 px-4"
      onSubmit={(event) => {
        event.preventDefault()
        const message = ru ? "Расписание сохранено" : "Hours saved"
        setResult(message)
        customToast.success(message)
      }}
      onReset={() => {
        setResult("")
        if (controlled) setValue([])
      }}
    >
      <WeeklyHours
        name="hours"
        labels={labels}
        {...(controlled ? { value, onValueChange: setValue } : {})}
      />
      <div className="flex flex-wrap items-center gap-2">
        <Button type="submit">
          {ru ? "Сохранить расписание" : "Save hours"}
        </Button>
        <Button type="reset" variant="outline">
          {ru ? "Сбросить" : "Reset"}
        </Button>
      </div>
      <p
        role="status"
        aria-live="polite"
        className="min-h-5 text-sm text-muted-foreground"
      >
        {result}
      </p>
      {controlled && (
        <pre
          className="max-h-48 overflow-auto rounded-lg bg-muted p-3 text-xs"
          tabIndex={0}
          aria-label={ru ? "Текущее значение" : "Current value"}
        >
          {JSON.stringify(value, null, 2)}
        </pre>
      )}
    </form>
  )
}
