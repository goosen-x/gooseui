import { setRequestLocale } from "next-intl/server"
import { CodeBlock } from "@/components/docs/code-block"
import { DocsPage } from "@/components/docs/docs-page"
import { DocsPageNav } from "@/components/docs/docs-page-nav"
import { CodeInstall, UsageCode } from "@/components/docs/usage-code"
import type { Dict } from "@/i18n/dict"
import type { Locale } from "@/i18n/routing"
import { pageMetadata } from "@/lib/seo/page-metadata"
import {
  ScratchCardCouponDemo,
  ScratchCardCustomDemo,
  ScratchCardFinishesDemo,
  ScratchCardHoverDemo,
  ScratchCardResetDemo,
} from "./scratch-card-demo"

type Props = { params: Promise<{ locale: string }> }

const en = {
  title: "Scratch Card",
  description:
    "Content under an erasable canvas layer, like a scratch-off ticket or coupon.",
  intro:
    "Content hidden under a scratch-off layer, like a lottery ticket or a coupon. The layer is painted on a 2D canvas and erased with a mouse, pen or finger. The content is in the HTML from the server but stays inert and hidden from screen readers until it is revealed, and a keyboard button reveals it without scratching.",
  preview: "Preview",
  installation: "Installation",
  usage: "Usage",
  examples: "Examples",
  finishesTitle: "Finishes",
  finishesText:
    "foil follows your shadcn tokens. silver, gold and holographic are decorative palettes. Here the layer comes back two seconds after a reveal (resetDelay).",
  hoverTitle: "Hover mode",
  hoverText:
    'With trigger="hover" a moving mouse erases without pressing. Touch screens always drag.',
  customTitle: "Custom content and colors",
  customText:
    "Any markup goes inside. The layer colors are CSS variables, so a card can override them through style.",
  resetTitle: "Imperative reveal and reset",
  resetText: "A ref exposes reveal() and reset().",
  accessibilityTitle: "Accessibility",
  accessibilityItems: [
    "Until the reveal the content is inert and aria-hidden, so Tab and screen readers skip it.",
    "A Reveal button is reachable with Tab, appears on focus and on hover, and reveals on Enter or Space. Focus then moves to the content.",
    "The layer, the shimmer and the flakes are hidden for prefers-reduced-motion: reduce (the shimmer and the fade), and flakes are not spawned.",
    "The layer uses touch-action: none, so a touch that starts on it scratches instead of scrolling the page.",
  ],
  notesTitle: "Notes",
  notesItems: [
    "Resizing keeps the erased shape and scales it to the new size.",
    "Layer colors are read from CSS when it is painted. After a theme switch the layer keeps the old colors until it is reset.",
    "Callbacks are plain functions, so pass them from a client component.",
  ],
  props: "Props",
  propsHeaders: {
    prop: "Prop",
    type: "Type",
    default: "Default",
    description: "Description",
  },
  propChildren: "Content under the layer (required)",
  propFinish:
    "Layer look. foil uses shadcn tokens, the rest are decorative palettes",
  propLabel: "Text on the layer. An empty string hides it",
  propRevealLabel: "Text and accessible name of the keyboard reveal button",
  propBrushSize: "Eraser diameter in CSS pixels",
  propTrigger:
    "press erases while a pointer is down, hover also erases under a moving mouse",
  propThreshold:
    "Erased share (0 to 1) at which the rest of the layer fades out",
  propShimmer: "Glint across the layer until the first scratch",
  propFlakes: "Small flakes that fly off the eraser",
  propResetDelay:
    "Milliseconds after a reveal before the layer returns. 0 keeps it revealed",
  propOnScratch: "Erased share (0 to 1), called at most every ~120 ms",
  propOnReveal: "Called once when the content is revealed",
  propRef: "Handle with reveal() and reset()",
  propClassName:
    "Extra classes. The card takes its size from the content; set a height or width here",
  cssVars: "CSS variables",
  cssVarsText:
    "--scratch-1 to --scratch-4 are the gradient stops, --scratch-text is the label and grain color, --scratch-shine is the shimmer and highlight color.",
}

