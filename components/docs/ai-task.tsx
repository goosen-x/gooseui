"use client"

import { useLocale } from "next-intl"
import { useCopyToast } from "@/hooks/use-copy-toast"
import { CopyButton } from "@/registry/gooseui/ui/copy-button"

const formats = {
  html: "HTML + CSS",
  modules: "React + CSS Modules",
  tailwind: "React + Tailwind",
}

export function TaskCopyButton({ value }: { value: () => string }) {
  const ru = useLocale() === "ru"
  const toast = useCopyToast()
  return (
    <CopyButton
      data-ai-task=""
      variant="label"
      value={value}
      {...toast(ru ? "Задание для ИИ скопировано" : "AI task copied")}
      labels={{
        copy: ru ? "Скопировать задание для ИИ" : "Copy task for AI",
        copied: ru ? "Скопировано" : "Copied",
      }}
    />
  )
}

type Props = {
  slug: string
  format: keyof typeof formats
  source: string | (() => string)
  draft?: boolean
  docs?: string
}

export function ComponentTask({ slug, format, source, draft, docs }: Props) {
  const ru = useLocale() === "ru"
  function task() {
    const origin = draft ? window.location.origin : "https://gooseui.pro"
    const path = docs ?? window.location.pathname.replace(/^\/ru\//, "/")
    const entry = slug + (format === "modules" ? "-css" : "")
    const install = `npx shadcn@latest add ${origin}/${draft ? "r-drafts" : "r"}/${entry}.json`
    const example = typeof source === "function" ? source() : source
    const target = `GooseUI ${slug} (${formats[format]})`
    return [
      ru
        ? `Добавь ${target} в мой проект. Изучи структуру проекта и адаптируй пример к существующим данным, стилям и теме. Если место вставки неясно, уточни его у меня.`
        : `Integrate ${target} into my project. Inspect the project and adapt the example to the existing data, styles and theme. Ask me where it belongs if the placement is unclear.`,
      origin + path,
      format === "html"
        ? ru
          ? "Используй разметку и CSS из примера без фреймворков и сборки. Если есть JavaScript, подключи его один раз после разметки. Ограничь стили областью компонента."
          : "Use the supplied HTML and CSS without a framework or build step. Include any vanilla JS once after the markup. Scope styles to the component."
        : [
            ru
              ? "Проверь, установлен ли компонент. При необходимости добавь его командой ниже. Сохрани локальные правки и проверь пути импортов."
              : "Check whether the component is installed. If needed, add it with the command below. Preserve local changes and verify import paths.",
            install,
          ].join("\n"),
      ru
        ? "Сохрани поведение примера и доступность с клавиатуры. Проверь на узком и широком экране, запусти доступные проверки проекта и сообщи, что изменил."
        : "Preserve the example’s behavior and keyboard accessibility. Verify narrow and wide layouts, run the available project checks and summarize your changes.",
      format === "html" ? example : `\`\`\`tsx\n${example}\n\`\`\``,
    ].join("\n\n")
  }
  return (
    <div className="flex flex-wrap items-center justify-between gap-2">
      <span className="text-sm text-muted-foreground">{formats[format]}</span>
      <TaskCopyButton key={slug + format} value={task} />
    </div>
  )
}
