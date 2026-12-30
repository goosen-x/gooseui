"use client"

import { useState } from "react"
import type { Locale } from "@/i18n/routing"
import { cn } from "@/lib/utils"

const styles = [
  ["Line", "Линейные"],
  ["Soft", "Мягкие"],
  ["Cut", "Гранёные"],
  ["Duotone", "Двухтоновые"],
  ["Solid", "Залитые"],
] as const
const labels = [
  ["Home", "Главная"],
  ["Folder", "Папка"],
  ["Search", "Поиск"],
  ["Likes", "Нравится"],
  ["Chat", "Чат"],
  ["Saved", "Сохранённое"],
] as const

// Closed silhouettes double as the low-opacity layer in the two-tone study.
const line = [
  "M3 10 12 3 21 10V19Q21 21 19 21H15V14H9V21H5Q3 21 3 19Z",
  "M2 6Q2 4 4 4H9L12 7H20Q22 7 22 9V18Q22 20 20 20H4Q2 20 2 18Z",
  "M17 10A7 7 0 1 1 3 10A7 7 0 1 1 17 10Z",
  "M12 21C9 18 2 14 2 8.5A5.5 5.5 0 0 1 12 5.35A5.5 5.5 0 0 1 22 8.5C22 14 15 18 12 21Z",
  "M6 3H18Q22 3 22 7V14Q22 18 18 18H11L5 22V18Q2 17.5 2 14V7Q2 3 6 3Z",
  "M5 5Q5 3 7 3H17Q19 3 19 5V21L12 16.5 5 21Z",
]
const soft = [
  "M3 12Q3 9 6 7L9 4.5Q12 2 15 4.5L18 7Q21 9 21 12L20.5 17Q20 21 16 21H8Q4 21 3.5 17Z M10 16.5H14",
  "M2 10Q2 4 7 4Q9 4 11 6Q12 7 15 7H17Q22 7 22 12V14Q22 20 16 20H8Q2 20 2 14Z M15 15.5H17",
  "M18 10.5C18 20.5 3 20.5 3 10.5S18 .5 18 10.5Z M16 16 20.5 20.5",
  "M12 6C8 1 2.5 4 2.5 9.5C2.5 15 9 20.5 12 20.5S21.5 15 21.5 9.5C21.5 4 16 1 12 6Z",
  "M4 20.5 5 16C-1 8 6 3 12 3C18 3 21.5 6 21.5 11S18 19 12 19Q10 19 9 18.5Z M9 11H15",
  "M5 9Q5 3 11 3H13Q19 3 19 9V18Q19 22.5 15.5 20L12 17.5 8.5 20Q5 22.5 5 18Z M10 8H14",
]
const cut = [
  "M3 11 12 2 21 11V21H15V14H9V21H3Z",
  "M2 4H9L12 7H22V17L19 20H2Z M2 11H15",
  "M7 3H13L17 7V13L13 17H7L3 13V7Z M15 15 21 21",
  "M2 7 5 4H9L12 7 15 4H19L22 7V11L12 21 2 11Z",
  "M2 7 6 3H22V14L18 18H10L6 22V18H2Z M8 10H16",
  "M5 3H16L19 6V21L12 16 5 21Z M9 8H14",
]
const solid = [
  "M2.5 11Q2.5 9.5 4 8.5L10.5 3Q12 1.8 13.5 3L20 8.5Q21.5 9.5 21.5 11V18Q21.5 21 18.5 21H14.5V15.5A2.5 2.5 0 0 0 9.5 15.5V21H5.5Q2.5 21 2.5 18Z",
  line[1] + " M3.5 9H19Q20.5 9 20.5 10.5H5Q3.5 10.5 3.5 9Z",
  "M17 15 21.5 19.5A1.5 1.5 0 0 1 19.5 21.5L15 17A8.2 8.2 0 1 1 17 15Z M15 10.3A4.7 4.7 0 1 1 5.6 10.3A4.7 4.7 0 1 1 15 10.3Z",
  line[3],
  line[4] + " M7 10A1 1 0 0 1 8 9H16A1 1 0 0 1 16 11H8A1 1 0 0 1 7 10Z",
  line[5],
]
const accents = [
  "M9 10H15",
  "M2 10.5H22",
  "M15 15 21 21",
  "",
  "M8 10.5H16",
  "M9 8H15",
]
const sizes = { 16: "size-4", 24: "size-6", 32: "size-8" }

