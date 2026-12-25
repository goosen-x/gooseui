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
import { ValueDiffDemo, ValueDiffWordsDemo } from "./value-diff-demo"

type Props = { params: Promise<{ locale: string }> }
const en = {
  description: "Two states of a record side by side, one row per field",
  intro:
    "Shows what changed between two versions of a record. Each row is a field with its old and new value, and the kind of the change is written in words, so colour is not the only sign. When the container is narrow, the columns turn into blocks under each other. It is a table and a server component with no JavaScript.",
  browser: "Browser Support",
  cq: "Columns appear when the container is wide enough. Older browsers show the blocks.",
  preview: "Preview",
  installation: "Installation",
  usage: "Usage",
  examples: "Examples",
  narrow: "Narrow container",
  narrowText:
    "The layout follows the container, not the screen. In a side panel the same component shows blocks.",
  words: "Changed words",
  wordsText:
    "before and after take any content, so the changed words can be marked with del and ins.",
  props: "Props",
  items:
    "Rows: id, label, kind (added, removed or changed), before and after. Leave out before or after when there is no value.",
  beforeTitle: "Heading of the first column, for example the version number",
  afterTitle: "Heading of the second column",
  labels: "Texts: names of the columns, kinds of changes and an empty value",
  className: "Extra classes on the table",
}
const content: Dict<typeof en> = {
  en,
  ru: {
    description: "Два состояния записи рядом, по строке на поле",
    intro:
      "Показывает, что изменилось между двумя версиями записи. Каждая строка это поле со старым и новым значением, а вид изменения написан словами, поэтому цвет не единственный признак. Если место узкое, колонки встают друг под друга. Внутри обычная таблица, это серверный компонент без JavaScript.",
    browser: "Поддержка браузеров",
    cq: "Колонки появляются, когда контейнеру хватает ширины. Старые браузеры показывают блоки.",
    preview: "Превью",
    installation: "Установка",
    usage: "Использование",
    examples: "Примеры",
    narrow: "Узкий контейнер",
    narrowText:
      "Раскладка зависит от контейнера, а не от экрана. В боковой панели тот же компонент показывает блоки.",
    words: "Изменённые слова",
    wordsText:
      "В before и after можно передать любое содержимое, поэтому изменённые слова легко выделить через del и ins.",
    props: "Пропсы",
    items:
      "Строки: id, label, kind (added, removed или changed), before и after. Если значения нет, просто не передавайте before или after.",
    beforeTitle: "Заголовок первой колонки, например номер версии",
    afterTitle: "Заголовок второй колонки",
    labels: "Тексты: названия колонок, виды изменений и пустое значение",
    className: "Дополнительные классы таблицы",
  },
}
const h2 = "scroll-m-20 border-b pb-2 text-2xl font-semibold tracking-tight"

export async function generateMetadata({ params }: Props) {
  const { locale } = await params
  return pageMetadata({
    locale,
    path: "/docs/components/value-diff",
    title: "Value Diff",
    description: content[locale as Locale].description,
  })
}

export default async function ValueDiffPage({ params }: Props) {
  const { locale } = await params
  setRequestLocale(locale)
  const t = content[locale as Locale]
  const ru = locale === "ru"
  const toc = [
    { id: "browser-support", title: t.browser, level: 2 },
    ...(["preview", "installation", "usage", "examples", "props"] as const).map(
      (id) => ({ id, title: t[id], level: 2 }),
    ),
  ]
  return (
    <DocsPage toc={toc}>
      <div className="space-y-8">
        <DocsPageNav title="Value Diff" />
        <p className="text-muted-foreground">{t.intro}</p>
        <BrowserSupport
          title={t.browser}
          features={[{ featureId: "container-queries", description: t.cq }]}
        />
        <div className="space-y-4">
          <h2 id="preview" className={h2}>
            {t.preview}
          </h2>
          <div className="rounded-lg bg-muted/30 px-4 py-8">
            <ValueDiffDemo ru={ru} />
          </div>
        </div>
        <div className="space-y-4">
          <h2 id="installation" className={h2}>
            {t.installation}
          </h2>
          <CodeInstall slug="value-diff" />
        </div>
        <div className="space-y-4">
          <h2 id="usage" className={h2}>
            {t.usage}
          </h2>
          <UsageCode
            slug="value-diff"
            react={`import { ValueDiff } from "@/components/ui/value-diff"

export function Example() {
  return (
    <ValueDiff
      beforeTitle="Version 3"
      afterTitle="Version 7"
      items={[
        { id: "price", label: "Price", kind: "changed", before: "$1,250", after: "$1,400" },
        { id: "condition", label: "Condition", kind: "added", after: "Very good" },
        { id: "discount", label: "Discount", kind: "removed", before: "10%" },
      ]}
    />
  )
}`}
          />
        </div>
        <div className="space-y-4">
          <h2 id="examples" className={h2}>
            {t.examples}
          </h2>
          <h3 className="text-lg font-medium">{t.narrow}</h3>
          <p className="text-sm text-muted-foreground">{t.narrowText}</p>
          <div className="flex justify-center rounded-lg bg-muted/30 px-4 py-8">
            <ValueDiffDemo ru={ru} className="w-full max-w-sm" />
          </div>
          <h3 className="text-lg font-medium">{t.words}</h3>
          <p className="text-sm text-muted-foreground">{t.wordsText}</p>
          <div className="rounded-lg bg-muted/30 px-4 py-8">
            <ValueDiffWordsDemo ru={ru} />
          </div>
          <CodeBlock>{`<ValueDiff
  items={[
    {
      id: "delivery",
      label: "Delivery",
      kind: "changed",
      before: <>We ship it <del>on Monday</del></>,
      after: <>We ship it <ins>on Wednesday</ins></>,
    },
  ]}
/>`}</CodeBlock>
        </div>
        <DocsPropsTable
          props={[
            {
              name: "items",
              type: "ValueDiffItem[]",
              description: t.items,
            },
            {
              name: "beforeTitle",
              type: "ReactNode",
              default: '"Before"',
              description: t.beforeTitle,
            },
            {
              name: "afterTitle",
              type: "ReactNode",
              default: '"After"',
              description: t.afterTitle,
            },
            {
              name: "labels",
              type: "Partial<ValueDiffLabels>",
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
