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
import { CardFan } from "@/registry/gooseui/ui/card-fan"

type Props = { params: Promise<{ locale: string }> }

const en = {
  title: "Card Fan",
  description:
    "Move across seven cards to lift them in a wave. Pick one to reveal it first, followed by its two neighbours.",
  preview: "Preview",
  installation: "Installation",
  usage: "Usage",
  examples: "Examples",
  single: "Draw one number",
  props: "Props",
  support: "Browser support",
  has: "The hovered or focused card sets the height of its neighbours.",
  colors: "The pattern and shadow follow the theme.",
  size: "The fan and its lettering adapt to the available space.",
  motion:
    "Click a card or use Tab and Enter. Click an open card or press Escape to shuffle. Reduced motion skips the animations.",
  placement:
    "Cards start in the order you provide. A draw wraps around from the last card to the first.",
  cards:
    "Exactly seven cards. Each needs an accessible label and a non-interactive face.",
  back: "Shared back design. Images fill the card at a 2:3 ratio.",
  count: "Number of cards to reveal.",
  onDraw: "Indices in the original array, starting at zero, in reveal order.",
  className: "Extra classes for the container.",
  label: "Choose a card",
  cardLabel: "Card",
  resetLabel: "Shuffle and draw again",
  labels: "Accessible names for the group, numbered cards and replay action.",
}

const content: Dict<typeof en> = {
  en,
  ru: {
    title: "Card Fan",
    description:
      "Проведите курсором по вееру из семи карт. Они приподнимутся волной. Первой откроется выбранная карта, за ней ещё две соседние.",
    preview: "Превью",
    installation: "Установка",
    usage: "Использование",
    examples: "Примеры",
    single: "Вытянуть одно число",
    props: "Параметры",
    support: "Поддержка браузеров",
    has: "Высота соседних карт зависит от того, на какой карте находится курсор или фокус.",
    colors: "Узор и тени подстраиваются под тему.",
    size: "Размер веера и надписей зависит от ширины контейнера.",
    motion:
      "Нажмите на карту мышью или выберите её клавишами Tab и Enter. Чтобы перемешать колоду, нажмите на открытую карту или Esc. При уменьшении движения карты открываются сразу.",
    placement:
      "Изначально карты лежат в порядке массива. Если выбрать последнюю карту, следующей откроется первая.",
    cards:
      "Ровно семь карт. Для каждой задайте подпись и содержимое лицевой стороны без интерактивных элементов.",
    back: "Общая рубашка. Изображение заполнит карту с пропорциями 2:3.",
    count: "Сколько карт открыть за раз.",
    onDraw:
      "Индексы в исходном массиве в порядке открытия. Отсчёт начинается с нуля.",
    className: "Дополнительные классы контейнера.",
    label: "Выберите карту",
    cardLabel: "Карта",
    resetLabel: "Перемешать и выбрать снова",
    labels:
      "Подписи для группы, нумерованных карт и повторного выбора для экранных дикторов.",
  },
}

const example = `import { CardFan } from "@/components/ui/card-fan"

export function Draw() {
  return <CardFan />
}`

const numbers = Array.from({ length: 7 }, (_, i) => ({
  label: String(i + 1),
  face: i + 1,
}))

export async function generateMetadata({ params }: Props) {
  const { locale } = await params
  const t = content[locale as Locale]
  return pageMetadata({
    locale,
    path: "/docs/components/card-fan",
    title: t.title,
    description: t.description,
  })
}

const heading =
  "scroll-m-20 border-b pb-2 text-2xl font-semibold tracking-tight"

export default async function CardFanPage({ params }: Props) {
  const { locale } = await params
  setRequestLocale(locale)
  const t = content[locale as Locale]
  const labels = {
    label: t.label,
    cardLabel: t.cardLabel,
    resetLabel: t.resetLabel,
  }
  const toc = [
    { id: "browser-support", title: t.support, level: 2 },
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
        <p className="text-muted-foreground">{t.description}</p>
        <BrowserSupport
          title={t.support}
          features={[
            { featureId: "has", description: t.has },
            { featureId: "color-mix", description: t.colors },
            { featureId: "container-queries", description: t.size },
          ]}
        />
        <div className="space-y-4">
          <h2 id="preview" className={heading}>
            {t.preview}
          </h2>
          <div className="flex justify-center rounded-lg bg-muted/30 px-4 py-12">
            <CardFan {...labels} />
          </div>
          <p className="text-sm text-muted-foreground">{t.motion}</p>
        </div>
        <div className="space-y-4">
          <h2 id="installation" className={heading}>
            {t.installation}
          </h2>
          <CodeInstall slug="card-fan" />
        </div>
        <div className="space-y-4">
          <h2 id="usage" className={heading}>
            {t.usage}
          </h2>
          <p>{t.placement}</p>
          <UsageCode slug="card-fan" react={example} />
        </div>
        <div className="space-y-4">
          <h2 id="examples" className={heading}>
            {t.examples}
          </h2>
          <h3 className="text-lg font-medium">{t.single}</h3>
          <div className="flex justify-center rounded-lg bg-muted/30 px-4 py-12">
            <CardFan {...labels} count={1} cards={numbers} back="?" />
          </div>
          <CodeBlock>{`const numbers = Array.from({ length: 7 }, (_, i) => ({
  label: String(i + 1),
  face: i + 1,
}))

<CardFan count={1} cards={numbers} back="?" />`}</CodeBlock>
        </div>
        <DocsPropsTable
          props={[
            { name: "cards", type: "readonly FanCard[]", description: t.cards },
            { name: "back", type: "ReactNode", description: t.back },
            {
              name: "count",
              type: "1 | 3",
              default: "3",
              description: t.count,
            },
            {
              name: "onDraw",
              type: "(indices: number[]) => void",
              description: t.onDraw,
            },
            {
              name: "label, cardLabel, resetLabel",
              type: "string",
              description: t.labels,
            },
            { name: "className", type: "string", description: t.className },
          ]}
        />
      </div>
    </DocsPage>
  )
}