const content: Dict<typeof en> = {
  en,
  ru: {
    title: "Scratch Card",
    description:
      "Контент под стираемым слоем на canvas, как у лотерейного билета или купона.",
    intro:
      "Контент под защитным слоем, как у лотерейного билета или купона. Слой рисуется на 2D canvas и стирается мышью, пером или пальцем. Контент приходит в HTML с сервера, но до раскрытия остаётся неактивным и скрытым от скринридеров, а кнопка с клавиатуры раскрывает его без стирания.",
    preview: "Превью",
    installation: "Установка",
    usage: "Использование",
    examples: "Примеры",
    finishesTitle: "Отделки",
    finishesText:
      "foil берёт цвета из токенов shadcn. silver, gold и holographic это декоративные палитры. Здесь слой возвращается через две секунды после раскрытия (resetDelay).",
    hoverTitle: "Режим наведения",
    hoverText:
      'С trigger="hover" мышь стирает при движении, без нажатия. На тач-экранах всегда перетаскивание.',
    customTitle: "Своё содержимое и цвета",
    customText:
      "Внутрь можно положить любую разметку. Цвета слоя это CSS-переменные, карточка переопределяет их через style.",
    resetTitle: "Раскрытие и сброс из кода",
    resetText: "Через ref доступны reveal() и reset().",
    accessibilityTitle: "Доступность",
    accessibilityItems: [
      "До раскрытия контент inert и aria-hidden, поэтому Tab и скринридеры его пропускают.",
      "Кнопка Reveal доступна по Tab, появляется при фокусе и наведении и раскрывает по Enter или Пробелу. Фокус после этого переходит на контент.",
      "При prefers-reduced-motion: reduce отключаются блик и плавное исчезновение, а хлопья не создаются.",
      "У слоя touch-action: none, поэтому касание, начатое на нём, стирает, а не прокручивает страницу.",
    ],
    notesTitle: "Заметки",
    notesItems: [
      "При изменении размера стёртая форма сохраняется и масштабируется.",
      "Цвета слоя читаются из CSS при отрисовке. После смены темы слой сохраняет старые цвета до сброса.",
      "Колбэки это обычные функции, передавайте их из клиентского компонента.",
    ],
    props: "Пропсы",
    propsHeaders: {
      prop: "Проп",
      type: "Тип",
      default: "По умолчанию",
      description: "Описание",
    },
    propChildren: "Контент под слоем (обязателен)",
    propFinish:
      "Вид слоя. foil берёт токены shadcn, остальные это декоративные палитры",
    propLabel: "Подпись на слое. Пустая строка скрывает её",
    propRevealLabel: "Текст и доступное имя кнопки раскрытия с клавиатуры",
    propBrushSize: "Диаметр ластика в CSS-пикселях",
    propTrigger:
      "press стирает при нажатии, hover стирает ещё и под движущейся мышью",
    propThreshold: "Доля стёртого (0..1), после которой остаток слоя исчезает",
    propShimmer: "Блик по слою до первого стирания",
    propFlakes: "Мелкие хлопья, отлетающие от ластика",
    propResetDelay:
      "Миллисекунды после раскрытия до возврата слоя. 0 оставляет раскрытым",
    propOnScratch: "Доля стёртого (0..1), вызывается не чаще раза в ~120 мс",
    propOnReveal: "Вызывается один раз при раскрытии",
    propRef: "Объект с методами reveal() и reset()",
    propClassName:
      "Дополнительные классы. Размер карточки задаёт контент; высоту или ширину задавайте здесь",
    cssVars: "CSS-переменные",
    cssVarsText:
      "--scratch-1 ... --scratch-4 это стопы градиента, --scratch-text цвет подписи и зерна, --scratch-shine цвет блика.",
  },
}

export async function generateMetadata({ params }: Props) {
  const { locale } = await params
  const t = content[locale as Locale]
  return pageMetadata({
    locale,
    path: "/docs/components/scratch-card",
    title: t.title,
    description: t.description,
  })
}

const h2 = "scroll-m-20 border-b pb-2 text-2xl font-semibold tracking-tight"

