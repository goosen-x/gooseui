import { setRequestLocale } from "next-intl/server"
import { CodeBlock } from "@/components/docs/code-block"
import { DocsPage } from "@/components/docs/docs-page"
import { DocsPageNav } from "@/components/docs/docs-page-nav"
import { DocsPropsTable } from "@/components/docs/docs-props-table"
import { CodeInstall, UsageCode } from "@/components/docs/usage-code"
import type { Dict } from "@/i18n/dict"
import type { Locale } from "@/i18n/routing"
import { pageMetadata } from "@/lib/seo/page-metadata"
import { LimitsDemo, RangeDemo, SingleDemo } from "./calendar-demo"

type Props = { params: Promise<{ locale: string }> }

const h2 = "scroll-m-20 border-b pb-2 text-2xl font-semibold tracking-tight"

const en = {
  title: "Calendar",
  description: "Month calendar with single date and range selection",
  intro:
    "A month calendar on a table with role grid. Select one date or a range, switch months with buttons or PageUp and PageDown, move between days with the arrow keys. Dates are YYYY-MM-DD strings, month and weekday names come from Intl. Only a small client island runs.",
  preview: "Preview",
  installation: "Installation",
  usage: "Usage",
  examples: "Examples",
  noDate: "No date selected",
  rangeTitle: "Date range",
  rangeText:
    "Click the start, then the end. A third click starts a new range. Weeks start on Monday here.",
  limitsTitle: "Limits and disabled days",
  limitsText:
    "minDate and maxDate bound the selectable days, disabledDates removes single days.",
  keysTitle: "Keyboard",
  keysText:
    "Arrow keys move by a day or a week, Home and End go to the week edges, PageUp and PageDown change the month, Shift with them changes the year. Enter or Space selects.",
  props: "Props",
  pMode: "Select one date or a range",
  pValue: "Selected date or range; makes the calendar controlled",
  pDefaultValue: "Initial selection of an uncontrolled calendar",
  pOnValueChange: "Called when the selection changes",
  pDefaultMonth: "Month shown first, YYYY-MM or YYYY-MM-DD",
  pMin: "Earliest selectable day, YYYY-MM-DD",
  pMax: "Latest selectable day, YYYY-MM-DD",
  pDisabled: "Days that cannot be selected",
  pName:
    "Adds hidden form inputs: name, or name-from and name-to in range mode",
  pLocale: "BCP 47 locale for month and weekday names",
  pWeek: "First day of the week: 0 is Sunday, 1 is Monday",
  pLabels: "Texts for screen readers: previousMonth, nextMonth",
}

const content: Dict<typeof en> = {
  en,
  ru: {
    title: "Calendar",
    description: "Календарь месяца с выбором даты и диапазона",
    intro:
      "Календарь месяца на таблице с role grid. Выбор одной даты или диапазона, переключение месяцев кнопками или PageUp и PageDown, переход между днями стрелками. Даты — строки YYYY-MM-DD, названия месяцев и дней недели берутся из Intl. Работает только небольшой клиентский остров.",
    preview: "Превью",
    installation: "Установка",
    usage: "Использование",
    examples: "Примеры",
    noDate: "Дата не выбрана",
    rangeTitle: "Диапазон дат",
    rangeText:
      "Кликните начало, затем конец. Третий клик начинает новый диапазон. Здесь неделя начинается с понедельника.",
    limitsTitle: "Границы и недоступные дни",
    limitsText:
      "minDate и maxDate ограничивают выбор, disabledDates убирает отдельные дни.",
    keysTitle: "Клавиатура",
    keysText:
      "Стрелки двигают на день или неделю, Home и End ведут к краям недели, PageUp и PageDown меняют месяц, с Shift — год. Enter или Пробел выбирает.",
    props: "Пропсы",
    pMode: "Выбор одной даты или диапазона",
    pValue: "Выбранная дата или диапазон; делает календарь управляемым",
    pDefaultValue: "Начальный выбор неуправляемого календаря",
    pOnValueChange: "Вызывается при смене выбора",
    pDefaultMonth: "Месяц, который показан первым, YYYY-MM или YYYY-MM-DD",
    pMin: "Самый ранний доступный день, YYYY-MM-DD",
    pMax: "Самый поздний доступный день, YYYY-MM-DD",
    pDisabled: "Дни, которые нельзя выбрать",
    pName:
      "Добавляет скрытые поля формы: name, а в режиме range name-from и name-to",
    pLocale: "Локаль BCP 47 для названий месяцев и дней недели",
    pWeek: "Первый день недели: 0 — воскресенье, 1 — понедельник",
    pLabels: "Тексты для скринридеров: previousMonth, nextMonth",
  },
}

