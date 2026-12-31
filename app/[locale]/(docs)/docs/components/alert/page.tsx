import { CircleCheck, Info, TriangleAlert } from "lucide-react"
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
  Alert,
  AlertDescription,
  AlertTitle,
} from "@/registry/gooseui/ui/alert"
import { AlertActionDemo, AlertRoleDemo } from "./alert-demo"

type Props = { params: Promise<{ locale: string }> }

const h2 = "scroll-m-20 border-b pb-2 text-2xl font-semibold tracking-tight"

const en = {
  title: "Alert",
  description: "Callout with an icon, a title, a description and an action",
  intro:
    "A callout for a message the user should notice: a saved form, a failed payment, a planned outage. Five variants: default, destructive, success, warning and info. There is a place for one button and a slot for the icon: an <svg> as the first child or any node in icon. Server component, no JavaScript.",
  browserSupport: "Browser Support",
  supportContainer:
    "Moves the action to the end of the row when the alert is wide. Without it the action stays under the text.",
  supportHas: "Adds the icon column only when there is an icon.",
  supportColorMix: "Mixes the soft background and border of the states.",
  preview: "Preview",
  savedTitle: "Changes saved",
  savedText:
    "Your profile is up to date. It may take a minute to show everywhere.",
  installation: "Installation",
  usage: "Usage",
  examples: "Examples",
  softTitle: "Success, warning and info",
  softText:
    "Soft background and border in the color of the state. The title wraps, so a long message stays whole.",
  deployTitle: "Version 2.4 is live",
  deployText: "The deploy took 3 minutes.",
  storageTitle: "The storage is almost full, backups may stop on Friday",
  storageText: "92% of 500 GB is in use.",
  exportTitle: "Exports have a time zone now",
  exportText: "The new column is at the end of the file.",
  destructiveTitle: "Destructive",
  destructiveText: "For errors and actions that failed.",
  paymentTitle: "Payment failed",
  paymentText: "Your card was declined. Check the card details and try again.",
  noIconTitle: "Without an icon",
  noIconText: "Without an icon the text takes the full width.",
  maintenanceTitle: "Planned maintenance",
  maintenanceText:
    "The dashboard will be read-only on Sunday from 02:00 to 03:00 UTC.",
  actionTitle: "Action",
  actionText:
    "AlertAction holds one button or link. It sits at the end of the row and moves under the text when the alert is narrow. The alert looks at its own width, not at the screen. In a popup or another box that shrinks to its content, set a width on that box.",
  iconPropTitle: "Icon prop",
  iconPropText: "icon puts any node in the icon column.",
  tipTitle: "Tip",
  tipText: "Press Shift and scroll the wheel to scroll wide tables sideways.",
  roleTitle: "Role",
  roleText:
    'role="alert" is the default. Screen readers announce such a message at once, so it is right for one that appears after an action. A notice that is on the page from the start gets role="note", or role="status" if its text changes later. Press the button to see both.',
  props: "Props",
  pVariant: "Visual style",
  pIcon: "Icon in the first column. An <svg> child works the same way",
  pRole:
    'Announced at once by default. "note" or "status" for a notice that is on the page from the start',
  pClassName: "Additional CSS classes",
  pAction:
    "Place for one button or link, at the end of the row or under the text. Takes the props of a div, like AlertTitle and AlertDescription",
}

