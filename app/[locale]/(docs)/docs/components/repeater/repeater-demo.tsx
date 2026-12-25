"use client"

import * as React from "react"
import { Field, FieldLabel } from "@/registry/gooseui/ui/field"
import { Input } from "@/registry/gooseui/ui/input"
import { Repeater, type RepeaterLabels } from "@/registry/gooseui/ui/repeater"

type Source = { title: string; url: string; price: string }

const ruLabels: RepeaterLabels = {
  add: "Добавить",
  empty: "Пока пусто",
  row: "Источник {index}",
  moveUp: "Поднять: {row}",
  moveDown: "Опустить: {row}",
  remove: "Удалить: {row}",
  moved: "Теперь на месте {index}",
  added: "Добавлена строка {index}",
  removed: "Удалена строка {index}",
  invalid: "есть ошибки",
}

const texts = {
  en: {
    title: "Title",
    url: "Address",
    price: "Price",
    rows: [
      {
        title: "Spring auction",
        url: "https://example.com/spring",
        price: "$1,250",
      },
      {
        title: "Price guide",
        url: "https://example.com/guide",
        price: "$1,400",
      },
    ],
  },
  ru: {
    title: "Название",
    url: "Адрес",
    price: "Цена",
    rows: [
      {
        title: "Весенний аукцион",
        url: "https://example.com/spring",
        price: "125 000 ₽",
      },
      {
        title: "Каталог цен",
        url: "https://example.com/guide",
        price: "140 000 ₽",
      },
    ],
  },
}

export function RepeaterDemo({
  ru,
  check = false,
  disabled,
}: {
  ru: boolean
  /** Mark rows without a title */
  check?: boolean
  disabled?: boolean
}) {
  const t = ru ? texts.ru : texts.en
  const id = React.useId()
  const [rows, setRows] = React.useState<Source[]>(() =>
    check ? [t.rows[0], { ...t.rows[1], title: "" }] : t.rows,
  )
  const change = (index: number, part: Partial<Source>) =>
    setRows(rows.map((row, i) => (i === index ? { ...row, ...part } : row)))
  return (
    <Repeater
      className="w-full max-w-lg"
      rows={rows}
      onRowsChange={setRows}
      newRow={() => ({ title: "", url: "", price: "" })}
      rowTitle={(row) => row.title}
      rowSummary={(row) => row.price}
      invalidRows={
        check ? rows.flatMap((row, i) => (row.title ? [] : [i])) : undefined
      }
      maxRows={5}
      disabled={disabled}
      labels={ru ? ruLabels : undefined}
    >
      {(row, index) => (
        <div className="grid gap-4 sm:grid-cols-2">
          {(["title", "price", "url"] as const).map((name) => (
            <Field key={name} className="last:col-span-full">
              <FieldLabel htmlFor={`${id}-${index}-${name}`}>
                {t[name]}
              </FieldLabel>
              <Input
                id={`${id}-${index}-${name}`}
                value={row[name]}
                disabled={disabled}
                aria-invalid={
                  (check && name === "title" && !row.title) || undefined
                }
                onChange={(event) =>
                  change(index, { [name]: event.target.value })
                }
              />
            </Field>
          ))}
        </div>
      )}
    </Repeater>
  )
}
