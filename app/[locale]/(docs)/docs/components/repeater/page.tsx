import { setRequestLocale } from "next-intl/server"
import { CodeBlock } from "@/components/docs/code-block"
import { DocsPage } from "@/components/docs/docs-page"
import { DocsPageNav } from "@/components/docs/docs-page-nav"
import { DocsPropsTable } from "@/components/docs/docs-props-table"
import { CodeInstall, UsageCode } from "@/components/docs/usage-code"
import type { Dict } from "@/i18n/dict"
import type { Locale } from "@/i18n/routing"
import { pageMetadata } from "@/lib/seo/page-metadata"
import { RepeaterDemo } from "./repeater-demo"

type Props = { params: Promise<{ locale: string }> }
const en = {
  description: "List of equal groups of fields: add, remove, fold and reorder",
  intro:
    "For the part of a form that repeats: links, prices, contacts, steps. Rows are added, removed, folded and put in order with buttons, so everything works with a keyboard and on a phone. After every action the focus moves to the next sensible control, and screen readers hear what happened. The rows live in your state, the component does not store them.",
  preview: "Preview",
  installation: "Installation",
  usage: "Usage",
  examples: "Examples",
  invalid: "Rows with errors",
  invalidText:
    "Pass the numbers of the rows with errors in invalidRows. They are marked and unfold by themselves, a person can still fold them.",
  disabled: "Read only",
  disabledText:
    "disabled removes the buttons that change the list. Rows still unfold. Turn off the fields inside yourself.",
  props: "Props",
  rows: "Rows, any objects",
  onRowsChange:
    "Called with the new list after a row is added, removed or moved",
  newRow: "Returns the value of a new row",
  children: "Fields of one row",
  rowTitle: "Title of a row. Without a title the row is called “Row 1”",
  rowSummary: "Short text on the right of the title",
  invalidRows: "Numbers of the rows with errors, starting from 0",
  defaultOpen: "Show the rows that exist from the start unfolded",
  maxRows: "The add button disappears when there are this many rows",
  disabledProp: "Hide the buttons that change the list",
  labels:
    "Texts of the buttons and messages. {index} is the number of the row, {row} is its title",
}
const content: Dict<typeof en> = {
  en,
  ru: {
    description:
      "Список одинаковых групп полей: добавить, удалить, свернуть, поменять порядок",
    intro:
      "Для части формы, которая повторяется: ссылки, цены, контакты, шаги. Строки добавляются, удаляются, сворачиваются и меняются местами кнопками, поэтому всё работает с клавиатуры и на телефоне. После каждого действия фокус переходит к следующей подходящей кнопке или полю, а программа чтения с экрана сообщает, что произошло. Строки лежат в вашем состоянии, компонент их не хранит.",
    preview: "Превью",
    installation: "Установка",
    usage: "Использование",
    examples: "Примеры",
    invalid: "Строки с ошибками",
    invalidText:
      "Передайте номера строк с ошибками в invalidRows. Они выделяются и раскрываются сами, свернуть их обратно можно.",
    disabled: "Только чтение",
    disabledText:
      "disabled убирает кнопки, которые меняют список. Раскрывать строки можно. Поля внутри отключайте сами.",
    props: "Пропсы",
    rows: "Строки, любые объекты",
    onRowsChange:
      "Получает новый список, когда строку добавили, удалили или передвинули",
    newRow: "Возвращает значение новой строки",
    children: "Поля одной строки",
    rowTitle: "Заголовок строки. Без него строка называется «Строка 1»",
    rowSummary: "Короткий текст справа от заголовка",
    invalidRows: "Номера строк с ошибками, начиная с 0",
    defaultOpen: "Показать уже существующие строки раскрытыми",
    maxRows: "Кнопка добавления исчезает, когда строк стало столько",
    disabledProp: "Убрать кнопки, которые меняют список",
    labels:
      "Тексты кнопок и сообщений. {index} это номер строки, {row} её заголовок",
  },
}
const h2 = "scroll-m-20 border-b pb-2 text-2xl font-semibold tracking-tight"

