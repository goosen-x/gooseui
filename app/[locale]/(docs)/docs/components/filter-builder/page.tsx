import { setRequestLocale } from "next-intl/server"
import { CodeBlock } from "@/components/docs/code-block"
import { DocsPage } from "@/components/docs/docs-page"
import { DocsPageNav } from "@/components/docs/docs-page-nav"
import { DocsPropsTable } from "@/components/docs/docs-props-table"
import { CodeInstall, UsageCode } from "@/components/docs/usage-code"
import type { Dict } from "@/i18n/dict"
import type { Locale } from "@/i18n/routing"
import { pageMetadata } from "@/lib/seo/page-metadata"
import { FilterBuilderDemo } from "./filter-builder-demo"

type Props = { params: Promise<{ locale: string }> }
const en = {
  description: "Conditions of a list: field, operator and value with and / or",
  intro:
    "Builds a filter for a list or a table. A person picks a field, then a condition that suits it, then a value: from a list, from suggestions, a number or a date. Conditions of a group are joined by “and”, groups by “or”. The component only shows and changes the value, a plain array you can keep in the address or send to the server. The filtering itself is yours.",
  preview: "Preview",
  installation: "Installation",
  usage: "Usage",
  examples: "Examples",
  errors: "Explain a problem",
  errorsText:
    "Check the value yourself and pass the texts in errors. The key is the number of the group and of the condition: “0.1” is the second condition of the first group.",
  apply: "Filter an array",
  applyText:
    "A record fits when all conditions of at least one group are true. This is the whole rule.",
  props: "Props",
  fields:
    "Fields to choose from: path, label, type, operators, options for select and suggestions for text",
  value: "Groups of conditions: { field, op, value }",
  onValueChange:
    "Called with the new value after every change. Empty groups are removed",
  operatorsWithoutValue: "Operators that hide the value control",
  errorsProp: "Texts of the problems by “group.condition”",
  labels: "All texts, including the names of operators",
  className: "Extra classes on the wrapper",
}
const content: Dict<typeof en> = {
  en,
  ru: {
    description: "Условия для списка: поле, условие и значение с «и» и «или»",
    intro:
      "Собирает фильтр для списка или таблицы. Человек выбирает поле, затем подходящее к нему условие, затем значение: из списка, из подсказок, число или дату. Условия внутри группы связаны через «и», группы между собой через «или». Компонент только показывает и меняет значение. Это обычный массив, его можно хранить в адресе страницы или отправить на сервер. Сам отбор делаете вы.",
    preview: "Превью",
    installation: "Установка",
    usage: "Использование",
    examples: "Примеры",
    errors: "Объяснить ошибку",
    errorsText:
      "Проверьте значение сами и передайте тексты в errors. Ключ это номер группы и номер условия: «0.1» означает второе условие первой группы.",
    apply: "Отфильтровать массив",
    applyText:
      "Запись подходит, если верны все условия хотя бы одной группы. Это всё правило.",
    props: "Пропсы",
    fields:
      "Поля на выбор: path, label, type, operators, options для списка и suggestions для текста",
    value: "Группы условий: { field, op, value }",
    onValueChange:
      "Получает новое значение после каждого изменения. Пустые группы убираются",
    operatorsWithoutValue: "Условия, которым не нужно значение",
    errorsProp: "Тексты ошибок по ключу «группа.условие»",
    labels: "Все тексты, включая названия условий",
    className: "Дополнительные классы обёртки",
  },
}
const h2 = "scroll-m-20 border-b pb-2 text-2xl font-semibold tracking-tight"

export async function generateMetadata({ params }: Props) {
  const { locale } = await params
  return pageMetadata({
    locale,
    path: "/docs/components/filter-builder",
    title: "Filter Builder",
    description: content[locale as Locale].description,
  })
}

export default async function FilterBuilderPage({ params }: Props) {
  const { locale } = await params
  setRequestLocale(locale)
  const t = content[locale as Locale]
  const ru = locale === "ru"
  const toc = (
    ["preview", "installation", "usage", "examples", "props"] as const
  ).map((id) => ({ id, title: t[id], level: 2 }))
  return (
    <DocsPage toc={toc}>
      <div className="space-y-8">
        <DocsPageNav title="Filter Builder" />
        <p className="text-muted-foreground">{t.intro}</p>
        <div className="space-y-4">
          <h2 id="preview" className={h2}>
            {t.preview}
          </h2>
          <div className="flex justify-center rounded-lg bg-muted/30 px-4 py-12">
            <FilterBuilderDemo ru={ru} />
          </div>
        </div>
        <div className="space-y-4">
          <h2 id="installation" className={h2}>
            {t.installation}
          </h2>
          <CodeInstall slug="filter-builder" />
        </div>
        <div className="space-y-4">
          <h2 id="usage" className={h2}>
            {t.usage}
          </h2>
          <UsageCode
            slug="filter-builder"
            react={`"use client"

import { useState } from "react"
import {
  FilterBuilder,
  type FilterCondition,
  type FilterField,
} from "@/components/ui/filter-builder"

const fields: FilterField[] = [
  { path: "title", label: "Title", type: "text", operators: ["contains", "is"] },
  { path: "price", label: "Price", type: "number", operators: ["gte", "lte", "unknown"] },
  {
    path: "status",
    label: "Status",
    type: "select",
    operators: ["is", "is_not"],
    options: [
      { value: "draft", label: "Draft" },
      { value: "published", label: "Published" },
    ],
  },
]

export function Filters() {
  const [where, setWhere] = useState<FilterCondition[][]>([])
  return <FilterBuilder fields={fields} value={where} onValueChange={setWhere} />
}`}
          />
        </div>
        <div className="space-y-4">
          <h2 id="examples" className={h2}>
            {t.examples}
          </h2>
          <h3 className="text-lg font-medium">{t.errors}</h3>
          <p className="text-sm text-muted-foreground">{t.errorsText}</p>
          <div className="flex justify-center rounded-lg bg-muted/30 px-4 py-8">
            <FilterBuilderDemo ru={ru} check />
          </div>
          <CodeBlock>{`<FilterBuilder errors={{ "0.0": "Enter a number" }} … />`}</CodeBlock>
          <h3 className="text-lg font-medium">{t.apply}</h3>
          <p className="text-sm text-muted-foreground">{t.applyText}</p>
          <CodeBlock>{`const fits = (row: Row) =>
  !where.length ||
  where.some((group) => group.every((condition) => matches(row, condition)))

const shown = rows.filter(fits)`}</CodeBlock>
        </div>
        <DocsPropsTable
          props={[
            { name: "fields", type: "FilterField[]", description: t.fields },
            {
              name: "value",
              type: "FilterCondition[][]",
              description: t.value,
            },
            {
              name: "onValueChange",
              type: "(value: FilterCondition[][]) => void",
              description: t.onValueChange,
            },
            {
              name: "operatorsWithoutValue",
              type: "string[]",
              default: '["known", "unknown"]',
              description: t.operatorsWithoutValue,
            },
            {
              name: "errors",
              type: "Record<string, string>",
              default: "{}",
              description: t.errorsProp,
            },
            {
              name: "labels",
              type: "Partial<FilterBuilderLabels>",
              default: "English",
              description: t.labels,
            },
            {
              name: "className",
              type: "string",
              description: t.className,
            },
          ]}
        />
      </div>
    </DocsPage>
  )
}
