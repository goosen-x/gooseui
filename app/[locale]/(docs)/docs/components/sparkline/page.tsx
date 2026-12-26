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
import {
  SparklineEmptyDemo,
  SparklineGapDemo,
  SparklinePreview,
  SparklineSpanDemo,
  SparklineTableDemo,
  SparklineToneDemo,
} from "./sparkline-demo"

type Props = { params: Promise<{ locale: string }> }

const h2 = "scroll-m-20 border-b pb-2 text-2xl font-semibold tracking-tight"
const stage = "rounded-lg bg-muted/30 px-4 py-8 sm:px-8"

const en = {
  title: "Sparkline",
  description: "A small line chart for cards and tables",
  intro:
    "A line without axes, as tall as two lines of text. It shows where a number is going, and the exact value appears under the mouse, under a finger or with the arrow keys. Screen readers hear one phrase with the first and the last value. The server draws the line, a small script only marks the chosen point.",
  browserSupport: "Browser Support",
  supportTranslate: "Keeps the number inside the width of the chart.",
  preview: "Preview",
  previewHint:
    "Move along the line with the mouse or a finger, or focus it and press the arrow keys. Escape hides the number.",
  installation: "Installation",
  usage: "Usage",
  examples: "Examples",
  tableTitle: "In a table",
  tableText:
    "Give the line a width, and it stands in a row beside the number. The exact value opens above the line, so a scrolling table without a header needs about 1.5rem of space above the first one.",
  gapTitle: "Missing days",
  gapText:
    "value: null breaks the line, and NaN does the same. A day between two gaps becomes a dot. formatValue adds the unit.",
  spanTitle: "Small changes",
  spanText:
    "The line fills the whole height, so a change of 0.01 looks like a jump. minSpan sets the smallest difference worth the whole height. Both lines show the same rating.",
  emptyTitle: "One point and an empty list",
  emptyText:
    "One point is a dot. An empty list shows a phrase, and the height stays the same.",
  toneTitle: "Tone and fill",
  toneText:
    "The line is grey by default and leaves the attention to the number. tone takes a status color, fill tints the area under the line.",
  props: "Props",
  pLabel: "What the line shows, the first words for screen readers",
  pPoints: "Points from left to right. null is a gap",
  pMinSpan: "The smallest difference that takes the whole height",
  pFormatValue:
    "How a value is written. By default Intl.NumberFormat of the locale",
  pTone: "Color of the line",
  pFill: "Tints the area under the line",
  pLocale: "Locale for the numbers",
  pLabels: "Texts: first and last for screen readers, empty for a gap",
  pClassName: "Additional CSS classes, for example the width or the height",
}

const content: Dict<typeof en> = {
  en,
  ru: {
    title: "Sparkline",
    description: "Маленькая линия для карточек и таблиц",
    intro:
      "Линия без осей высотой с пару строк текста. Она показывает, куда идёт число, а точное значение видно при наведении, касании или со стрелок на клавиатуре. Скринридер читает одну фразу с первым и последним значением. Линию рисует сервер, маленький скрипт только отмечает выбранную точку.",
    browserSupport: "Поддержка браузеров",
    supportTranslate: "Держит подпись с числом в пределах графика.",
    preview: "Превью",
    previewHint:
      "Проведите по линии мышкой или пальцем. С клавиатуры выберите её через Tab и нажимайте стрелки. Escape прячет число.",
    installation: "Установка",
    usage: "Использование",
    examples: "Примеры",
    tableTitle: "В таблице",
    tableText:
      "Задайте линии ширину, и она встанет в строку рядом с числом. Точное значение открывается над линией, поэтому в таблице с прокруткой и без шапки оставьте над первой линией около 1,5rem.",
    gapTitle: "Пропущенные дни",
    gapText:
      "value: null рвёт линию, NaN тоже. День между двумя пропусками становится точкой. Единицы добавляет formatValue.",
    spanTitle: "Мелкие изменения",
    spanText:
      "Линия занимает всю высоту, поэтому сдвиг на 0,01 выглядит скачком. minSpan задаёт самую маленькую разницу, ради которой стоит занимать всю высоту. На обеих линиях одна и та же оценка.",
    emptyTitle: "Одна точка и пустой список",
    emptyText:
      "Одна точка рисуется точкой. Пустой список показывает фразу, а высота остаётся прежней.",
    toneTitle: "Тон и заливка",
    toneText:
      "По умолчанию линия серая и оставляет внимание числу. tone даёт цвет состояния, fill закрашивает место под линией.",
    props: "Пропсы",
    pLabel: "Что показывает линия, первые слова для скринридера",
    pPoints: "Точки слева направо. null означает пропуск",
    pMinSpan: "Самая маленькая разница, которая занимает всю высоту",
    pFormatValue:
      "Как записать значение. По умолчанию Intl.NumberFormat для locale",
    pTone: "Цвет линии",
    pFill: "Закрашивает место под линией",
    pLocale: "Локаль для чисел",
    pLabels: "Тексты: first и last для скринридера, empty для пропуска",
    pClassName: "Дополнительные CSS-классы, например ширина или высота",
  },
}

export async function generateMetadata({ params }: Props) {
  const { locale } = await params
  const t = content[locale as Locale]
  return pageMetadata({
    locale,
    path: "/docs/components/sparkline",
    title: t.title,
    description: t.description,
  })
}

