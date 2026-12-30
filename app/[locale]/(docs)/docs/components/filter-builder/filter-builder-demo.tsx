"use client"

import * as React from "react"
import {
  FilterBuilder,
  type FilterBuilderLabels,
  type FilterCondition,
  type FilterField,
} from "@/registry/gooseui/ui/filter-builder"

const ruLabels: FilterBuilderLabels = {
  where: "Где",
  and: "и",
  or: "или",
  field: "Поле",
  operator: "Условие",
  value: "Значение",
  addCondition: "Условие",
  addGroup: "Или другая группа",
  remove: "Убрать условие",
  yes: "Да",
  no: "Нет",
  choose: "Выберите…",
  empty: "Похожего пока нет",
  operators: {
    is: "равно",
    is_not: "не равно",
    contains: "содержит",
    not_contains: "не содержит",
    gt: "больше",
    gte: "не меньше",
    lt: "меньше",
    lte: "не больше",
    known: "заполнено",
    unknown: "пусто",
  },
  dateOperators: {
    gt: "позже",
    gte: "не раньше",
    lt: "раньше",
    lte: "не позже",
  },
}

const fields = (ru: boolean): FilterField[] => [
  {
    path: "title",
    label: ru ? "Название" : "Title",
    type: "text",
    operators: ["contains", "not_contains", "is", "known", "unknown"],
  },
  {
    path: "country",
    label: ru ? "Страна" : "Country",
    type: "text",
    operators: ["is", "is_not", "known", "unknown"],
    suggestions: ru
      ? ["Италия", "Испания", "Португалия", "Франция"]
      : ["France", "Italy", "Portugal", "Spain"],
  },
  {
    path: "price",
    label: ru ? "Цена" : "Price",
    type: "number",
    operators: ["gte", "lte", "is", "known", "unknown"],
  },
  {
    path: "added",
    label: ru ? "Добавлено" : "Added",
    type: "date",
    operators: ["gte", "lte", "known", "unknown"],
  },
  {
    path: "status",
    label: ru ? "Состояние" : "Status",
    type: "select",
    operators: ["is", "is_not"],
    options: [
      { value: "draft", label: ru ? "Черновик" : "Draft" },
      { value: "published", label: ru ? "Опубликовано" : "Published" },
      { value: "sold", label: ru ? "Продано" : "Sold" },
    ],
  },
  {
    path: "featured",
    label: ru ? "На главной" : "Featured",
    type: "checkbox",
    operators: ["is"],
  },
]

export function FilterBuilderDemo({
  ru,
  check = false,
}: {
  ru: boolean
  /** Start with a condition that has no value and explain the problem */
  check?: boolean
}) {
  const [value, setValue] = React.useState<FilterCondition[][]>(
    check
      ? [[{ field: "price", op: "gte", value: "cheap" }]]
      : [
          [
            { field: "status", op: "is", value: "published" },
            { field: "price", op: "gte", value: "100" },
          ],
          [{ field: "featured", op: "is", value: "true" }],
        ],
  )
  const errors = Object.fromEntries(
    value.flatMap((group, g) =>
      group.flatMap((item, c) =>
        item.field === "price" && item.value && Number.isNaN(Number(item.value))
          ? [[`${g}.${c}`, ru ? "Введите число" : "Enter a number"]]
          : [],
      ),
    ),
  )
  return (
    <div className="w-full max-w-3xl space-y-4">
      <FilterBuilder
        fields={fields(ru)}
        value={value}
        onValueChange={setValue}
        errors={errors}
        labels={ru ? ruLabels : undefined}
      />
      {check ? null : (
        <pre className="overflow-x-auto rounded-md border bg-card p-3 text-xs whitespace-pre-wrap">
          {JSON.stringify(value)}
        </pre>
      )}
    </div>
  )
}
