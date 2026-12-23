import { setRequestLocale } from "next-intl/server"
import { BrowserSupport } from "@/components/docs/browser-support"
import { CodeBlock } from "@/components/docs/code-block"
import { DocsPage } from "@/components/docs/docs-page"
import { DocsPageNav } from "@/components/docs/docs-page-nav"
import { DocsPropsTable } from "@/components/docs/docs-props-table"
import { CodeInstall, UsageCode } from "@/components/docs/usage-code"
import type { Dict } from "@/i18n/dict"
import type { Locale } from "@/i18n/routing"
import { pageMetadata } from "@/lib/seo/page-metadata"
import { DatePickerDemo, DatePickerRangeDemo } from "./date-picker-demo"

type Props = { params: Promise<{ locale: string }> }
const en = {
  title: "Date Picker",
  description:
    "Date and range picker with ISO values, localization and native form fields",
  intro1:
    "Choose a date or period using Calendar and Popover. Values are YYYY-MM-DD strings, so timezones do not move the selected day. The calendar closes after a single selection or a completed range.",
  title2: "Range and unavailable dates",
  description3:
    "The first click selects a start and keeps the calendar open. The second completes the period. Ranges crossing an unavailable day are rejected.",
  description4: "A single date or a range",
  description5:
    "Controlled/initial value. CalendarRange: { from?: string; to?: string }",
  description6: "Receives an ISO date/null or a range object",
  description7: "Hidden form field; a range creates name-from and name-to",
  description8:
    "Intl locale for dates and calendar. Button copy comes from labels",
  description9: "Initially displayed month",
  description10: "Inclusive date bounds",
  description11: "Unavailable days, including days inside a range",
  description12: "First weekday: 0 is Sunday, 1 is Monday",
  description13:
    "Placeholders, clear labels, calendar name, month navigation and range error",
  description14: "Clear button / disable selection and omit form values",
  description15: "Wrapper class; id, aria-label and handlers reach the trigger",
  notes16: [
    "Arrows and PageUp/PageDown navigate Calendar. Escape and an outside click dismiss Popover and restore trigger focus.",
    "Translate labels separately from locale. Connect a visible label to the trigger id or provide aria-label.",
    "Impossible ISO dates such as 2026-02-31 are not selected or submitted. Validate required values in the form/server: hidden fields do not participate in native required validation.",
    "name-from/name-to contain empty strings for missing endpoints. Validate range completeness on the server.",
  ],
  preview: "Preview",
  installation: "Installation",
  usage: "Usage",
  examples: "Examples",
  props: "Props",
  notes: "Behavior and accessibility",
  browserSupport: "Browser Support",
  feature0:
    "Native top layer, Escape and outside dismissal. Requires the Popover API.",
  feature1:
    "Positioning against the trigger, with a JavaScript geometry fallback.",
  feature2: "Opening animation; older browsers show content immediately.",
  feature3:
    "Discrete display transitions; without them the overlay toggles immediately.",
}
const content: Dict<typeof en> = {
  en,
  ru: {
    title: "Date Picker",
    description:
      "Выбор даты и диапазона с ISO-значениями, локализацией и полями формы",
    intro1:
      "Поле выбора даты или периода на существующих Calendar и Popover. Значения — строки YYYY-MM-DD, поэтому часовой пояс не сдвигает выбранный день. Календарь закрывается после выбора одной даты или завершения диапазона.",
    title2: "Диапазон и недоступные даты",
    description3:
      "Первый клик выбирает начало и оставляет календарь открытым. Второй завершает период. Диапазон через недоступный день не принимается.",
    description4: "Одна дата или диапазон",
    description5:
      "Контролируемое/начальное значение. CalendarRange: { from?: string; to?: string }",
    description6: "Получает ISO-дату/null или объект диапазона",
    description7: "Скрытое поле формы; диапазон создаёт name-from и name-to",
    description8:
      "Локаль Intl для даты и календаря. Текст кнопок задаётся labels",
    description9: "Первый показанный месяц",
    description10: "Включительные ограничения дат",
    description11: "Недоступные дни и запрещённые дни внутри диапазона",
    description12: "Первый день недели: 0 — воскресенье, 1 — понедельник",
    description13:
      "Placeholder, очистка, заголовок календаря, названия месяцев навигации и ошибка диапазона",
    description14: "Кнопка очистки / запрет выбора и отправки значения формы",
    description15:
      "Класс обёртки; id, aria-label и обработчики передаются кнопке",
    notes16: [
      "Стрелки и PageUp/PageDown перемещают фокус в Calendar. Escape и клик снаружи закрывают Popover; фокус возвращается к кнопке.",
      "labels нужно переводить отдельно от locale. Свяжите видимую подпись с id кнопки или задайте aria-label.",
      "Невалидная ISO-дата, например 2026-02-31, не выбирается и не отправляется. Для обязательного поля проверяйте значение на стороне формы/сервера: скрытые поля не участвуют в native required-валидации.",
      "В name-from/name-to попадают пустые строки для ещё не выбранных границ. Серверу следует валидировать полноту периода.",
    ],
    preview: "Превью",
    installation: "Установка",
    usage: "Использование",
    examples: "Примеры",
    props: "Пропсы",
    notes: "Поведение и доступность",
    browserSupport: "Поддержка браузеров",
    feature0:
      "Нативный верхний слой, Escape и закрытие снаружи. Нужен Popover API.",
    feature1:
      "Положение рядом с кнопкой; без CSS-якорей работает геометрический JS fallback.",
    feature2:
      "Анимация появления; в старых браузерах содержимое появляется сразу.",
    feature3: "Переходы display; без поддержки слой переключается сразу.",
  },
}