export async function generateMetadata({ params }: Props) {
  const { locale } = await params
  return pageMetadata({
    locale,
    path: "/docs/components/repeater",
    title: "Repeater",
    description: content[locale as Locale].description,
  })
}

export default async function RepeaterPage({ params }: Props) {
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
        <DocsPageNav title="Repeater" />
        <p className="text-muted-foreground">{t.intro}</p>
        <div className="space-y-4">
          <h2 id="preview" className={h2}>
            {t.preview}
          </h2>
          <div className="flex justify-center rounded-lg bg-muted/30 px-4 py-12">
            <RepeaterDemo ru={ru} />
          </div>
        </div>
        <div className="space-y-4">
          <h2 id="installation" className={h2}>
            {t.installation}
          </h2>
          <CodeInstall slug="repeater" />
        </div>
        <div className="space-y-4">
          <h2 id="usage" className={h2}>
            {t.usage}
          </h2>
          <UsageCode
            slug="repeater"
            react={`"use client"

import { useState } from "react"
import { Input } from "@/components/ui/input"
import { Repeater } from "@/components/ui/repeater"

export function Links() {
  const [links, setLinks] = useState([{ title: "Website", url: "https://example.com" }])
  const change = (index: number, part: Partial<(typeof links)[number]>) =>
    setLinks(links.map((link, i) => (i === index ? { ...link, ...part } : link)))

  return (
    <Repeater
      rows={links}
      onRowsChange={setLinks}
      newRow={() => ({ title: "", url: "" })}
      rowTitle={(link) => link.title}
      maxRows={5}
    >
      {(link, index) => (
        <div className="grid gap-4 sm:grid-cols-2">
          <Input
            aria-label="Title"
            value={link.title}
            onChange={(event) => change(index, { title: event.target.value })}
          />
          <Input
            aria-label="Address"
            type="url"
            value={link.url}
            onChange={(event) => change(index, { url: event.target.value })}
          />
        </div>
      )}
    </Repeater>
  )
}`}
          />
        </div>
        <div className="space-y-4">
          <h2 id="examples" className={h2}>
            {t.examples}
          </h2>
          <h3 className="text-lg font-medium">{t.invalid}</h3>
          <p className="text-sm text-muted-foreground">{t.invalidText}</p>
          <div className="flex justify-center rounded-lg bg-muted/30 px-4 py-8">
            <RepeaterDemo ru={ru} check />
          </div>
          <CodeBlock>{`<Repeater
  rows={links}
  invalidRows={links.flatMap((link, index) => (link.title ? [] : [index]))}
  …
/>`}</CodeBlock>
          <h3 className="text-lg font-medium">{t.disabled}</h3>
          <p className="text-sm text-muted-foreground">{t.disabledText}</p>
          <div className="flex justify-center rounded-lg bg-muted/30 px-4 py-8">
            <RepeaterDemo ru={ru} disabled />
          </div>
        </div>
        <DocsPropsTable
          props={[
            { name: "rows", type: "T[]", description: t.rows },
            {
              name: "onRowsChange",
              type: "(rows: T[]) => void",
              description: t.onRowsChange,
            },
            { name: "newRow", type: "() => T", description: t.newRow },
            {
              name: "children",
              type: "(row: T, index: number) => ReactNode",
              description: t.children,
            },
            {
              name: "rowTitle",
              type: "(row: T, index: number) => string | undefined",
              description: t.rowTitle,
            },
            {
              name: "rowSummary",
              type: "(row: T, index: number) => ReactNode",
              description: t.rowSummary,
            },
            {
              name: "invalidRows",
              type: "number[]",
              default: "[]",
              description: t.invalidRows,
            },
            {
              name: "defaultOpen",
              type: "boolean",
              default: "false",
              description: t.defaultOpen,
            },
            { name: "maxRows", type: "number", description: t.maxRows },
            {
              name: "disabled",
              type: "boolean",
              default: "false",
              description: t.disabledProp,
            },
            {
              name: "labels",
              type: "Partial<RepeaterLabels>",
              default: "English",
              description: t.labels,
            },
          ]}
        />
      </div>
    </DocsPage>
  )
}
