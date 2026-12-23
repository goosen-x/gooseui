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
import { DynamicGridGalleryDemo } from "./dynamic-grid-gallery-demo"

type Props = { params: Promise<{ locale: string }> }
const en = {
  title: "Dynamic Grid Gallery",
  description: "A CSS photo gallery with one or two rows and expanding tiles.",
  intro:
    "Show up to six photos in a single row or a 3 × 2 grid. Hover over a tile or focus it with the keyboard to expand it. In one row, only the widths change. In two rows, the active row and column grow. The transitions respect reduced motion.",
  browser: "Browser Support",
  browserText:
    "Uses :has() to expand the active tile and prioritize keyboard focus over hover. The photos remain visible without :has().",
  preview: "Preview",
  oneRow: "One row",
  twoRows: "Two rows",
  installation: "Installation",
  usage: "Usage",
  examples: "Examples",
  exampleText:
    "Set rows={1} for a single row with a fixed tile height. Adjust expand for the active tile width, and duration and easing for the transition.",
  expandDefault: "3 in one row, 1.95 in two rows",
  props: "Props",
  p0: "Six photos with src and descriptive alt; optional title and href. Up to six items are shown.",
  rows: "Number of rows. A single row expands horizontally only.",
  p1: "Weight of the expanded tile, clamped to 1–3.",
  duration: "Transition duration in milliseconds. Use 0 for an instant change.",
  easing: "CSS timing function used for expansion and collapse.",
  p2: "Accessible name for the gallery region.",
  p3: "Width and other classes on the grid.",
  p4: "Inline styles, for example blockSize to set the height in single-row mode.",
}
const content: Dict<typeof en> = {
  en,
  ru: {
    title: "Dynamic Grid Gallery",
    description:
      "Фотогалерея на CSS с одной или двумя строками и увеличивающимися плитками.",
    intro:
      "До шести фото в одной строке или сетке 3 × 2. Наведите курсор на плитку или выберите её с клавиатуры, чтобы увеличить фото. В одной строке меняется только ширина плиток, в двух строках растут активная строка и колонка. Анимация учитывает настройку уменьшения движения.",
    browser: "Поддержка браузеров",
    browserText:
      "Использует :has() для увеличения активной плитки. Фокус с клавиатуры имеет приоритет над наведением. Без :has() фотографии остаются видимыми.",
    preview: "Превью",
    oneRow: "Одна строка",
    twoRows: "Две строки",
    installation: "Установка",
    usage: "Использование",
    examples: "Примеры",
    exampleText:
      "Задайте rows={1} для одной строки с постоянной высотой. Проп expand управляет шириной активной плитки, а duration и easing — её анимацией.",
    expandDefault: "3 в одной строке, 1.95 в двух строках",
    props: "Пропсы",
    p0: "Шесть фотографий с src и описательным alt; необязательными title и href. Отображаются до шести элементов.",
    rows: "Количество строк. В одной строке плитка увеличивается только в ширину.",
    p1: "Вес увеличенной плитки, ограниченный диапазоном 1–3.",
    duration:
      "Длительность перехода в миллисекундах. Значение 0 отключает переход.",
    easing: "Кривая CSS для увеличения и сжатия плиток.",
    p2: "Доступное имя области галереи.",
    p3: "Ширина и другие классы сетки.",
    p4: "Инлайновые стили. Например, blockSize задаёт высоту для одной строки.",
  },
}
const h2 = "scroll-m-20 border-b pb-2 text-2xl font-semibold tracking-tight"

export async function generateMetadata({ params }: Props) {
  const { locale } = await params
  const t = content[locale as Locale]
  return pageMetadata({
    locale,
    path: "/docs/components/dynamic-grid-gallery",
    title: t.title,
    description: t.description,
  })
}

export default async function ComponentPage({ params }: Props) {
  const { locale } = await params
  setRequestLocale(locale)
  const t = content[locale as Locale]
  const toc = [
    { id: "browser-support", title: t.browser, level: 2 },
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
          title={t.browser}
          features={[{ featureId: "has", description: t.browserText }]}
        />
        <div className="space-y-4">
          <h2 id="preview" className={h2}>
            {t.preview}
          </h2>
          <div className="space-y-6">
            {([1, 2] as const).map((rows) => {
              const label = rows === 1 ? t.oneRow : t.twoRows
              return (
                <div key={rows} className="space-y-3">
                  <h3 className="text-lg font-medium">{label}</h3>
                  <div className="flex justify-center rounded-lg bg-muted/30 px-4 py-8">
                    <DynamicGridGalleryDemo
                      locale={locale}
                      rows={rows}
                      label={label}
                    />
                  </div>
                </div>
              )
            })}
          </div>
        </div>
        <div className="space-y-4">
          <h2 id="installation" className={h2}>
            {t.installation}
          </h2>
          <CodeInstall slug="dynamic-grid-gallery" />
        </div>
        <div className="space-y-4">
          <h2 id="usage" className={h2}>
            {t.usage}
          </h2>
          <UsageCode
            slug="dynamic-grid-gallery"
            react={
              'import { DynamicGridGallery } from "@/components/ui/dynamic-grid-gallery"\n\n<DynamicGridGallery\n  aria-label="Travel photographs"\n  items={[\n    { src: "/photos/dunes.jpg", alt: "Sand dunes", title: "Sand dunes" },\n    { src: "/photos/lake.jpg", alt: "Alpine lake", title: "Alpine lake" },\n    { src: "/photos/forest.jpg", alt: "Forest canopy", title: "Forest canopy" },\n    { src: "/photos/mountain.jpg", alt: "Mountain peak", title: "Mountain peak" },\n    { src: "/photos/valley.jpg", alt: "Mountain valley", title: "Mountain valley" },\n    { src: "/photos/ocean.jpg", alt: "Ocean waves", title: "Ocean waves" },\n  ]}\n/>'
            }
          />
        </div>
        <div className="space-y-4">
          <h2 id="examples" className={h2}>
            {t.examples}
          </h2>
          <h3 className="text-lg font-medium">{t.oneRow}</h3>
          <p className="text-sm text-muted-foreground">{t.exampleText}</p>
          <CodeBlock>
            {
              '<DynamicGridGallery\n  rows={1}\n  duration={500}\n  easing="cubic-bezier(0.37, 0, 0.63, 1)"\n  items={photos.map(({ src, alt }) => ({ src, alt }))}\n/>'
            }
          </CodeBlock>
        </div>
        <DocsPropsTable
          props={[
            {
              name: "items",
              type: "DynamicGridGalleryItem[]",
              default: "required",
              description: t.p0,
            },
            {
              name: "rows",
              type: "1 | 2",
              default: "2",
              description: t.rows,
            },
            {
              name: "expand",
              type: "number",
              default: t.expandDefault,
              description: t.p1,
            },
            {
              name: "duration",
              type: "number",
              default: "450",
              description: t.duration,
            },
            {
              name: "easing",
              type: "string",
              default: '"ease"',
              description: t.easing,
            },
            {
              name: "aria-label",
              type: "string",
              default: "\u2014",
              description: t.p2,
            },
            {
              name: "className",
              type: "string",
              default: "\u2014",
              description: t.p3,
            },
            {
              name: "style",
              type: "CSSProperties",
              default: "\u2014",
              description: t.p4,
            },
          ]}
        />
      </div>
    </DocsPage>
  )
}