export async function generateMetadata({ params }: Props) {
  const { locale } = await params
  const t = content[locale as Locale]
  return pageMetadata({
    locale,
    path: "/docs/components/calendar",
    title: t.title,
    description: t.description,
  })
}

export default async function CalendarPage({ params }: Props) {
  const { locale } = await params
  setRequestLocale(locale)
  const t = content[locale as Locale]

  const toc = [
    { id: "preview", title: t.preview, level: 2 },
    { id: "installation", title: t.installation, level: 2 },
    { id: "usage", title: t.usage, level: 2 },
    { id: "examples", title: t.examples, level: 2 },
    { id: "props", title: t.props, level: 2 },
  ]

  return (
    <DocsPage toc={toc}>
      <div className="space-y-8">
        <DocsPageNav title={t.title} />

        <p className="text-muted-foreground">{t.intro}</p>

        <div className="space-y-4">
          <h2 id="preview" className={h2}>
            {t.preview}
          </h2>
          <div className="flex justify-center rounded-lg bg-muted/30 px-4 py-12">
            <SingleDemo locale={locale} prompt={t.noDate} />
          </div>
        </div>

        <div className="space-y-4">
          <h2 id="installation" className={h2}>
            {t.installation}
          </h2>
          <CodeInstall slug="calendar" />
        </div>

        <div className="space-y-4">
          <h2 id="usage" className={h2}>
            {t.usage}
          </h2>
          <UsageCode
            slug="calendar"
            react={`"use client"

import * as React from "react"
import { Calendar } from "@/components/ui/calendar"

export default function Example() {
  const [date, setDate] = React.useState<string | null>("2026-12-15")
  return <Calendar value={date} onValueChange={setDate} />
}`}
          />
        </div>

        <div className="space-y-4">
          <h2 id="examples" className={h2}>
            {t.examples}
          </h2>

          <div className="space-y-8">
            <div>
              <h3 className="mb-3 text-lg font-medium">{t.rangeTitle}</h3>
              <p className="mb-4 text-sm text-muted-foreground">
                {t.rangeText}
              </p>
              <div className="flex justify-center rounded-lg bg-muted/30 px-4 py-8">
                <RangeDemo locale={locale} prompt={t.noDate} />
              </div>
              <CodeBlock className="mt-4">{`<Calendar
  mode="range"
  weekStartsOn={1}
  value={range}
  onValueChange={setRange} // { from?: string; to?: string }
/>`}</CodeBlock>
            </div>

            <div>
              <h3 className="mb-3 text-lg font-medium">{t.limitsTitle}</h3>
              <p className="mb-4 text-sm text-muted-foreground">
                {t.limitsText}
              </p>
              <div className="flex justify-center rounded-lg bg-muted/30 px-4 py-8">
                <LimitsDemo locale={locale} />
              </div>
              <CodeBlock className="mt-4">{`<Calendar
  minDate="2026-12-08"
  maxDate="2027-01-20"
  disabledDates={["2026-12-24", "2026-12-25"]}
  name="date" // hidden input for forms
/>`}</CodeBlock>
            </div>

            <div>
              <h3 className="mb-3 text-lg font-medium">{t.keysTitle}</h3>
              <p className="text-sm text-muted-foreground">{t.keysText}</p>
            </div>
          </div>
        </div>

        <DocsPropsTable
          props={[
            {
              name: "mode",
              type: '"single" | "range"',
              default: '"single"',
              description: t.pMode,
            },
            {
              name: "value",
              type: "string | null | { from?: string; to?: string }",
              description: t.pValue,
            },
            {
              name: "defaultValue",
              type: "string | null | { from?: string; to?: string }",
              description: t.pDefaultValue,
            },
            {
              name: "onValueChange",
              type: "(value) => void",
              description: t.pOnValueChange,
            },
            {
              name: "defaultMonth",
              type: "string",
              description: t.pDefaultMonth,
            },
            { name: "minDate", type: "string", description: t.pMin },
            { name: "maxDate", type: "string", description: t.pMax },
            {
              name: "disabledDates",
              type: "string[]",
              description: t.pDisabled,
            },
            { name: "name", type: "string", description: t.pName },
            {
              name: "locale",
              type: "string",
              default: '"en-US"',
              description: t.pLocale,
            },
            {
              name: "weekStartsOn",
              type: "0 | 1 | 2 | 3 | 4 | 5 | 6",
              default: "0",
              description: t.pWeek,
            },
            {
              name: "labels",
              type: "Partial<CalendarLabels>",
              description: t.pLabels,
            },
          ]}
        />
      </div>
    </DocsPage>
  )
}
