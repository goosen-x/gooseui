import { setRequestLocale } from "next-intl/server"
import { CodeBlock } from "@/components/docs/code-block"
import { DocsPage } from "@/components/docs/docs-page"
import { DocsPageNav } from "@/components/docs/docs-page-nav"
import { DocsPropsTable } from "@/components/docs/docs-props-table"
import { CodeInstall, UsageCode } from "@/components/docs/usage-code"
import type { Dict } from "@/i18n/dict"
import type { Locale } from "@/i18n/routing"
import { pageMetadata } from "@/lib/seo/page-metadata"
import { Chart } from "@/registry/gooseui/ui/chart"

type Props = { params: Promise<{ locale: string }> }

const h2 = "scroll-m-20 border-b pb-2 text-2xl font-semibold tracking-tight"

const en = {
  title: "Chart",
  description: "Line, area and bar charts as server-rendered SVG",
  intro:
    "Line, area and bar charts drawn as inline SVG on the server. Data comes through props, colors from the --chart-1..5 theme variables, hovering or focusing a point or bar shows a small tooltip next to it, rendered on the server and revealed by CSS, and a hidden table repeats the data for screen readers. No JavaScript, no charting library.",
  preview: "Preview",
  installation: "Installation",
  usage: "Usage",
  examples: "Examples",
  months: ["Jan", "Feb", "Mar", "Apr", "May", "Jun"],
  desktop: "Desktop",
  mobile: "Mobile",
  visitors: "Visitors per month",
  areaTitle: "Area",
  areaText: "Same data as a filled area with a linear curve.",
  barTitle: "Bar",
  barText: "Grouped bars; negative values go below the zero line.",
  formatTitle: "Custom colors and formatting",
  formatText:
    "color takes any CSS color and formatValue formats ticks, tooltips and the table.",
  revenue: "Revenue",
  revenueTitle: "Revenue, thousand dollars",
  categoryHeader: "Month",
  props: "Props",
  pType: "Chart kind",
  pCategories: "X axis labels",
  pSeries:
    "Series: name, values (null leaves a gap) and optional color, default --chart-1..5",
  pCurve: "Line and area curve",
  pTicks: "Approximate number of Y ticks",
  pGrid: "Horizontal grid lines",
  pLegend: "Legend under the chart",
  pDots: "Dots on points of line and area",
  pTooltip:
    "Tooltip at each point or bar on hover and keyboard focus (Tab walks the points series by series)",
  pFormat: "Formats ticks, tooltips and the table",
  pTitle: "Accessible name and caption of the hidden table",
  pCategoryHeader: "Header of the first column of the hidden table",
  pWidth: "SVG coordinate width; a smaller number gives larger text",
  pHeight: "SVG coordinate height; the box keeps width to height",
  pDuration: "Draw-in animation in ms; 0 turns it off",
}

const content: Dict<typeof en> = {
  en,
  ru: {
    title: "Chart",
    description: "Линейные, площадные и столбчатые графики серверным SVG",
    intro:
      "Линейные, площадные и столбчатые графики, нарисованные встроенным SVG на сервере. Данные приходят через пропсы, цвета из переменных темы --chart-1..5, при наведении или фокусе на точке или столбце рядом с ним появляется маленькая подсказка, её рисует сервер, а показывает CSS, а скрытая таблица повторяет данные для скринридеров. Без JavaScript и графических библиотек.",
    preview: "Превью",
    installation: "Установка",
    usage: "Использование",
    examples: "Примеры",
    months: ["Янв", "Фев", "Мар", "Апр", "Май", "Июн"],
    desktop: "Десктоп",
    mobile: "Мобильные",
    visitors: "Посетители по месяцам",
    areaTitle: "Area",
    areaText: "Те же данные площадью с линейной кривой.",
    barTitle: "Bar",
    barText:
      "Сгруппированные столбцы; отрицательные значения уходят под нулевую линию.",
    formatTitle: "Свои цвета и форматирование",
    formatText:
      "color принимает любой CSS-цвет, а formatValue форматирует подписи осей, подсказки и таблицу.",
    revenue: "Выручка",
    revenueTitle: "Выручка, тысяч долларов",
    categoryHeader: "Месяц",
    props: "Пропсы",
    pType: "Вид графика",
    pCategories: "Подписи оси X",
    pSeries:
      "Серии: name, values (null оставляет разрыв) и необязательный color, по умолчанию --chart-1..5",
    pCurve: "Кривая линии и площади",
    pTicks: "Примерное число делений оси Y",
    pGrid: "Горизонтальные линии сетки",
    pLegend: "Легенда под графиком",
    pDots: "Точки на узлах линии и площади",
    pTooltip:
      "Подсказка у каждой точки или столбца при наведении и фокусе с клавиатуры (Tab ходит по точкам серия за серией)",
    pFormat: "Форматирует подписи осей, подсказки и таблицу",
    pTitle: "Доступное имя и заголовок скрытой таблицы",
    pCategoryHeader: "Заголовок первой колонки скрытой таблицы",
    pWidth: "Ширина в координатах SVG; меньше число — крупнее текст",
    pHeight:
      "Высота в координатах SVG; блок сохраняет отношение ширины к высоте",
    pDuration: "Анимация прорисовки, мс; 0 выключает",
  },
}

export async function generateMetadata({ params }: Props) {
  const { locale } = await params
  const t = content[locale as Locale]
  return pageMetadata({
    locale,
    path: "/docs/components/chart",
    title: t.title,
    description: t.description,
  })
}