const content: Dict<typeof en> = {
  en,
  ru: {
    title: "Alert",
    description: "Блок-уведомление с иконкой, заголовком, описанием и кнопкой",
    intro:
      "Блок для сообщения, которое пользователь должен заметить: форма сохранена, платёж не прошёл, плановые работы. Пять вариантов: default, destructive, success, warning и info. Есть место для одной кнопки и слот для иконки: <svg> первым дочерним элементом или любой узел в icon. Серверный компонент, без JavaScript.",
    browserSupport: "Поддержка браузеров",
    supportContainer:
      "Ставит кнопку в конец строки, когда блок широкий. Без этого кнопка остаётся под текстом.",
    supportHas: "Добавляет колонку для иконки, только если иконка есть.",
    supportColorMix: "Даёт мягкий фон и рамку в цвете состояния.",
    preview: "Превью",
    savedTitle: "Изменения сохранены",
    savedText:
      "Профиль обновлён. Везде изменения появятся примерно через минуту.",
    installation: "Установка",
    usage: "Использование",
    examples: "Примеры",
    softTitle: "Success, warning и info",
    softText:
      "Мягкий фон и рамка в цвете состояния. Заголовок переносится, поэтому длинное сообщение видно целиком.",
    deployTitle: "Версия 2.4 опубликована",
    deployText: "Публикация заняла 3 минуты.",
    storageTitle:
      "Хранилище почти заполнено, в пятницу резервные копии могут остановиться",
    storageText: "Занято 92% из 500 ГБ.",
    exportTitle: "В выгрузке появился часовой пояс",
    exportText: "Новый столбец стоит в конце файла.",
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
    actionTitle: "Кнопка",
    actionText:
      "Положите в AlertAction одну кнопку или ссылку. Она стоит в конце строки, а в узком блоке уходит под текст. Блок смотрит на свою ширину, а не на ширину экрана. Если он лежит во всплывающем окне, которое сжимается по содержимому, задайте этому окну ширину.",
    iconPropTitle: "Проп icon",
    iconPropText: "icon кладёт любой узел в колонку иконки.",
    tipTitle: "Совет",
    tipText:
      "Зажмите Shift и крутите колесо, чтобы прокрутить широкую таблицу вбок.",
    roleTitle: "Роль",
    roleText:
      'По умолчанию стоит role="alert". Такое сообщение скринридер читает сразу, поэтому оно подходит для ответа на действие. Объявлению, которое есть на странице с самого начала, передайте role="note". Если его текст потом меняется, подойдёт role="status". Нажмите кнопку, чтобы увидеть оба случая.',
    props: "Пропсы",
    pVariant: "Вариант оформления",
    pIcon: "Иконка в первой колонке. <svg> дочерним элементом работает так же",
    pRole:
      'По умолчанию скринридер читает сообщение сразу. "note" или "status" для объявления, которое есть на странице с самого начала',
    pClassName: "Дополнительные CSS-классы",
    pAction:
      "Место для одной кнопки или ссылки, в конце строки или под текстом. Принимает пропсы div, как AlertTitle и AlertDescription",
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
              featureId: "container-queries",
              description: t.supportContainer,
            },
            { featureId: "has", description: t.supportHas },
            { featureId: "color-mix", description: t.supportColorMix },
          ]}
        />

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
              <h3 className="mb-3 text-lg font-medium">{t.softTitle}</h3>
              <p className="mb-4 text-sm text-muted-foreground">{t.softText}</p>
              <div className="grid justify-items-center gap-4 rounded-lg bg-muted/30 px-4 py-8">
                <Alert variant="success" role="status" className="max-w-md">
                  <CircleCheck />
                  <AlertTitle>{t.deployTitle}</AlertTitle>
                  <AlertDescription>{t.deployText}</AlertDescription>
                </Alert>
                <Alert variant="warning" role="note" className="max-w-md">
                  <TriangleAlert />
                  <AlertTitle>{t.storageTitle}</AlertTitle>
                  <AlertDescription>{t.storageText}</AlertDescription>
                </Alert>
                <Alert variant="info" role="note" className="max-w-md">
                  <Info />
                  <AlertTitle>{t.exportTitle}</AlertTitle>
                  <AlertDescription>{t.exportText}</AlertDescription>
                </Alert>
              </div>
              <CodeBlock className="mt-4">{`<Alert variant="success" role="status">
  <CircleCheck />
  <AlertTitle>Version 2.4 is live</AlertTitle>
  <AlertDescription>The deploy took 3 minutes.</AlertDescription>
</Alert>

<Alert variant="warning" role="note">
  <TriangleAlert />
  <AlertTitle>The storage is almost full, backups may stop on Friday</AlertTitle>
  <AlertDescription>92% of 500 GB is in use.</AlertDescription>
</Alert>

<Alert variant="info" role="note">
  <Info />
  <AlertTitle>Exports have a time zone now</AlertTitle>
  <AlertDescription>The new column is at the end of the file.</AlertDescription>
</Alert>`}</CodeBlock>
            </div>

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
              <h3 className="mb-3 text-lg font-medium">{t.actionTitle}</h3>
              <p className="mb-4 text-sm text-muted-foreground">
                {t.actionText}
              </p>
              <div className="flex justify-center rounded-lg bg-muted/30 px-4 py-8">
                <AlertActionDemo />
              </div>
              <CodeBlock className="mt-4">{`import {
  Alert,
  AlertAction,
  AlertDescription,
  AlertTitle,
} from "@/components/ui/alert"

<Alert variant="warning" role="note">
  <TriangleAlert />
  <AlertTitle>The storage is almost full, backups may stop on Friday</AlertTitle>
  <AlertDescription>92% of 500 GB is in use.</AlertDescription>
  <AlertAction>
    <Button size="sm" variant="outline">Free up space</Button>
  </AlertAction>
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

            <div>
              <h3 className="mb-3 text-lg font-medium">{t.roleTitle}</h3>
              <p className="mb-4 text-sm text-muted-foreground">{t.roleText}</p>
              <div className="flex justify-center rounded-lg bg-muted/30 px-4 py-8">
                <AlertRoleDemo />
              </div>
              <CodeBlock className="mt-4">{`{/* On the page from the start: read in turn, not announced */}
<Alert variant="info" role="note">
  <Info />
  <AlertTitle>Planned maintenance on Sunday</AlertTitle>
</Alert>

{/* Appears after an action: role="alert" announces it at once */}
{failed && (
  <Alert variant="destructive">
    <TriangleAlert />
    <AlertTitle>Payment failed</AlertTitle>
  </Alert>
)}`}</CodeBlock>
            </div>
          </div>
        </div>

        <DocsPropsTable
          props={[
            {
              name: "variant",
              type: '"default" | "destructive" | "success" | "warning" | "info"',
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
            {
              name: "AlertAction",
              type: 'React.ComponentProps<"div">',
              description: t.pAction,
            },
          ]}
        />
      </div>
    </DocsPage>
  )
}
