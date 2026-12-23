import { setRequestLocale } from "next-intl/server"
import { BrowserSupport } from "@/components/docs/browser-support"
import { DocsPage } from "@/components/docs/docs-page"
import { DocsPageNav } from "@/components/docs/docs-page-nav"
import { DocsPropsTable } from "@/components/docs/docs-props-table"
import { CodeInstall, UsageCode } from "@/components/docs/usage-code"
import type { Dict } from "@/i18n/dict"
import type { Locale } from "@/i18n/routing"
import { pageMetadata } from "@/lib/seo/page-metadata"
import { AttachmentDemo } from "./attachment-demo"

type Props = { params: Promise<{ locale: string }> }
const en = {
  title: "Attachment",
  description:
    "File cards with explicit upload states, progress and independent actions.",
  intro:
    "Use Attachment for files attached to a chat message, support ticket or task. It combines the file name, size, thumbnail and download/remove actions in one card. Upload transport and file storage belong to your application.",
  browser: "Browser Support",
  motion:
    "Discrete display transitions animate hiding through the native hidden attribute. Without support, hiding is immediate. Reduced motion disables all animations.",
  pAnimated:
    "Entrance, hover and press motion. Set false to keep the card static.",
  pHidden:
    "Native hidden attribute. Keep the card mounted to animate removal; set inert while hiding interactive content.",
  preview: "Preview",
  installation: "Installation",
  usage: "Usage",
  examples: "Composition and behavior",
  example:
    "The example is a task comment with a downloadable project brief. Download saves the actual text file; remove hides only this attachment, and Restore file brings the example back. The enclosing comment smoothly follows the new content height in both directions, including interrupted transitions. Reduced motion applies the final height immediately.",
  parts:
    "AttachmentGroup wraps cards. AttachmentMedia accepts images with your alt text or decorative icons. AttachmentContent, AttachmentTitle and AttachmentDescription hold metadata. AttachmentActions holds separate AttachmentAction buttons or your own download links.",
  props: "Props",
  p0: "Sets data-status and aria-busy; uploading/processing show a native progress element.",
  p1: "Upload percentage clamped to 0–100; missing/non-finite values are indeterminate. Processing is always indeterminate.",
  p2: "Accessible progress name; localize it for your application.",
  p3: "Visible status text; error content appears only in the error state. No live region is added.",
  p4: "Accessible action name. Native button props, disabled and type are forwarded; type defaults to button.",
}
const content: Dict<typeof en> = {
  en,
  ru: {
    title: "Attachment",
    description:
      "Карточки файлов с состояниями загрузки, прогрессом и независимыми действиями.",
    intro:
      "Attachment — карточка файла, прикреплённого к сообщению, обращению в поддержку или задаче: название, размер, превью и действия скачать/удалить. Загрузкой и хранением файлов управляет ваше приложение.",
    browser: "Поддержка браузеров",
    motion:
      "Дискретный переход display анимирует скрытие через нативный hidden. Без поддержки скрытие происходит сразу. При уменьшении движения все анимации отключаются.",
    pAnimated:
      "Анимации появления, наведения и нажатия. Укажите false для статичной карточки.",
    pHidden:
      "Нативный атрибут hidden. Оставьте карточку в DOM для анимации удаления; при скрытии интерактивного содержимого задайте inert.",
    preview: "Превью",
    installation: "Установка",
    usage: "Использование",
    examples: "Композиция и поведение",
    example:
      "В примере — комментарий к задаче с прикреплённым брифом. Кнопка скачивания сохраняет настоящий текстовый файл. Удаление скрывает только это вложение; «Вернуть файл» восстанавливает пример. Высота комментария плавно меняется в обе стороны, в том числе при прерывании перехода. При уменьшении движения сразу применяется конечная высота.",
    parts:
      "AttachmentGroup объединяет карточки. AttachmentMedia принимает изображения с вашим alt или декоративные иконки. AttachmentContent, AttachmentTitle и AttachmentDescription содержат метаданные. AttachmentActions объединяет отдельные кнопки AttachmentAction или ссылки скачивания.",
    props: "Пропсы",
    p0: "Задаёт data-status и aria-busy; uploading/processing показывают нативный progress.",
    p1: "Процент загрузки ограничен 0–100; без конечного числа прогресс неопределённый. Обработка всегда неопределённая.",
    p2: "Доступное имя прогресса; локализуйте его в приложении.",
    p3: "Видимый текст состояния; error показывается только при ошибке. Live region не добавляется.",
    p4: "Доступное имя действия. Нативные пропсы кнопки, disabled и type передаются дальше; type по умолчанию button.",
  },
}

export async function generateMetadata({ params }: Props) {
  const { locale } = await params
  const t = content[locale as Locale]
  return pageMetadata({
    locale,
    path: "/docs/components/attachment",
    title: t.title,
    description: t.description,
  })
}
export default async function Page({ params }: Props) {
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
  const heading =
    "scroll-m-20 border-b pb-2 text-2xl font-semibold tracking-tight"
  return (
    <DocsPage toc={toc}>
      <div className="space-y-8">
        <DocsPageNav title={t.title} />
        <p className="text-muted-foreground">{t.intro}</p>
        <BrowserSupport
          title={t.browser}
          features={[
            { featureId: "transition-behavior", description: t.motion },
          ]}
        />
        <section className="space-y-4">
          <h2 id="preview" className={heading}>
            {t.preview}
          </h2>
          <div className="flex justify-center rounded-lg bg-muted/30 p-6">
            <AttachmentDemo locale={locale} />
          </div>
        </section>
        <section className="space-y-4">
          <h2 id="installation" className={heading}>
            {t.installation}
          </h2>
          <CodeInstall slug="attachment" />
        </section>
        <section className="space-y-4">
          <h2 id="usage" className={heading}>
            {t.usage}
          </h2>
          <UsageCode
            slug="attachment"
            react={
              'import { Attachment, AttachmentContent, AttachmentTitle, AttachmentDescription } from "@/components/ui/attachment"\n\nexport function Example() {\n  return (\n    <Attachment status="uploading" progress={35} progressLabel="Upload design" statusText="Uploading: 35%">\n      <AttachmentContent>\n        <AttachmentTitle>design.pdf</AttachmentTitle>\n        <AttachmentDescription>PDF · 2.4 MB</AttachmentDescription>\n      </AttachmentContent>\n    </Attachment>\n  )\n}'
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
              name: "hidden",
              type: "boolean",
              default: "false",
              description: t.pHidden,
            },
            {
              name: "status",
              type: '"idle" | "uploading" | "processing" | "error" | "done"',
              default: '"idle"',
              description: t.p0,
            },
            {
              name: "progress",
              type: "number",
              default: "\u2014",
              description: t.p1,
            },
            {
              name: "progressLabel",
              type: "string",
              default: '"Upload progress"',
              description: t.p2,
            },
            {
              name: "statusText / error",
              type: "string / ReactNode",
              default: "\u2014",
              description: t.p3,
            },
            {
              name: "AttachmentAction: aria-label",
              type: "string",
              default: "required",
              description: t.p4,
            },
          ]}
        />
      </div>
    </DocsPage>
  )
}
