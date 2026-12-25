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
import { InfiniteGrid } from "@/registry/gooseui/ui/infinite-grid"
import { InfiniteGridDemo } from "./infinite-grid-demo"

type Props = { params: Promise<{ locale: string }> }
const en = {
  title: "Infinite Grid",
  description:
    "Drag a grid of pictures or cards in any direction. The items repeat, so the grid has no edge.",
  preview: "Preview",
  installation: "Installation",
  usage: "Usage",
  examples: "Examples",
  props: "Props",
  browser: "Browser support",
  start:
    "New cells fade in and grow. Older browsers show them without the transition.",
  cq: "The cell size follows the width of the grid.",
  notes:
    "Drag the grid, let go and it glides to a stop. Arrow keys move it by one cell. Only the visible cells are in the page.",
  links: "Cards with links",
  linksText:
    "Items with href open on click, a drag does not open them. Tab goes through the items once and brings each one to the centre.",
  wheel: "Full screen with the wheel",
  wheelText:
    "Turn on wheel when the grid fills the screen. Inside a long page leave it off, otherwise the page stops scrolling while the pointer is over the grid.",
  prop0:
    "Unique id, label for screen readers and content: a picture, an icon or a card. Optional href.",
  prop1: "Cell size, any CSS length. cqi units follow the width of the grid.",
  prop2: "Move the grid with the mouse wheel or trackpad.",
  prop3: "Accessible name of the grid.",
  prop4: "Hint for screen readers.",
  prop5: "Extra classes on the wrapper. Set the height here.",
}
const content: Dict<typeof en> = {
  en,
  ru: {
    title: "Infinite Grid",
    description:
      "Сетка картинок или карточек, которую можно тянуть в любую сторону. Элементы повторяются, поэтому края у неё нет.",
    preview: "Превью",
    installation: "Установка",
    usage: "Использование",
    examples: "Примеры",
    props: "Свойства",
    browser: "Поддержка браузеров",
    start:
      "Новые ячейки плавно появляются и растут. Старые браузеры показывают их сразу.",
    cq: "Размер ячейки зависит от ширины сетки.",
    notes:
      "Потяните сетку и отпустите: она проедет ещё немного и остановится. Стрелки сдвигают её на одну ячейку. На странице есть только видимые ячейки.",
    links: "Карточки со ссылками",
    linksText:
      "Элемент с href открывается по клику, а при перетаскивании не открывается. Tab проходит каждый элемент один раз и ставит его в центр.",
    wheel: "На весь экран с колёсиком",
    wheelText:
      "Включайте wheel, если сетка занимает весь экран. На длинной странице лучше не включать: пока курсор над сеткой, страница не прокручивается.",
    prop0:
      "Уникальный id, label для программ чтения с экрана и content: картинка, иконка или карточка. Дополнительно href.",
    prop1:
      "Размер ячейки, любая длина CSS. Единицы cqi считаются от ширины сетки.",
    prop2: "Двигать сетку колёсиком мыши или тачпадом.",
    prop3: "Доступное имя сетки.",
    prop4: "Подсказка для программ чтения с экрана.",
    prop5: "Дополнительные классы обёртки. Здесь задаётся высота.",
  },
}
const heading =
  "scroll-m-20 border-b pb-2 text-2xl font-semibold tracking-tight"
export async function generateMetadata({ params }: Props) {
  const { locale } = await params
  return pageMetadata({
    locale,
    path: "/docs/components/infinite-grid",
    title: "Infinite Grid",
    description: content[locale as Locale].description,
  })
}

const pages = [
  ["button", "Button", "Кнопка"],
  ["calendar", "Calendar", "Календарь"],
  ["carousel", "Carousel", "Карусель"],
  ["tabs", "Tabs", "Вкладки"],
  ["avatar", "Avatar", "Аватар"],
  ["marquee", "Marquee", "Бегущая строка"],
  ["rating", "Rating", "Рейтинг"],
]

