import { setRequestLocale } from "next-intl/server"
import { BrowserSupport } from "@/components/docs/browser-support"
import { DocsPage } from "@/components/docs/docs-page"
import { DocsPageNav } from "@/components/docs/docs-page-nav"
import { DocsPropsTable } from "@/components/docs/docs-props-table"
import { CodeInstall, UsageCode } from "@/components/docs/usage-code"
import type { Dict } from "@/i18n/dict"
import type { Locale } from "@/i18n/routing"
import { pageMetadata } from "@/lib/seo/page-metadata"
import { MessageScrollerDemo } from "./message-scroller-demo"

type Props = { params: Promise<{ locale: string }> }
const en = {
  description:
    "A message viewport that follows new content while you are at the bottom.",
  intro:
    "Compose your own transcript with MessageScrollerViewport and MessageScrollerContent. Appended messages, streaming text and resized media follow the latest content only while pinned. Scrolling up pauses following until you return to the bottom or use the jump control. No transcript schema, network client or AI SDK is required.",
  browserSupport: "Browser Support",
  motionSupport:
    "Fades in newly inserted message rows. Older browsers render them immediately.",
  example:
    "Append a message, then scroll upward and stream more text: your reading position stays put. Prepend history to see the visible anchor remain stable. The message button uses useMessageScroller().scrollToMessage(id); it returns false if no matching message exists.",
  contract:
    "Give each message a stable React key and data-message-id. Keep the viewport and content mounted inside the same root. Anchoring preserves the first visible marked message, including changes above it. Without marked messages, history retains its numeric scroll offset. Content is not a live region: add announcements explicitly if your application needs them. Use a client component for event handlers and hooks.",
  p0: "auto initializes at the latest message; never initializes at the beginning. Both modes resume following when the reader reaches the bottom (within 24 browser pixels).",
  p1: "Set viewport height with className or style. Pass a localized aria-label. The viewport is a keyboard-focusable region; content accepts arbitrary children.",
  p2: "Native button props and localized children. Scrolls smoothly to the latest message and resumes following when it arrives. Reduced motion makes jumps instant.",
  p3: "Inside the root: isAtBottom, viewport/content refs, scrollToLatest(), scrollToMessage(id). Both jumps respect reduced motion. Scrolling to a message pauses following unless the target is at the bottom.",
  p4: "Stable identifier on each message element. Needed for anchor preservation and scrollToMessage; values are compared literally, without CSS selectors.",
  title: "Message Scroller",
  preview: "Preview",
  installation: "Installation",
  usage: "Usage",
  examples: "Behavior and API",
  props: "Props",
}
const content: Dict<typeof en> = {
  en,
  ru: {
    description:
      "Область переписки, следующая за новыми сообщениями, пока вы внизу.",
    intro:
      "Соберите свою переписку из MessageScrollerViewport и MessageScrollerContent. Новые сообщения, потоковый текст и изменение размеров медиа прокручиваются автоматически, только пока читатель внизу. Прокрутка вверх приостанавливает следование до возвращения вниз или нажатия кнопки перехода. Компонент не требует схемы сообщений, сетевого клиента или AI SDK.",
    browserSupport: "Поддержка браузеров",
    motionSupport:
      "Новые сообщения плавно появляются. В старых браузерах они видны сразу.",
    example:
      "Добавьте сообщение, прокрутите вверх и продолжите ответ: позиция чтения сохранится. Загрузите историю, чтобы проверить сохранение видимого сообщения. Кнопка сообщения использует useMessageScroller().scrollToMessage(id); метод возвращает false, если сообщение не найдено.",
    contract:
      "Задайте каждому сообщению стабильные React key и data-message-id. Держите viewport и content смонтированными внутри одного корня. Якорь сохраняет первое видимое отмеченное сообщение, включая изменения выше него. Без отмеченных сообщений сохраняется числовое смещение прокрутки. Live region не добавляется: объявления настраивает приложение. Обработчики и хуки используйте в клиентском компоненте.",
    p0: "auto начинает с последнего сообщения, never — с начала. В обоих режимах следование включается при возвращении вниз (в пределах 24 браузерных пикселей).",
    p1: "Задайте высоту viewport через className или style. Передайте локализованный aria-label. Viewport доступен с клавиатуры, content принимает любые дочерние элементы.",
    p2: "Нативные пропсы кнопки и локализованные children. Плавно прокручивает к последнему сообщению и включает автопрокрутку по прибытии. При уменьшении движения переход мгновенный.",
    p3: "Внутри корня: isAtBottom, ссылки viewport/content, scrollToLatest(), scrollToMessage(id). Оба перехода учитывают уменьшение движения. Переход к сообщению приостанавливает следование, если цель не внизу.",
    p4: "Стабильный идентификатор элемента сообщения. Нужен для сохранения якоря и scrollToMessage; значения сравниваются буквально, без CSS-селекторов.",
    title: "Message Scroller",
    preview: "Превью",
    installation: "Установка",
    usage: "Использование",
    examples: "Поведение и API",
    props: "Пропсы",
  },
}
export async function generateMetadata({ params }: Props) {
  const { locale } = await params
  const t = content[locale as Locale]
  return pageMetadata({
    locale,
    path: "/docs/components/message-scroller",
    title: t.title,
    description: t.description,
  })
}
export default async function Page({ params }: Props) {
  const { locale } = await params
  setRequestLocale(locale)
  const t = content[locale as Locale]
  const toc = [
    { id: "browser-support", title: t.browserSupport, level: 2 },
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
        <BrowserSupport
          title={t.browserSupport}
          features={[
            { featureId: "starting-style", description: t.motionSupport },
          ]}
        />
        <section className="space-y-4">
          <h2 id="preview" className={heading}>
            {t.preview}
          </h2>
          <div className="flex justify-center rounded-lg bg-muted/30 p-6">
            <MessageScrollerDemo locale={locale} />
          </div>
        </section>
        <section className="space-y-4">
          <h2 id="installation" className={heading}>
            {t.installation}
          </h2>
          <CodeInstall slug="message-scroller" />
        </section>
        <section className="space-y-4">
          <h2 id="usage" className={heading}>
            {t.usage}
          </h2>
          <UsageCode
            slug="message-scroller"
            react={
              '"use client"\nimport { MessageScroller, MessageScrollerViewport, MessageScrollerContent, MessageScrollerJump } from "@/components/ui/message-scroller"\n\nexport function Transcript() {\n  return (\n    <MessageScroller>\n      <MessageScrollerViewport aria-label="Conversation" className="h-80">\n        <MessageScrollerContent>\n          <article data-message-id="first">Hello!</article>\n          <article data-message-id="second">How can I help?</article>\n        </MessageScrollerContent>\n      </MessageScrollerViewport>\n      <MessageScrollerJump>Jump to latest</MessageScrollerJump>\n    </MessageScroller>\n  )\n}'
            }
          />
        </section>
        <section className="space-y-4">
          <h2 id="examples" className={heading}>
            {t.examples}
          </h2>
          <p className="text-sm text-muted-foreground">{t.example}</p>
          <p className="text-sm text-muted-foreground">{t.contract}</p>
        </section>
        <DocsPropsTable
          props={[
            {
              name: "initialFollow",
              type: '"auto" | "never"',
              default: '"auto"',
              description: t.p0,
            },
            {
              name: "Viewport / Content",
              type: 'React.ComponentProps<"div">',
              default: "\u2014",
              description: t.p1,
            },
            {
              name: "MessageScrollerJump",
              type: 'React.ComponentProps<"button">',
              default: "\u2014",
              description: t.p2,
            },
            {
              name: "useMessageScroller()",
              type: "ScrollerContext",
              default: "\u2014",
              description: t.p3,
            },
            {
              name: "data-message-id",
              type: "string",
              default: "\u2014",
              description: t.p4,
            },
          ]}
        />
      </div>
    </DocsPage>
  )
}
