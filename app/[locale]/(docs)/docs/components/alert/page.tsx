import { CircleCheck, Info, TriangleAlert } from "lucide-react"
import { setRequestLocale } from "next-intl/server"
import { CodeBlock } from "@/components/docs/code-block"
import { DocsPage } from "@/components/docs/docs-page"
import { DocsPageNav } from "@/components/docs/docs-page-nav"
import { DocsPropsTable } from "@/components/docs/docs-props-table"
import { CodeInstall, UsageCode } from "@/components/docs/usage-code"
import type { Dict } from "@/i18n/dict"
import type { Locale } from "@/i18n/routing"
import { pageMetadata } from "@/lib/seo/page-metadata"
import {
  Alert,
  AlertDescription,
  AlertTitle,
} from "@/registry/gooseui/ui/alert"

type Props = { params: Promise<{ locale: string }> }

const h2 = "scroll-m-20 border-b pb-2 text-2xl font-semibold tracking-tight"

const en = {
  title: "Alert",
  description: "Callout with an icon, a title and a description",
  intro:
    "A callout for a message the user should notice: a saved form, a failed payment, a planned outage. Default and destructive variants; the icon is a slot, an <svg> as the first child or any node in icon. Server component, no JavaScript.",
  preview: "Preview",
  savedTitle: "Changes saved",
  savedText:
    "Your profile is up to date. It may take a minute to show everywhere.",
  installation: "Installation",
  usage: "Usage",
  examples: "Examples",
  destructiveTitle: "Destructive",
  destructiveText: "For errors and actions that failed.",
  paymentTitle: "Payment failed",
  paymentText: "Your card was declined. Check the card details and try again.",
  noIconTitle: "Without an icon",
  noIconText: "Without an icon the text takes the full width.",
  maintenanceTitle: "Planned maintenance",
  maintenanceText:
    "The dashboard will be read-only on Sunday from 02:00 to 03:00 UTC.",
  iconPropTitle: "Icon prop and role",
  iconPropText:
    'icon puts any node in the icon column. Alert has role="alert", which screen readers announce at once; for calm, static messages pass role="status" or role="note".',
  tipTitle: "Tip",
  tipText: "Press Shift and scroll the wheel to scroll wide tables sideways.",
  props: "Props",
  pVariant: "Visual style",
  pIcon: "Icon in the first column. An <svg> child works the same way",
  pRole:
    'role="alert" by default; "status" or "note" for messages that should not interrupt',
  pClassName: "Additional CSS classes",
}

const content: Dict<typeof en> = {
  en,
  ru: {
    title: "Alert",
    description: "Блок-уведомление с иконкой, заголовком и описанием",
    intro:
      "Блок для сообщения, которое пользователь должен заметить: форма сохранена, платёж не прошёл, плановые работы. Варианты default и destructive; иконка — слот: <svg> первым дочерним элементом или любой узел в icon. Серверный компонент, без JavaScript.",
    preview: "Превью",
    savedTitle: "Изменения сохранены",
    savedText:
      "Профиль обновлён. Везде изменения появятся примерно через минуту.",
    installation: "Установка",
    usage: "Использование",
    examples: "Примеры",
    destructiveTitle: "Destructive",
    destructiveText: "Для ошибок и действий, которые не удались.",
    paymentTitle: "Платёж не прошёл",
    paymentText:
      "Банк отклонил карту. Проверьте данные карты и попробуйте ещё раз.",
    noIconTitle: "Без иконки",
    noIconText: "Без иконки текст занимает всю ширину.",
    maintenanceTitle: "Плановые работы",
    maintenanceText:
      "В воскресенье с 02:00 до 03:00 UTC панель будет доступна только для чтения.",
    iconPropTitle: "Проп icon и роль",
    iconPropText:
      'icon кладёт любой узел в колонку иконки. У Alert role="alert", такие сообщения скринридер зачитывает сразу; для спокойных статичных сообщений передайте role="status" или role="note".',
    tipTitle: "Совет",
    tipText:
      "Зажмите Shift и крутите колесо, чтобы прокрутить широкую таблицу вбок.",
    props: "Пропсы",
    pVariant: "Вариант оформления",
    pIcon: "Иконка в первой колонке. <svg> дочерним элементом работает так же",
    pRole:
      'По умолчанию role="alert"; "status" или "note" для сообщений, которые не должны прерывать',
    pClassName: "Дополнительные CSS-классы",
  },
}