export async function generateMetadata({ params }: Props) {
  const { locale } = await params
  const t = content[locale as Locale]
  return pageMetadata({
    locale,
    path: "/docs/components/date-picker",
    title: t.title,
    description: t.description,
  })
}
export default async function Page({ params }: Props) {
  const { locale: code } = await params
  setRequestLocale(code)
  const locale = code as Locale
  const t = content[locale]
  const props = [
    {
      name: "mode",
      type: '"single" | "range"',
      default: '"single"',
      description: t.description4,
    },
    {
      name: "value / defaultValue",
      type: "string | null / CalendarRange",
      description: t.description5,
    },
    {
      name: "onValueChange",
      type: "(value) => void",
      description: t.description6,
    },
    {
      name: "name",
      type: "string",
      description: t.description7,
    },
    {
      name: "locale",
      type: "string",
      default: '"en-US"',
      description: t.description8,
    },
    {
      name: "defaultMonth",
      type: "YYYY-MM",
      description: t.description9,
    },
    {
      name: "minDate / maxDate",
      type: "YYYY-MM-DD",
      description: t.description10,
    },
    {
      name: "disabledDates",
      type: "string[]",
      default: "[]",
      description: t.description11,
    },
    {
      name: "weekStartsOn",
      type: "0 | 1 | … | 6",
      default: "0",
      description: t.description12,
    },
    {
      name: "labels",
      type: "Partial<DatePickerLabels>",
      description: t.description13,
    },
    {
      name: "clearable / disabled",
      type: "boolean",
      default: "false",
      description: t.description14,
    },
    {
      name: "className / …buttonProps",
      type: "string / HTMLButtonAttributes",
      description: t.description15,
    },
  ]
  const examples = [
    {
      title: t.title2,
      description: t.description3,
      demo: <DatePickerRangeDemo locale={locale} />,
      code: `<DatePicker mode="range" name="period"
  defaultValue={{ from: "2026-12-10", to: "2026-12-16" }}
  minDate="2026-12-01" disabledDates={["2026-12-25"]}
  weekStartsOn={1} clearable />`,
    },
  ]
  const notes = t.notes16
  const toc = [
    { id: "browser-support", title: t.browserSupport, level: 2 },
    { id: "preview", title: t.preview, level: 2 },
    { id: "installation", title: t.installation, level: 2 },
    { id: "usage", title: t.usage, level: 2 },
    { id: "examples", title: t.examples, level: 2 },
    { id: "props", title: t.props, level: 2 },
    { id: "behavior", title: t.notes, level: 2 },
  ]
  const h2 = "scroll-m-20 border-b pb-2 text-2xl font-semibold tracking-tight"
  return (
    <DocsPage toc={toc}>
      <div className="space-y-8">
        <DocsPageNav title={t.title} />
        <p className="text-muted-foreground">{t.intro1}</p>
        <BrowserSupport
          title={t.browserSupport}
          features={[
            { featureId: "popover", description: t.feature0 },
            { featureId: "anchor-positioning", description: t.feature1 },
            { featureId: "starting-style", description: t.feature2 },
            { featureId: "transition-behavior", description: t.feature3 },
          ]}
        />
        <div className="space-y-4">
          <h2 id="preview" className={h2}>
            {t.preview}
          </h2>
          <div className="flex justify-center py-12 bg-muted/30 rounded-lg px-4">
            {<DatePickerDemo locale={locale} />}
          </div>
        </div>
        <div className="space-y-4">
          <h2 id="installation" className={h2}>
            {t.installation}
          </h2>
          <CodeInstall slug="date-picker" />
        </div>
        <div className="space-y-4">
          <h2 id="usage" className={h2}>
            {t.usage}
          </h2>
          <UsageCode
            slug="date-picker"
            react={`"use client"

import { useState } from "react"
import { DatePicker } from "@/components/ui/date-picker"

export function Appointment() {
  const [date, setDate] = useState<string | null>(null)
  return <DatePicker name="appointment" value={date}
    onValueChange={setDate} locale="en-US" clearable />
}`}
          />
        </div>
        <div className="space-y-8">
          <h2 id="examples" className={h2}>
            {t.examples}
          </h2>
          {examples.map((example) => (
            <div key={example.title}>
              <h3 className="text-lg font-medium mb-3">{example.title}</h3>
              <p className="text-sm text-muted-foreground mb-4">
                {example.description}
              </p>
              <div className="flex justify-center py-8 bg-muted/30 rounded-lg px-4">
                {example.demo}
              </div>
              {example.code && (
                <CodeBlock className="mt-4">{example.code}</CodeBlock>
              )}
            </div>
          ))}
        </div>
        <DocsPropsTable props={props} />
        <div className="space-y-4">
          <h2 id="behavior" className={h2}>
            {t.notes}
          </h2>
          <ul className="list-disc space-y-2 ps-6 text-sm text-muted-foreground">
            {notes.map((note) => (
              <li key={note}>{note}</li>
            ))}
          </ul>
        </div>
      </div>
    </DocsPage>
  )
}
