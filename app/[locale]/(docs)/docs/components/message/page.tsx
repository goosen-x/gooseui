import { setRequestLocale } from "next-intl/server"
import { DocsPage } from "@/components/docs/docs-page"
import { DocsPageNav } from "@/components/docs/docs-page-nav"
import { DocsPropsTable } from "@/components/docs/docs-props-table"
import { CodeInstall, UsageCode } from "@/components/docs/usage-code"
import type { Dict } from "@/i18n/dict"
import type { Locale } from "@/i18n/routing"
import { pageMetadata } from "@/lib/seo/page-metadata"
import { MessageDemo } from "./message-demo"

type Props = { params: Promise<{ locale: string }> }
const en = {
  title: "Message",
  description:
    "Composable author, content, metadata and actions for a conversation.",
  intro:
    "Use Message for the outer article and compose an avatar, header, content and footer. Layout stays separate from message delivery and persistence. Buttons keep their own focus targets and accessible names.",
  pAnimated:
    "Entrance and avatar motion with press feedback. Set false to disable; reduced motion is respected automatically.",
  preview: "Preview",
  installation: "Installation",
  usage: "Usage",
  examples: "Composition and behavior",
  example:
    "Save Anna’s update to your bookmarks. Visual reversal moves the avatar without changing document reading order. Include sender and time in the text instead of relying on position.",
  parts:
    "MessageAvatar accepts initials or an image with alt text. MessageHeader and MessageAuthor identify the sender. MessageContent accepts plain text or rich React content. MessageFooter, MessageActions and MessageAction hold timestamps and independent controls.",
  props: "Props",
  p0: "Reverses the avatar/content row for end; DOM order stays unchanged. Inherits text direction.",
  p1: "Accessible action name, including for icon-only buttons.",
  p2: "Native button type; disabled and event handlers are forwarded.",
  p3: "Compose parts in reading order. No live-region role or network behavior is supplied.",
}
const content: Dict<typeof en> = {
  en,
  ru: {
    title: "Message",
    description: "Автор, содержимое, метаданные и действия для сообщения.",
    intro:
      "Message создаёт внешний article, внутри которого можно разместить аватар, заголовок, текст и подвал. Вёрстка отделена от доставки и хранения сообщений. У каждой кнопки отдельный фокус и доступное имя.",
    pAnimated:
      "Появление сообщения и аватара, отклик при нажатии. Укажите false для отключения; настройка уменьшения движения учитывается автоматически.",
    preview: "Превью",
    installation: "Установка",
    usage: "Использование",
    examples: "Композиция и поведение",
    example:
      "Сохраните сообщение Анны в закладки. Визуальный разворот перемещает аватар, не меняя порядок чтения документа. Указывайте автора и время текстом, а не только положением.",
    parts:
      "MessageAvatar принимает инициалы или изображение с alt. MessageHeader и MessageAuthor обозначают отправителя. MessageContent принимает текст или React-контент. MessageFooter, MessageActions и MessageAction содержат время и независимые действия.",
    props: "Пропсы",
    p0: "Для end разворачивает строку аватара и контента; порядок DOM сохраняется. Наследует направление текста.",
    p1: "Доступное имя действия, в том числе для кнопок с иконками.",
    p2: "Нативный тип кнопки; disabled и обработчики передаются дальше.",
    p3: "Собирайте части в порядке чтения. Live region и сетевое поведение не встроены.",
  },
}

export async function generateMetadata({ params }: Props) {
  const { locale } = await params
  const t = content[locale as Locale]
  return pageMetadata({
    locale,
    path: "/docs/components/message",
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
          <div className="flex justify-center rounded-lg bg-muted/30 p-6">
            <MessageDemo locale={locale} />
          </div>
        </section>
        <section className="space-y-4">
          <h2 id="installation" className={heading}>
            {t.installation}
          </h2>
          <CodeInstall slug="message" />
        </section>
        <section className="space-y-4">
          <h2 id="usage" className={heading}>
            {t.usage}
          </h2>
          <UsageCode
            slug="message"
            react={
              'import { Message, MessageAvatar, MessageHeader, MessageAuthor, MessageContent, MessageFooter } from "@/components/ui/message"\n\nexport function Example() {\n  return (\n    <Message side="start">\n      <MessageAvatar aria-label="Anna">AN</MessageAvatar>\n      <div>\n        <MessageHeader><MessageAuthor>Anna</MessageAuthor></MessageHeader>\n        <MessageContent>The design is ready.</MessageContent>\n        <MessageFooter><time dateTime="2026-12-13T10:42:00Z">10:42</time></MessageFooter>\n      </div>\n    </Message>\n  )\n}'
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
              name: "animated",
              type: "boolean",
              default: "true",
              description: t.pAnimated,
            },
            {
              name: "side",
              type: '"start" | "end"',
              default: '"start"',
              description: t.p0,
            },
            {
              name: "MessageAction: aria-label",
              type: "string",
              default: "required",
              description: t.p1,
            },
            {
              name: "MessageAction: type",
              type: '"button" | "submit" | "reset"',
              default: '"button"',
              description: t.p2,
            },
            {
              name: "children",
              type: "ReactNode",
              default: "\u2014",
              description: t.p3,
            },
          ]}
        />
      </div>
    </DocsPage>
  )
}