export default async function ScratchCardPage({ params }: Props) {
  const { locale } = await params
  setRequestLocale(locale)
  const t = content[locale as Locale]

  const toc = [
    { id: "preview", title: t.preview, level: 2 },
    { id: "installation", title: t.installation, level: 2 },
    { id: "usage", title: t.usage, level: 2 },
    { id: "examples", title: t.examples, level: 2 },
    { id: "props", title: t.props, level: 2 },
    { id: "accessibility", title: t.accessibilityTitle, level: 2 },
    { id: "notes", title: t.notesTitle, level: 2 },
  ]

  const rows: [string, string, string, string][] = [
    ["children", "ReactNode", "-", t.propChildren],
    [
      "finish",
      '"foil" | "silver" | "gold" | "holographic"',
      '"foil"',
      t.propFinish,
    ],
    ["label", "string", '"Scratch to reveal"', t.propLabel],
    ["revealLabel", "string", '"Reveal"', t.propRevealLabel],
    ["brushSize", "number", "24", t.propBrushSize],
    ["trigger", '"press" | "hover"', '"press"', t.propTrigger],
    ["threshold", "number", "0.6", t.propThreshold],
    ["shimmer", "boolean", "true", t.propShimmer],
    ["flakes", "boolean", "true", t.propFlakes],
    ["resetDelay", "number", "0", t.propResetDelay],
    ["onScratch", "(progress: number) => void", "-", t.propOnScratch],
    ["onReveal", "() => void", "-", t.propOnReveal],
    ["ref", "Ref<ScratchCardHandle>", "-", t.propRef],
    ["className", "string", "-", t.propClassName],
  ]

  const example = (
    title: string,
    text: string,
    demo: React.ReactNode,
    code: string,
  ) => (
    <div>
      <h3 className="mb-3 text-lg font-medium">{title}</h3>
      <p className="mb-4 text-sm text-muted-foreground">{text}</p>
      <div className="flex justify-center rounded-lg bg-muted/30 py-8">
        {demo}
      </div>
      <CodeBlock className="mt-4">{code}</CodeBlock>
    </div>
  )

  return (
    <DocsPage toc={toc}>
      <div className="space-y-8">
        <DocsPageNav title={t.title} />

        <p className="text-muted-foreground">{t.intro}</p>

        <div className="space-y-4">
          <h2 id="preview" className={h2}>
            {t.preview}
          </h2>
          <div className="flex justify-center rounded-lg bg-muted/30 py-12">
            <ScratchCardCouponDemo />
          </div>
        </div>

        <div className="space-y-4">
          <h2 id="installation" className={h2}>
            {t.installation}
          </h2>
          <CodeInstall slug="scratch-card" />
        </div>

        <div className="space-y-4">
          <h2 id="usage" className={h2}>
            {t.usage}
          </h2>
          <UsageCode
            slug="scratch-card"
            react={`import { ScratchCard } from "@/components/ui/scratch-card"

export default function Example() {
  return (
    <ScratchCard className="w-72" onReveal={() => console.log("revealed")}>
      <div className="p-6 text-center">
        <p className="text-4xl font-bold">-40%</p>
        <code>GOOSE40</code>
      </div>
    </ScratchCard>
  )
}`}
          />
        </div>

        <div className="space-y-4">
          <h2 id="examples" className={h2}>
            {t.examples}
          </h2>
          <div className="space-y-8">
            {example(
              t.finishesTitle,
              t.finishesText,
              <ScratchCardFinishesDemo />,
              `<ScratchCard finish="gold" resetDelay={2000}>…</ScratchCard>
{/* "foil" | "silver" | "gold" | "holographic" */}`,
            )}
            {example(
              t.hoverTitle,
              t.hoverText,
              <ScratchCardHoverDemo />,
              `<ScratchCard trigger="hover" brushSize={32}>…</ScratchCard>`,
            )}
            {example(
              t.customTitle,
              t.customText,
              <ScratchCardCustomDemo />,
              `<ScratchCard
  finish="gold"
  style={{ "--scratch-text": "oklch(0.3 0.1 60)" } as React.CSSProperties}
>
  <PartyPopper className="size-10" />
  <p>You won a free month</p>
</ScratchCard>`,
            )}
            {example(
              t.resetTitle,
              t.resetText,
              <ScratchCardResetDemo />,
              `const ref = React.useRef<ScratchCardHandle>(null)

<ScratchCard ref={ref}>…</ScratchCard>
<Button onClick={() => ref.current?.reveal()}>Reveal</Button>
<Button onClick={() => ref.current?.reset()}>Reset</Button>`,
            )}
          </div>
        </div>

        <div className="space-y-4">
          <h2 id="props" className={h2}>
            {t.props}
          </h2>
          <div className="overflow-x-auto rounded-lg border">
            <table className="w-full min-w-[500px] text-sm">
              <thead className="bg-muted">
                <tr>
                  <th className="p-3 text-left font-medium">
                    {t.propsHeaders.prop}
                  </th>
                  <th className="p-3 text-left font-medium">
                    {t.propsHeaders.type}
                  </th>
                  <th className="p-3 text-left font-medium">
                    {t.propsHeaders.default}
                  </th>
                  <th className="p-3 text-left font-medium">
                    {t.propsHeaders.description}
                  </th>
                </tr>
              </thead>
              <tbody>
                {rows.map(([name, type, def, description]) => (
                  <tr key={name} className="border-t">
                    <td className="p-3 font-mono text-xs">{name}</td>
                    <td className="p-3 font-mono text-xs">{type}</td>
                    <td className="p-3 font-mono text-xs">{def}</td>
                    <td className="p-3">{description}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <h3 className="text-lg font-medium">{t.cssVars}</h3>
          <p className="text-sm text-muted-foreground">{t.cssVarsText}</p>
        </div>

        <div className="space-y-4">
          <h2 id="accessibility" className={h2}>
            {t.accessibilityTitle}
          </h2>
          <ul className="list-disc space-y-2 pl-6 text-sm text-muted-foreground">
            {t.accessibilityItems.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </div>

        <div className="space-y-4">
          <h2 id="notes" className={h2}>
            {t.notesTitle}
          </h2>
          <ul className="list-disc space-y-2 pl-6 text-sm text-muted-foreground">
            {t.notesItems.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </div>
      </div>
    </DocsPage>
  )
}