export default async function Page({ params }: Props) {
  const { locale } = await params
  setRequestLocale(locale)
  const t = content[locale as Locale]
  const ru = locale === "ru"
  const cards = pages.map(([slug, name, title]) => ({
    id: slug,
    label: ru ? title : name,
    href: `/${locale}/docs/components/${slug}`,
    content: (
      <span className="grid size-full place-items-center rounded-lg border bg-background p-2 text-center font-medium text-sm">
        {ru ? title : name}
      </span>
    ),
  }))

  const toc = [
    { id: "browser-support", title: t.browser, level: 2 },
    ...(["preview", "installation", "usage", "examples", "props"] as const).map(
      (id) => ({ id, title: t[id], level: 2 }),
    ),
  ]
  return (
    <DocsPage toc={toc}>
      <div className="space-y-8">
        <DocsPageNav title={t.title} />
        <p className="text-muted-foreground">{t.description}</p>
        <BrowserSupport
          title={t.browser}
          features={[
            { featureId: "starting-style", description: t.start },
            { featureId: "container-queries", description: t.cq },
          ]}
        />
        <div className="space-y-4">
          <h2 id="preview" className={heading}>
            {t.preview}
          </h2>
          <InfiniteGridDemo ru={ru} />
        </div>
        <div className="space-y-4">
          <h2 id="installation" className={heading}>
            {t.installation}
          </h2>
          <CodeInstall slug="infinite-grid" />
        </div>
        <div className="space-y-4">
          <h2 id="usage" className={heading}>
            {t.usage}
          </h2>
          <p className="text-sm text-muted-foreground">{t.notes}</p>
          <UsageCode
            slug="infinite-grid"
            react={`import { InfiniteGrid } from "@/components/ui/infinite-grid"

const items = [
  { id: "car", label: "Car", content: <img src="/car.webp" alt="" /> },
  { id: "radio", label: "Radio", content: <img src="/radio.webp" alt="" /> },
  { id: "heart", label: "Heart", content: <img src="/heart.webp" alt="" /> },
]

export function Example() {
  return <InfiniteGrid items={items} />
}`}
          />
        </div>
        <div className="space-y-4">
          <h2 id="examples" className={heading}>
            {t.examples}
          </h2>
          <h3 className="text-lg font-medium">{t.links}</h3>
          <p className="text-sm text-muted-foreground">{t.linksText}</p>
          <InfiniteGrid
            items={cards}
            cellSize="9rem"
            className="h-80"
            label={t.links}
            instructions={
              ru
                ? "Тяните сетку или двигайте её стрелками."
                : "Drag or use the arrow keys to move the grid."
            }
          />
          <CodeBlock>{`<InfiniteGrid
  cellSize="9rem"
  className="h-80"
  items={[{ id: "button", label: "Button", href: "/button", content: <Card /> }]}
/>`}</CodeBlock>
          <h3 className="text-lg font-medium">{t.wheel}</h3>
          <p className="text-sm text-muted-foreground">{t.wheelText}</p>
          <CodeBlock>{`<InfiniteGrid items={items} wheel className="h-svh max-h-none rounded-none" />`}</CodeBlock>
        </div>
        <DocsPropsTable
          props={[
            {
              name: "items",
              type: "InfiniteGridItem[]",
              default: "—",
              description: t.prop0,
            },
            {
              name: "cellSize",
              type: "string",
              default: "clamp(7rem, 16cqi, 13rem)",
              description: t.prop1,
            },
            {
              name: "wheel",
              type: "boolean",
              default: "false",
              description: t.prop2,
            },
            {
              name: "label",
              type: "string",
              default: "Infinite grid",
              description: t.prop3,
            },
            {
              name: "instructions",
              type: "string",
              default: "Drag or use the arrow keys to move the grid.",
              description: t.prop4,
            },
            {
              name: "className",
              type: "string",
              default: "—",
              description: t.prop5,
            },
          ]}
        />
      </div>
    </DocsPage>
  )
}