export async function generateMetadata({ params }: Props) {
  const { locale } = await params
  const t = content[locale as Locale]
  return pageMetadata({
    locale,
    path: "/docs/components/alert",
    title: t.title,
    description: t.description,
  })
}

export default async function AlertPage({ params }: Props) {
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

  return (
    <DocsPage toc={toc}>
      <div className="space-y-8">
        <DocsPageNav title={t.title} />

        <p className="text-muted-foreground">{t.intro}</p>

        <div className="space-y-4">
          <h2 id="preview" className={h2}>
            {t.preview}
          </h2>
          <div className="flex justify-center rounded-lg bg-muted/30 px-4 py-12">
            <Alert role="status" className="max-w-md">
              <CircleCheck />
              <AlertTitle>{t.savedTitle}</AlertTitle>
              <AlertDescription>{t.savedText}</AlertDescription>
            </Alert>
          </div>
        </div>

        <div className="space-y-4">
          <h2 id="installation" className={h2}>
            {t.installation}
          </h2>
          <CodeInstall slug="alert" />
        </div>

        <div className="space-y-4">
          <h2 id="usage" className={h2}>
            {t.usage}
          </h2>
          <UsageCode
            slug="alert"
            react={`import { CircleCheck } from "lucide-react"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"

export default function Example() {
  return (
    <Alert>
      <CircleCheck />
      <AlertTitle>Changes saved</AlertTitle>
      <AlertDescription>Your profile is up to date.</AlertDescription>
    </Alert>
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
              <h3 className="mb-3 text-lg font-medium">{t.destructiveTitle}</h3>
              <p className="mb-4 text-sm text-muted-foreground">
                {t.destructiveText}
              </p>
              <div className="flex justify-center rounded-lg bg-muted/30 px-4 py-8">
                <Alert variant="destructive" role="status" className="max-w-md">
                  <TriangleAlert />
                  <AlertTitle>{t.paymentTitle}</AlertTitle>
                  <AlertDescription>{t.paymentText}</AlertDescription>
                </Alert>
              </div>
              <CodeBlock className="mt-4">{`<Alert variant="destructive">
  <TriangleAlert />
  <AlertTitle>Payment failed</AlertTitle>
  <AlertDescription>Your card was declined.</AlertDescription>
</Alert>`}</CodeBlock>
            </div>

            <div>
              <h3 className="mb-3 text-lg font-medium">{t.noIconTitle}</h3>
              <p className="mb-4 text-sm text-muted-foreground">
                {t.noIconText}
              </p>
              <div className="flex justify-center rounded-lg bg-muted/30 px-4 py-8">
                <Alert role="note" className="max-w-md">
                  <AlertTitle>{t.maintenanceTitle}</AlertTitle>
                  <AlertDescription>{t.maintenanceText}</AlertDescription>
                </Alert>
              </div>
              <CodeBlock className="mt-4">{`<Alert role="note">
  <AlertTitle>Planned maintenance</AlertTitle>
  <AlertDescription>…</AlertDescription>
</Alert>`}</CodeBlock>
            </div>

            <div>
              <h3 className="mb-3 text-lg font-medium">{t.iconPropTitle}</h3>
              <p className="mb-4 text-sm text-muted-foreground">
                {t.iconPropText}
              </p>
              <div className="flex justify-center rounded-lg bg-muted/30 px-4 py-8">
                <Alert
                  role="note"
                  icon={<Info className="text-primary" />}
                  className="max-w-md"
                >
                  <AlertTitle>{t.tipTitle}</AlertTitle>
                  <AlertDescription>{t.tipText}</AlertDescription>
                </Alert>
              </div>
              <CodeBlock className="mt-4">{`<Alert role="note" icon={<Info className="text-primary" />}>
  <AlertTitle>Tip</AlertTitle>
  <AlertDescription>…</AlertDescription>
</Alert>`}</CodeBlock>
            </div>
          </div>
        </div>

        <DocsPropsTable
          props={[
            {
              name: "variant",
              type: '"default" | "destructive"',
              default: '"default"',
              description: t.pVariant,
            },
            { name: "icon", type: "React.ReactNode", description: t.pIcon },
            {
              name: "role",
              type: "string",
              default: '"alert"',
              description: t.pRole,
            },
            { name: "className", type: "string", description: t.pClassName },
          ]}
        />
      </div>
    </DocsPage>
  )
}
