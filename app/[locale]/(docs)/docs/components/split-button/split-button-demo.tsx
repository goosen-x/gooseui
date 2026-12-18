"use client"

import { useLocale } from "next-intl"
import { useState } from "react"
import { customToast } from "@/lib/toast"
import { SplitButton } from "@/registry/gooseui/ui/split-button"

export function SplitButtonDemo({ variants = false }: { variants?: boolean }) {
  const ru = useLocale() === "ru"
  const [result, setResult] = useState("")
  const run = (message: string) => {
    setResult(message)
    customToast.success(message)
  }
  const actions = [
    {
      id: "draft",
      label: ru ? "Сохранить черновик" : "Save as draft",
      onSelect: () => run(ru ? "Черновик сохранён" : "Draft saved"),
    },
    {
      id: "copy",
      label: ru ? "Сохранить копию" : "Save a copy",
      onSelect: () => run(ru ? "Копия сохранена" : "Copy saved"),
    },
    { id: "archive", label: ru ? "Архивировать" : "Archive", disabled: true },
  ]
  return (
    <div className="flex w-full flex-col items-center gap-5 px-4">
      <div className="flex flex-wrap justify-center gap-4">
        <SplitButton
          actions={actions}
          menuLabel={ru ? "Другие варианты сохранения" : "More save options"}
          onClick={() => run(ru ? "Изменения сохранены" : "Changes saved")}
        >
          {ru ? "Сохранить изменения" : "Save changes"}
        </SplitButton>
        {variants && (
          <>
            <SplitButton
              variant="outline"
              size="sm"
              actions={actions}
              menuLabel={
                ru ? "Другие варианты экспорта" : "More export options"
              }
            >
              {ru ? "Экспорт" : "Export"}
            </SplitButton>
            <SplitButton
              disabled
              actions={actions}
              menuLabel={ru ? "Недоступные действия" : "Unavailable actions"}
            >
              {ru ? "Недоступно" : "Unavailable"}
            </SplitButton>
          </>
        )}
      </div>
      <p
        role="status"
        aria-live="polite"
        className="min-h-5 text-center text-sm text-muted-foreground"
      >
        {result}
      </p>
    </div>
  )
}