export default async function ChartPage({ params }: Props) {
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

  const series = [
    { name: t.desktop, values: [186, 305, 237, 273, 209, 314] },
    { name: t.mobile, values: [80, 200, 120, 190, 130, 140] },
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
          <div className="rounded-lg bg-muted/30 px-4 py-8">
            <Chart
              type="line"
              title={t.visitors}
              categoryHeader={t.categoryHeader}
              categories={t.months}
              series={series}
              className="mx-auto max-w-xl"
            />
          </div>
        </div>

        <div className="space-y-4">
          <h2 id="installation" className={h2}>
            {t.installation}
          </h2>
          <CodeInstall slug="chart" />
        </div>

        <div className="space-y-4">
          <h2 id="usage" className={h2}>
            {t.usage}
          </h2>
          <UsageCode
            slug="chart"
            react={`import { Chart } from "@/components/ui/chart"

export default function Example() {
  return (
    <Chart
      type="line"
      title="Visitors per month"
      categories={["Jan", "Feb", "Mar", "Apr", "May", "Jun"]}
      series={[
        { name: "Desktop", values: [186, 305, 237, 273, 209, 314] },
        { name: "Mobile", values: [80, 200, 120, 190, 130, 140] },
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

          <div className="space-y-8">
            <div>
              <h3 className="mb-3 text-lg font-medium">{t.areaTitle}</h3>
              <p className="mb-4 text-sm text-muted-foreground">{t.areaText}</p>
              <div className="rounded-lg bg-muted/30 px-4 py-8">
                <Chart
                  type="area"
                  curve="linear"
                  title={t.visitors}
                  categoryHeader={t.categoryHeader}
                  categories={t.months}
                  series={series}
                  className="mx-auto max-w-xl"
                />
              </div>
              <CodeBlock className="mt-4">{`<Chart type="area" curve="linear" categories={months} series={series} />`}</CodeBlock>
            </div>

            <div>
              <h3 className="mb-3 text-lg font-medium">{t.barTitle}</h3>
              <p className="mb-4 text-sm text-muted-foreground">{t.barText}</p>
              <div className="rounded-lg bg-muted/30 px-4 py-8">
                <Chart
                  type="bar"
                  title={t.visitors}
                  categoryHeader={t.categoryHeader}
                  categories={t.months}
                  series={[
                    series[0],
                    { name: t.mobile, values: [80, -40, 120, 190, -30, 140] },
                  ]}
                  className="mx-auto max-w-xl"
                />
              </div>
              <CodeBlock className="mt-4">{`<Chart type="bar" categories={months} series={series} />`}</CodeBlock>
            </div>

            <div>
              <h3 className="mb-3 text-lg font-medium">{t.formatTitle}</h3>
              <p className="mb-4 text-sm text-muted-foreground">
                {t.formatText}
              </p>
              <div className="rounded-lg bg-muted/30 px-4 py-8">
                <Chart
                  type="area"
                  title={t.revenueTitle}
                  categoryHeader={t.categoryHeader}
                  categories={t.months}
                  series={[
                    {
                      name: t.revenue,
                      color: "var(--primary)",
                      values: [12, 18, 15, 24, 31, 28],
                    },
                  ]}
                  formatValue={(v) => `$${v}k`}
                  showLegend={false}
                  className="mx-auto max-w-xl"
                />
              </div>
              <CodeBlock className="mt-4">{`<Chart
  type="area"
  categories={months}
  series={[{ name: "Revenue", color: "var(--primary)", values: [12, 18, 15, 24, 31, 28] }]}
  formatValue={(v) => \`$\${v}k\`}
  showLegend={false}
/>`}</CodeBlock>
            </div>
          </div>
        </div>

        <DocsPropsTable
          props={[
            {
              name: "type",
              type: '"line" | "area" | "bar"',
              default: '"line"',
              description: t.pType,
            },
            {
              name: "categories",
              type: "string[]",
              description: t.pCategories,
            },
            {
              name: "series",
              type: "{ name: string; values: (number | null)[]; color?: string }[]",
              description: t.pSeries,
            },
            {
              name: "curve",
              type: '"linear" | "smooth"',
              default: '"smooth"',
              description: t.pCurve,
            },
            {
              name: "ticks",
              type: "number",
              default: "5",
              description: t.pTicks,
            },
            {
              name: "showGrid",
              type: "boolean",
              default: "true",
              description: t.pGrid,
            },
            {
              name: "showLegend",
              type: "boolean",
              default: "true",
              description: t.pLegend,
            },
            {
              name: "showDots",
              type: "boolean",
              default: "true",
              description: t.pDots,
            },
            {
              name: "tooltip",
              type: "boolean",
              default: "true",
              description: t.pTooltip,
            },
            {
              name: "formatValue",
              type: "(value: number) => string",
              description: t.pFormat,
            },
            {
              name: "title",
              type: "string",
              default: '"Chart"',
              description: t.pTitle,
            },
            {
              name: "categoryHeader",
              type: "string",
              default: '"Category"',
              description: t.pCategoryHeader,
            },
            {
              name: "width",
              type: "number",
              default: "600",
              description: t.pWidth,
            },
            {
              name: "height",
              type: "number",
              default: "300",
              description: t.pHeight,
            },
            {
              name: "duration",
              type: "number",
              default: "900",
              description: t.pDuration,
            },
          ]}
        />
      </div>
    </DocsPage>
  )
}