export default async function SparklinePage({ params }: Props) {
  const { locale } = await params
  setRequestLocale(locale)
  const loc = locale as Locale
  const t = content[loc]

  const toc = [
    { id: "browser-support", title: t.browserSupport, level: 2 },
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

        <BrowserSupport
          title={t.browserSupport}
          features={[
            {
              featureId: "individual-transforms",
              description: t.supportTranslate,
            },
          ]}
        />

        <div className="space-y-4">
          <h2 id="preview" className={h2}>
            {t.preview}
          </h2>
          <p className="text-sm text-muted-foreground">{t.previewHint}</p>
          <div className="flex justify-center rounded-lg bg-muted/30 px-4 py-12">
            <SparklinePreview locale={loc} />
          </div>
        </div>

        <div className="space-y-4">
          <h2 id="installation" className={h2}>
            {t.installation}
          </h2>
          <CodeInstall slug="sparkline" />
        </div>

        <div className="space-y-4">
          <h2 id="usage" className={h2}>
            {t.usage}
          </h2>
          <UsageCode
            slug="sparkline"
            react={`import { Sparkline } from "@/components/ui/sparkline"

const visits = [
  { label: "Mon", value: 820 },
  { label: "Tue", value: 910 },
  { label: "Wed", value: 870 },
  { label: "Thu", value: 990 },
  { label: "Fri", value: 1040 },
]

export default function Example() {
  return <Sparkline label="Visits" points={visits} className="max-w-72" />
}`}
          />
        </div>

        <div className="space-y-4">
          <h2 id="examples" className={h2}>
            {t.examples}
          </h2>

          <div className="space-y-8">
            <div>
              <h3 className="mb-3 text-lg font-medium">{t.tableTitle}</h3>
              <p className="mb-4 text-sm text-muted-foreground">
                {t.tableText}
              </p>
              <div className={stage}>
                <SparklineTableDemo locale={loc} />
              </div>
              <CodeBlock className="mt-4">{`<TableCell>
  <Sparkline label={course.name} points={course.days} className="h-8 w-28" />
</TableCell>`}</CodeBlock>
            </div>

            <div>
              <h3 className="mb-3 text-lg font-medium">{t.gapTitle}</h3>
              <p className="mb-4 text-sm text-muted-foreground">{t.gapText}</p>
              <div className={stage}>
                <SparklineGapDemo locale={loc} />
              </div>
              <CodeBlock className="mt-4">{`const celsius = new Intl.NumberFormat("en", { style: "unit", unit: "celsius" })

<Sparkline
  label="Readings of the thermostat"
  formatValue={celsius.format}
  points={[
    { label: "Mon", value: 20.4 },
    { label: "Tue", value: null },
    { label: "Wed", value: 21 },
    { label: "Thu", value: null },
    { label: "Fri", value: 20.6 },
    { label: "Sat", value: 20.2 },
  ]}
/>`}</CodeBlock>
            </div>

            <div>
              <h3 className="mb-3 text-lg font-medium">{t.spanTitle}</h3>
              <p className="mb-4 text-sm text-muted-foreground">{t.spanText}</p>
              <div className={stage}>
                <SparklineSpanDemo locale={loc} />
              </div>
              <CodeBlock className="mt-4">{`<Sparkline label="Rating of the course" points={rating} />
<Sparkline label="Rating of the course" points={rating} minSpan={0.5} />`}</CodeBlock>
            </div>

            <div>
              <h3 className="mb-3 text-lg font-medium">{t.emptyTitle}</h3>
              <p className="mb-4 text-sm text-muted-foreground">
                {t.emptyText}
              </p>
              <div className={stage}>
                <SparklineEmptyDemo locale={loc} />
              </div>
              <CodeBlock className="mt-4">{`<Sparkline label="Orders" points={[{ label: "Mon", value: 12 }]} />
<Sparkline label="Orders" points={[]} labels={{ empty: "No data" }} />`}</CodeBlock>
            </div>

            <div>
              <h3 className="mb-3 text-lg font-medium">{t.toneTitle}</h3>
              <p className="mb-4 text-sm text-muted-foreground">{t.toneText}</p>
              <div className={stage}>
                <SparklineToneDemo locale={loc} />
              </div>
              <CodeBlock className="mt-4">{`<Sparkline label="Visits" points={visits} />
<Sparkline label="Paid orders" points={orders} tone="success" fill />`}</CodeBlock>
            </div>
          </div>
        </div>

        <DocsPropsTable
          props={[
            { name: "label", type: "string", description: t.pLabel },
            {
              name: "points",
              type: "{ label: string; value: number | null }[]",
              description: t.pPoints,
            },
            {
              name: "minSpan",
              type: "number",
              default: "0",
              description: t.pMinSpan,
            },
            {
              name: "formatValue",
              type: "(value: number) => string",
              description: t.pFormatValue,
            },
            {
              name: "tone",
              type: '"default" | "success" | "warning" | "danger" | "info"',
              default: '"default"',
              description: t.pTone,
            },
            {
              name: "fill",
              type: "boolean",
              default: "false",
              description: t.pFill,
            },
            {
              name: "locale",
              type: "string",
              default: '"en"',
              description: t.pLocale,
            },
            {
              name: "labels",
              type: "Partial<SparklineLabels>",
              default: '{ first: "first", last: "last", empty: "No data" }',
              description: t.pLabels,
            },
            { name: "className", type: "string", description: t.pClassName },
          ]}
        />
      </div>
    </DocsPage>
  )
}
