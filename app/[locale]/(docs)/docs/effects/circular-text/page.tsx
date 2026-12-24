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
  CircularTextCueDemo,
  CircularTextGraphemeDemo,
  CircularTextHeroDemo,
  CircularTextMotionDemo,
} from "./circular-text-demo"

type Props = { params: Promise<{ locale: string }> }

const en = {
  title: "Circular Text",
  description: "Text laid out on a circle that slowly rotates",
  intro:
    "Text laid out along a circle, turning slowly around any content in the middle. It is a server component with no JavaScript: the text is split into graphemes on the server (so emoji, flags and skin tones stay whole), and every letter is rotated by 360deg / n * i in CSS. The whole ring is hidden from assistive technology and the full text is read once as a single string.",
  browserSupport: "Browser Support",
  supportDescription:
    "Turns the ring with the rotate property, so it never conflicts with transform.",
  preview: "Preview",
  previewNote:
    "The whole block is a link. On hover the arrow leaves up and to the right while its copy arrives from the bottom left, and the block springs up. The arrow swap and the spring are demo classes (group-hover), not part of the component.",
  installation: "Installation",
  usage: "Usage",
  examples: "Examples",
  cueTitle: "Scroll cue",
  cueText:
    "A separator closes the loop so the seam looks even. Letter-spacing and uppercase come from textClassName.",
  motionTitle: "Direction, speed and pause",
  motionText:
    "direction reverses the turn, duration sets seconds per revolution, pauseOnHover stops the ring under the pointer, with CSS only. With reduced motion the ring stays still.",
  graphemeTitle: "Emoji and graphemes",
  graphemeText:
    "Intl.Segmenter splits text by user-perceived characters. Each flag is two regional-indicator code points, yet it takes one place on the circle instead of falling apart into two letters. The same goes for a family emoji or a skin tone. Without Intl.Segmenter the server falls back to Array.from.",
  props: "Props",
  propText: "Full text, also read by screen readers as one piece",
  propChildren: "Content in the center of the circle",
  propSize: "Diameter in px. The default font size is size * 0.11",
  propDuration: "Seconds per full turn",
  propDirection: "Direction of rotation",
  propPause: "Pause the rotation while the pointer is over the component",
  propSeparator: "Appended after the text so the seam looks even",
  propClassName: "Classes for the root element",
  propTextClassName:
    "Classes for the ring with letters: letter-spacing, uppercase, font size",
  propRest: "Other div attributes (style, id, data-*, aria-*)",
}

const content: Dict<typeof en> = {
  en,
  ru: {
    title: "Круговой текст",
    description: "Текст по окружности, медленно вращающийся",
    intro:
      "Текст, разложенный по окружности, который медленно вращается вокруг любого содержимого в центре. Серверный компонент без JavaScript: текст режется на графемы на сервере (эмодзи, флаги и оттенки кожи не разваливаются), а каждая буква поворачивается на 360deg / n * i в CSS. Всё кольцо скрыто от вспомогательных технологий, полный текст читается один раз цельной строкой.",
    browserSupport: "Поддержка браузеров",
    supportDescription:
      "Кольцо вращается свойством rotate, поэтому не конфликтует с transform.",
    preview: "Превью",
    previewNote:
      "Весь блок является ссылкой. При наведении стрелка уезжает вверх-вправо, а её копия приезжает снизу-слева, и блок пружинисто увеличивается. Смена стрелок и пружина это классы демо (group-hover), а не часть компонента.",
    installation: "Установка",
    usage: "Использование",
    examples: "Примеры",
    cueTitle: "Подсказка прокрутки",
    cueText:
      "Разделитель замыкает круг, чтобы стык выглядел ровно. Разрядка и верхний регистр задаются через textClassName.",
    motionTitle: "Направление, скорость и пауза",
    motionText:
      "direction меняет направление, duration задаёт секунды на оборот, pauseOnHover останавливает кольцо под курсором средствами CSS. При reduced motion кольцо неподвижно.",
    graphemeTitle: "Эмодзи и графемы",
    graphemeText:
      "Intl.Segmenter режет текст по воспринимаемым символам. Каждый флаг состоит из двух кодовых точек, но занимает одно место на окружности и не распадается на две буквы. Так же целыми остаются эмодзи семьи и оттенки кожи. Без Intl.Segmenter сервер использует Array.from.",
    props: "Пропсы",
    propText: "Полный текст, скринридеры читают его цельным куском",
    propChildren: "Содержимое в центре круга",
    propSize: "Диаметр в px. Размер шрифта по умолчанию равен size * 0.11",
    propDuration: "Секунд на полный оборот",
    propDirection: "Направление вращения",
    propPause: "Останавливать вращение при наведении курсора",
    propSeparator: "Добавляется после текста, чтобы стык выглядел ровно",
    propClassName: "Классы корневого элемента",
    propTextClassName:
      "Классы кольца с буквами: разрядка, верхний регистр, размер шрифта",
    propRest: "Остальные атрибуты div (style, id, data-*, aria-*)",
  },
}