function Glyph({
  variant,
  index,
  size,
}: {
  variant: number
  index: number
  size: keyof typeof sizes
}) {
  const paths = [line, soft, cut, line, solid][variant]
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      className={sizes[size]}
      fill="none"
      stroke="currentColor"
      strokeWidth={[1.5, 2.25, 1.8, 1.75, 0][variant]}
      strokeLinecap={variant === 2 ? "square" : "round"}
      strokeLinejoin={variant === 2 ? "miter" : "round"}
    >
      <path
        d={paths[index]}
        fill={variant >= 3 ? "currentColor" : "none"}
        fillOpacity={variant === 3 ? 0.24 : 1}
        fillRule="evenodd"
      />
      {variant === 3 && accents[index] ? <path d={accents[index]} /> : null}
      {variant === 0 && index === 2 ? <path d={accents[2]} /> : null}
    </svg>
  )
}

export function IconStudies({
  locale,
  title,
}: {
  locale: Locale
  title: string
}) {
  const ru = locale === "ru"
  const [size, setSize] = useState<keyof typeof sizes>(24)
  const [selected, setSelected] = useState(0)
  return (
    <section className="space-y-4" aria-labelledby="studies">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 id="studies" className="text-2xl font-semibold tracking-tight">
          {title}
        </h2>
        <div
          role="group"
          aria-label={ru ? "Размер иконок" : "Icon size"}
          className="flex rounded-lg bg-muted p-1"
        >
          {([16, 24, 32] as const).map((n) => (
            <button
              type="button"
              className="cursor-pointer rounded-md px-3 py-1 text-sm tabular-nums text-muted-foreground transition-colors hover:text-foreground aria-pressed:bg-background aria-pressed:text-foreground aria-pressed:shadow-xs"
              key={n}
              aria-pressed={size === n}
              onClick={() => setSize(n)}
            >
              {n}
            </button>
          ))}
        </div>
      </div>
      <div className="divide-y overflow-hidden rounded-xl border bg-card">
        {styles.map(([name, title], i) => (
          <button
            type="button"
            key={name}
            onClick={() => setSelected(i)}
            aria-pressed={selected === i}
            className="grid w-full cursor-pointer items-center gap-3 px-4 py-4 text-left transition-colors hover:bg-muted/50 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring aria-pressed:bg-primary/5 sm:grid-cols-[10rem_1fr] sm:py-5"
          >
            <span className="flex items-center gap-3 text-sm font-medium">
              <span
                className={cn(
                  "font-mono text-xs",
                  selected === i ? "text-primary" : "text-muted-foreground",
                )}
              >
                0{i + 1}
              </span>
              {ru ? title : name}
              {selected === i && (
                <span className="size-1.5 rounded-full bg-primary" />
              )}
            </span>
            <span className="grid h-8 grid-cols-6 place-items-center">
              {labels.map(([key], j) => (
                <Glyph key={key} variant={i} size={size} index={j} />
              ))}
            </span>
          </button>
        ))}
      </div>
      <div
        className="flex flex-wrap items-center gap-x-6 gap-y-3 rounded-xl border bg-muted/25 p-4"
        aria-live="polite"
      >
        <span className="text-sm font-medium text-muted-foreground">
          {styles[selected][ru ? 1 : 0]}
        </span>
        {[0, 2, 4, 5].map((j) => (
          <span
            key={labels[j][0]}
            className="inline-flex items-center gap-2 text-sm"
          >
            <Glyph variant={selected} size={size} index={j} />
            {labels[j][ru ? 1 : 0]}
          </span>
        ))}
      </div>
    </section>
  )
}
