import { setRequestLocale } from "next-intl/server"
import { DocsPage } from "@/components/docs/docs-page"
import { DocsPageNav } from "@/components/docs/docs-page-nav"
import { DocsPropsTable } from "@/components/docs/docs-props-table"
import { CodeInstall, UsageCode } from "@/components/docs/usage-code"
import type { Dict } from "@/i18n/dict"
import type { Locale } from "@/i18n/routing"
import { pageMetadata } from "@/lib/seo/page-metadata"
import { BubbleDemo } from "./bubble-demo"

type Props = { params: Promise<{ locale: string }> }
const en = {
  title: "Bubble",
  description:
    "Aligned conversation surfaces, groups and toggleable reactions.",
  intro:
    "Bubble controls the surface and logical alignment of a message. Add BubbleContent and BubbleReactions as needed. Only BubbleReaction needs client state; the other parts render static markup. No conversation transport is included.",
  preview: "Preview",
  installation: "Installation",
  usage: "Usage",
  examples: "Composition and behavior",
  example:
    "Send a reply with Enter or the send button. Open the emoji picker next to any message to add reactions. Activating a selected reaction removes it. Reactions animate unless reduced motion is enabled.",
  parts:
    "Use BubbleGroup with connected for consecutive messages from the same author. BubbleContent wraps text and preserves line breaks. BubbleReactions groups keyboard-accessible reaction buttons. The demo uses Sliding Number to animate their counts.",
  props: "Props",
  p0: "Logical alignment and corner shape; the surface fits content up to 85% width.",
  p1: "Surface colors from theme tokens.",
  p2: "Controlled pressed state, exposed through aria-pressed.",
  p3: "Initial state when pressed is omitted.",
  p4: "Called on activation unless onClick prevents the default action.",
  p5: "Describe the reaction. Native disabled, onClick and button props are supported.",
  pConnected:
    "Uses tighter spacing and joins the corners of direct Bubble children on the sender’s side. Use one group per author’s run.",
}
const content: Dict<typeof en> = {
  en,
  ru: {
    title: "Bubble",
    description: "Поверхности сообщений с выравниванием, группами и реакциями.",
    intro:
      "Bubble задаёт поверхность и логическое выравнивание сообщения. Добавляйте BubbleContent и BubbleReactions по необходимости. Только BubbleReaction требует клиентское состояние; остальные части — статичная разметка. Транспорт сообщений не встроен.",
    preview: "Превью",
    installation: "Установка",
    usage: "Использование",
    examples: "Композиция и поведение",
    example:
      "Отправьте ответ клавишей Enter или кнопкой отправки. Откройте список эмодзи рядом с любым сообщением, чтобы добавить реакцию. Повторное нажатие снимает реакцию. Анимация отключается, если в системе включено уменьшение движения.",
    parts:
      "Используйте BubbleGroup с connected для сообщений одного автора, идущих подряд. BubbleContent переносит длинный текст и сохраняет разрывы строк. Кнопки реакций доступны с клавиатуры, а счётчики в демо анимирует Sliding Number.",
    props: "Пропсы",
    p0: "Логическое выравнивание и форма угла; ширина по содержимому до 85%.",
    p1: "Цвета поверхности из токенов темы.",
    p2: "Управляемое состояние, передаётся в aria-pressed.",
    p3: "Начальное состояние, если pressed не задан.",
    p4: "Вызывается при активации, если onClick не отменяет действие.",
    p5: "Опишите реакцию. Поддерживаются нативные disabled, onClick и пропсы кнопки.",
    pConnected:
      "Сокращает промежутки и соединяет углы прямых потомков Bubble со стороны автора. Для каждой серии сообщений автора используйте отдельную группу.",
  },
}

export async function generateMetadata({ params }: Props) {
  const { locale } = await params
  const t = content[locale as Locale]
  return pageMetadata({
    locale,
    path: "/docs/components/bubble",
    title: t.title,
    description: t.description,
  })
}
export default async function Page({ params }: Props) {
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
  const heading =
    "scroll-m-20 border-b pb-2 text-2xl font-semibold tracking-tight"
  return (
    <DocsPage toc={toc}>
      <div className="space-y-8">
        <DocsPageNav title={t.title} />
        <p className="text-muted-foreground">{t.intro}</p>
        <section className="space-y-4">
          <h2 id="preview" className={heading}>
            {t.preview}
          </h2>
          <div className="flex justify-center rounded-lg bg-muted/30 px-3 py-6 sm:px-6">
            <BubbleDemo locale={locale} />
          </div>
        </section>
        <section className="space-y-4">
          <h2 id="installation" className={heading}>
            {t.installation}
          </h2>
          <CodeInstall slug="bubble" />
        </section>
        <section className="space-y-4">
          <h2 id="usage" className={heading}>
            {t.usage}
          </h2>
          <UsageCode
            slug="bubble"
            react={
              '"use client"\n\nimport { Bubble, BubbleContent, BubbleReactions, BubbleReaction } from "@/components/ui/bubble"\n\nexport function Example() {\n  return (\n    <Bubble align="end" variant="secondary">\n      <BubbleContent>Ready to review.</BubbleContent>\n      <BubbleReactions>\n        <BubbleReaction aria-label="Like this message">👍</BubbleReaction>\n      </BubbleReactions>\n    </Bubble>\n  )\n}'
            }
          />
        </section>
        <section className="space-y-4">
          <h2 id="examples" className={heading}>
            {t.examples}
          </h2>
          <p className="text-sm text-muted-foreground">{t.example}</p>
          <p className="text-sm text-muted-foreground">{t.parts}</p>
        </section>
        <DocsPropsTable
          props={[
            {
              name: "align",
              type: '"start" | "end"',
              default: '"start"',
              description: t.p0,
            },
            {
              name: "variant",
              type: '"default" | "secondary" | "outline"',
              default: '"default"',
              description: t.p1,
            },
            {
              name: "BubbleGroup: connected",
              type: "boolean",
              default: "false",
              description: t.pConnected,
            },
            {
              name: "BubbleReaction: pressed",
              type: "boolean",
              default: "uncontrolled",
              description: t.p2,
            },
            {
              name: "BubbleReaction: defaultPressed",
              type: "boolean",
              default: "false",
              description: t.p3,
            },
            {
              name: "BubbleReaction: onPressedChange",
              type: "(pressed: boolean) => void",
              default: "\u2014",
              description: t.p4,
            },
            {
              name: "BubbleReaction: aria-label",
              type: "string",
              default: "required",
              description: t.p5,
            },
          ]}
        />
      </div>
    </DocsPage>
  )
}