const h2 = "scroll-m-20 border-b pb-2 text-2xl font-semibold tracking-tight"
const box = "flex justify-center py-12 bg-muted/30 rounded-lg"

export async function generateMetadata({ params }: Props) {
  const { locale } = await params
  const t = content[locale as Locale]
  return pageMetadata({
    locale,
    path: "/docs/effects/circular-text",
    title: t.title,
    description: t.description,
  })
}

export default async function CircularTextPage({ params }: Props) {
  const { locale } = await params
  setRequestLocale(locale)
  const l = locale as Locale
  const t = content[l]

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
              description: t.supportDescription,
            },
          ]}
        />

        <div className="space-y-4">
          <h2 id="preview" className={h2}>
            {t.preview}
          </h2>
          <div className={box}>
            <CircularTextHeroDemo locale={l} />
          </div>
          <p className="text-sm text-muted-foreground">{t.previewNote}</p>
        </div>

        <div className="space-y-4">
          <h2 id="installation" className={h2}>
            {t.installation}
          </h2>
          <CodeInstall slug="circular-text" />
        </div>

        <div className="space-y-4">
          <h2 id="usage" className={h2}>
            {t.usage}
          </h2>
          <UsageCode
            slug="circular-text"
            react={`import { CircularText } from "@/components/ui/circular-text"

export default function Example() {
  return (
    <CircularText text="Discover your dream property · " size={200} textClassName="text-[22px] font-medium">
      <ArrowUpRight aria-hidden="true" />
    </CircularText>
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
              <h3 className="text-lg font-medium mb-3">{t.cueTitle}</h3>
              <p className="text-sm text-muted-foreground mb-4">{t.cueText}</p>
              <div className="flex justify-center py-8 bg-muted/30 rounded-lg">
                <CircularTextCueDemo locale={l} />
              </div>
              <CodeBlock className="mt-4">{`<CircularText
  text="Scroll to explore the library"
  separator=" • "
  size={180}
  textClassName="text-[13px] font-medium uppercase tracking-[0.15em]"
>
  <Button asChild size="icon" className="size-14 rounded-full">
    <a href="#installation" aria-label="Scroll to the installation section">
      <ArrowDown />
    </a>
  </Button>
</CircularText>`}</CodeBlock>
            </div>

            <div>
              <h3 className="text-lg font-medium mb-3">{t.motionTitle}</h3>
              <p className="text-sm text-muted-foreground mb-4">
                {t.motionText}
              </p>
              <div className="flex justify-center py-8 bg-muted/30 rounded-lg">
                <CircularTextMotionDemo locale={l} />
              </div>
              <CodeBlock className="mt-4">{`<CircularText text="Round and round " duration={10} />
<CircularText text="Round and round " duration={6} direction="counterclockwise" />
<CircularText text="Round and round " duration={20} pauseOnHover />`}</CodeBlock>
            </div>

            <div>
              <h3 className="text-lg font-medium mb-3">{t.graphemeTitle}</h3>
              <p className="text-sm text-muted-foreground mb-4">
                {t.graphemeText}
              </p>
              <div className="flex justify-center py-8 bg-muted/30 rounded-lg">
                <CircularTextGraphemeDemo locale={l} />
              </div>
              <CodeBlock className="mt-4">{`<CircularText
  text="🇯🇵 🇺🇸 🇬🇧 🇫🇷 🇩🇪 🇮🇹 🇪🇸 🇧🇷 🇨🇦 🇰🇷 🇮🇳 🇲🇽 🇦🇺 🇳🇱 🇸🇪 🇹🇷 "
  size={200}
  duration={24}
  textClassName="text-2xl"
/>`}</CodeBlock>
            </div>
          </div>
        </div>

        <DocsPropsTable
          props={[
            { name: "text", type: "string", description: t.propText },
            {
              name: "children",
              type: "ReactNode",
              default: "-",
              description: t.propChildren,
            },
            {
              name: "size",
              type: "number",
              default: "160",
              description: t.propSize,
            },
            {
              name: "duration",
              type: "number",
              default: "10",
              description: t.propDuration,
            },
            {
              name: "direction",
              type: '"clockwise" | "counterclockwise"',
              default: '"clockwise"',
              description: t.propDirection,
            },
            {
              name: "pauseOnHover",
              type: "boolean",
              default: "false",
              description: t.propPause,
            },
            {
              name: "separator",
              type: "string",
              default: "-",
              description: t.propSeparator,
            },
            {
              name: "className",
              type: "string",
              default: "-",
              description: t.propClassName,
            },
            {
              name: "textClassName",
              type: "string",
              default: "-",
              description: t.propTextClassName,
            },
            {
              name: "...props",
              type: 'ComponentProps<"div">',
              default: "-",
              description: t.propRest,
            },
          ]}
        />
      </div>
    </DocsPage>
  )
}
