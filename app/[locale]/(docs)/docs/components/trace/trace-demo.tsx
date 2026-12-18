"use client"

import { useEffect, useState } from "react"
import { Button } from "@/registry/gooseui/ui/button"
import {
  Trace,
  TraceContent,
  TraceDescription,
  TraceItem,
  TraceTitle,
  TraceTrigger,
} from "@/registry/gooseui/ui/trace"

export function TraceDemo({ locale = "en" }: { locale?: string }) {
  const ru = locale === "ru"
  const [status, setStatus] = useState<"error" | "running" | "success">("error")
  useEffect(() => {
    if (status !== "running") return
    const timer = setTimeout(() => setStatus("success"), 1200)
    return () => clearTimeout(timer)
  }, [status])

  const statusText = {
    error: ru
      ? "Ошибка · превышено время ожидания"
      : "Error · request timed out",
    running: ru ? "Выполняется · повтор запроса" : "Running · retrying request",
    success: ru ? "Успешно · источник доступен" : "Success · source available",
  }
  const resultText = {
    error: ru
      ? "Сервер не ответил за 30 секунд."
      : "The server did not respond within 30 seconds.",
    running: ru ? "Ждём ответ от сервера." : "Waiting for the server.",
    success: ru ? "Источник загружен." : "Source loaded.",
  }

  return (
    <Trace className="w-full max-w-xl">
      <TraceItem status="success">
        <TraceTrigger>
          <TraceTitle>{ru ? "Прочитать файл" : "Read file"}</TraceTitle>
          <TraceDescription>
            {ru ? "Успешно · 42 строки" : "Success · 42 lines"}
          </TraceDescription>
        </TraceTrigger>
        <TraceContent>
          <pre className="rounded-md bg-muted p-3 text-xs">
            {'{\n  "file": "design.json",\n  "lines": 42\n}'}
          </pre>
        </TraceContent>
      </TraceItem>
      <TraceItem status={status} open>
        <TraceTrigger>
          <TraceTitle>{ru ? "Получить источник" : "Fetch source"}</TraceTitle>
          <TraceDescription aria-live="polite">
            {statusText[status]}
          </TraceDescription>
        </TraceTrigger>
        <TraceContent>
          <p className="mb-3">{resultText[status]}</p>
          <Button
            variant="outline"
            type="button"
            className="cursor-pointer rounded-md border px-3 py-1 text-xs hover:bg-accent disabled:cursor-not-allowed disabled:opacity-50"
            disabled={status !== "error"}
            onClick={() => setStatus("running")}
          >
            {ru ? "Повторить запрос" : "Retry request"}
          </Button>
        </TraceContent>
      </TraceItem>
      <TraceItem status="pending">
        <TraceTrigger>
          <TraceTitle>{ru ? "Собрать отчёт" : "Prepare report"}</TraceTitle>
          <TraceDescription>
            {ru ? "Ожидает источники" : "Pending sources"}
          </TraceDescription>
        </TraceTrigger>
        <TraceContent>
          {ru
            ? "Начнётся после загрузки всех источников."
            : "Starts when all sources are available."}
        </TraceContent>
      </TraceItem>
    </Trace>
  )
}
