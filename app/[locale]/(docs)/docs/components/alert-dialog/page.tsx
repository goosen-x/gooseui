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
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/registry/gooseui/ui/alert-dialog"
import { Button } from "@/registry/gooseui/ui/button"
import { AlertDialogActionDemo } from "./alert-dialog-demo"

type Props = { params: Promise<{ locale: string }> }

const h2 = "scroll-m-20 border-b pb-2 text-2xl font-semibold tracking-tight"

const en = {
  title: "Alert Dialog",
  description:
    "Confirmation dialog on a native dialog element with role alertdialog",
  intro:
    "A modal that interrupts the user to confirm an action that is hard to undo. It is a native dialog with role=alertdialog: the trigger is a button with Invoker Commands, Cancel and Action are command=close buttons, and Escape, the top layer, the backdrop, inert page content and focus return come from the browser. Cancel gets focus when the dialog opens, and a click on the backdrop does not close it. A tiny client script moves focus to Cancel, reports the state and wires the buttons in browsers without Invoker Commands.",
  browserSupport: "Browser Support",
  supportDialog:
    "Opens the modal in the top layer with a backdrop and Escape to close.",
  supportInvoker:
    "Opens and closes the dialog from buttons without JavaScript. Without it a small script does the same.",
  supportStarting:
    "Fades the dialog in when it opens. Without it the dialog appears at once.",
  supportTransition:
    "Fades the dialog out when it closes. Without it the dialog disappears at once.",
  preview: "Preview",
  trigger: "Delete account",
  dialogTitle: "Are you absolutely sure?",
  dialogText:
    "This action cannot be undone. It will permanently delete your account and remove your data from our servers.",
  cancel: "Cancel",
  continue: "Continue",
  installation: "Installation",
  usage: "Usage",
  examples: "Examples",
  destructiveTitle: "Destructive action",
  destructiveText:
    "With asChild a Button child keeps its own variant, so the confirmation can be red. The Action and Cancel buttons both close the dialog.",
  destructiveTrigger: "Remove project",
  destructiveHeading: "Remove this project?",
  destructiveBody: "All files and settings of the project will be deleted.",
  destructiveConfirm: "Remove",
  controlledTitle: "Controlled and with a handler",
  controlledText:
    "open and onOpenChange from a client component; the onClick of the Action runs the confirmed action. The browser still closes the dialog on its own.",
  controlled: {
    trigger: "Delete account",
    title: "Delete your account?",
    description: "You will lose access to all your projects.",
    cancel: "Keep account",
    confirm: "Delete",
    done: "Account deleted",
    stateOpen: "State: open",
    stateClosed: "State: closed",
  },
  props: "Props",
  pOpen: "Controlled open state. Client components only",
  pDefaultOpen: "Open right after hydration",
  pOnOpenChange:
    "Called with the new state on every open and close. Client components only: functions cannot cross the server boundary",
  pId: "id of the dialog element. Generated when omitted",
  pAsChild:
    "Merge the props into the only child, for example a Button (AlertDialogTrigger, AlertDialogAction, AlertDialogCancel)",
  pClassName: "Additional CSS classes",
  features: "Features",
  featureList: [
    'role="alertdialog" on a native dialog, labelled by AlertDialogTitle and described by AlertDialogDescription.',
    "Escape closes the dialog; a click on the backdrop does not, because an alert dialog needs an explicit answer.",
    "Focus moves to Cancel on open, so Enter never confirms by accident, and returns to the trigger on close.",
    "The page behind the dialog is inert and does not scroll.",
    "Parts are linked without React context, so AlertDialog and its parts stay server components. A part rendered inside your own component is not reached: keep the parts in the JSX passed to AlertDialog.",
  ],
}

const content: Dict<typeof en> = {
  en,
  ru: {
    title: "Alert Dialog",
    description: "Диалог подтверждения на нативном dialog с ролью alertdialog",
    intro:
      "Модальное окно, которое прерывает пользователя, чтобы подтвердить трудно обратимое действие. Это нативный dialog с role=alertdialog: триггер — кнопка с Invoker Commands, Cancel и Action — кнопки command=close, а Escape, верхний слой, подложку, недоступность страницы и возврат фокуса даёт браузер. При открытии фокус получает Cancel, а клик по подложке окно не закрывает. Маленький клиентский скрипт переводит фокус на Cancel, сообщает состояние и подключает кнопки в браузерах без Invoker Commands.",
    browserSupport: "Поддержка браузеров",
    supportDialog:
      "Открывает модальное окно в верхнем слое с подложкой и закрытием по Escape.",
    supportInvoker:
      "Открывает и закрывает диалог кнопками без JavaScript. Без поддержки то же делает небольшой скрипт.",
    supportStarting:
      "Плавно показывает диалог при открытии. Без поддержки он появляется сразу.",
    supportTransition:
      "Плавно скрывает диалог при закрытии. Без поддержки он исчезает сразу.",
    preview: "Превью",
    trigger: "Удалить аккаунт",
    dialogTitle: "Вы абсолютно уверены?",
    dialogText:
      "Это действие нельзя отменить. Аккаунт будет удалён навсегда, а ваши данные исчезнут с наших серверов.",
    cancel: "Отмена",
    continue: "Продолжить",
    installation: "Установка",
    usage: "Использование",
    examples: "Примеры",
    destructiveTitle: "Опасное действие",
    destructiveText:
      "С asChild дочерний Button сохраняет свой вариант, поэтому подтверждение может быть красным. Кнопки Action и Cancel обе закрывают диалог.",
    destructiveTrigger: "Удалить проект",
    destructiveHeading: "Удалить этот проект?",
    destructiveBody: "Все файлы и настройки проекта будут удалены.",
    destructiveConfirm: "Удалить",
    controlledTitle: "Управляемое состояние и обработчик",
    controlledText:
      "open и onOpenChange из клиентского компонента; onClick у Action выполняет подтверждённое действие. Диалог по-прежнему закрывает сам браузер.",
    controlled: {
      trigger: "Удалить аккаунт",
      title: "Удалить аккаунт?",
      description: "Вы потеряете доступ ко всем своим проектам.",
      cancel: "Оставить",
      confirm: "Удалить",
      done: "Аккаунт удалён",
      stateOpen: "Состояние: открыт",
      stateClosed: "Состояние: закрыт",
    },
    props: "Пропсы",
    pOpen: "Управляемое состояние. Только в клиентских компонентах",
    pDefaultOpen: "Открыть сразу после гидратации",
    pOnOpenChange:
      "Вызывается с новым состоянием при каждом открытии и закрытии. Только в клиентских компонентах: функции не проходят через границу сервера",
    pId: "id элемента dialog. Если не задан, генерируется",
    pAsChild:
      "Передать пропсы единственному дочернему элементу, например Button (AlertDialogTrigger, AlertDialogAction, AlertDialogCancel)",
    pClassName: "Дополнительные CSS-классы",
    features: "Возможности",
    featureList: [
      'role="alertdialog" на нативном dialog, заголовок из AlertDialogTitle, описание из AlertDialogDescription.',
      "Escape закрывает диалог; клик по подложке не закрывает, потому что alert dialog требует явного ответа.",
      "При открытии фокус на Cancel, поэтому Enter не подтвердит действие случайно; при закрытии фокус возвращается на триггер.",
      "Страница под диалогом недоступна и не прокручивается.",
      "Части связаны без React-контекста, поэтому AlertDialog и его части остаются серверными компонентами. Часть внутри вашего собственного компонента не будет найдена: держите части прямо в JSX, переданном в AlertDialog.",
    ],
  },
}

export async function generateMetadata({ params }: Props) {
  const { locale } = await params
  const t = content[locale as Locale]
  return pageMetadata({
    locale,
    path: "/docs/components/alert-dialog",
    title: t.title,
    description: t.description,
  })
}

export default async function AlertDialogPage({ params }: Props) {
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
    { id: "features", title: t.features, level: 2 },
  ]

  return (
    <DocsPage toc={toc}>
      <div className="space-y-8">
        <DocsPageNav title={t.title} />

        <p className="text-muted-foreground">{t.intro}</p>

        <BrowserSupport
          title={t.browserSupport}
          features={[
            { featureId: "dialog", description: t.supportDialog },
            { featureId: "invoker-commands", description: t.supportInvoker },
            { featureId: "starting-style", description: t.supportStarting },
            {
              featureId: "transition-behavior",
              description: t.supportTransition,
            },
          ]}
        />

        <div className="space-y-4">
          <h2 id="preview" className={h2}>
            {t.preview}
          </h2>
          <div className="flex justify-center rounded-lg bg-muted/30 py-12">
            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button variant="outline">{t.trigger}</Button>
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>{t.dialogTitle}</AlertDialogTitle>
                  <AlertDialogDescription>
                    {t.dialogText}
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>{t.cancel}</AlertDialogCancel>
                  <AlertDialogAction>{t.continue}</AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          </div>
        </div>

        <div className="space-y-4">
          <h2 id="installation" className={h2}>
            {t.installation}
          </h2>
          <CodeInstall slug="alert-dialog" />
        </div>

        <div className="space-y-4">
          <h2 id="usage" className={h2}>
            {t.usage}
          </h2>
          <UsageCode
            slug="alert-dialog"
            react={`import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"
import { Button } from "@/components/ui/button"

export default function Example() {
  return (
    <AlertDialog>
      <AlertDialogTrigger asChild>
        <Button variant="outline">Delete account</Button>
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
          <AlertDialogDescription>
            This action cannot be undone.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Cancel</AlertDialogCancel>
          <AlertDialogAction>Continue</AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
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
              <div className="flex justify-center rounded-lg bg-muted/30 py-8">
                <AlertDialog>
                  <AlertDialogTrigger asChild>
                    <Button variant="outline">{t.destructiveTrigger}</Button>
                  </AlertDialogTrigger>
                  <AlertDialogContent>
                    <AlertDialogHeader>
                      <AlertDialogTitle>
                        {t.destructiveHeading}
                      </AlertDialogTitle>
                      <AlertDialogDescription>
                        {t.destructiveBody}
                      </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                      <AlertDialogCancel>{t.cancel}</AlertDialogCancel>
                      <AlertDialogAction asChild>
                        <Button variant="destructive">
                          {t.destructiveConfirm}
                        </Button>
                      </AlertDialogAction>
                    </AlertDialogFooter>
                  </AlertDialogContent>
                </AlertDialog>
              </div>
              <CodeBlock className="mt-4">{`<AlertDialogFooter>
  <AlertDialogCancel>Cancel</AlertDialogCancel>
  <AlertDialogAction asChild>
    <Button variant="destructive">Remove</Button>
  </AlertDialogAction>
</AlertDialogFooter>`}</CodeBlock>
            </div>

            <div>
              <h3 className="mb-3 text-lg font-medium">{t.controlledTitle}</h3>
              <p className="mb-4 text-sm text-muted-foreground">
                {t.controlledText}
              </p>
              <div className="flex justify-center rounded-lg bg-muted/30 py-8">
                <AlertDialogActionDemo {...t.controlled} />
              </div>
              <CodeBlock className="mt-4">{`"use client"

const [open, setOpen] = React.useState(false)

<AlertDialog open={open} onOpenChange={setOpen}>
  <AlertDialogTrigger asChild>
    <Button variant="destructive">Delete account</Button>
  </AlertDialogTrigger>
  <AlertDialogContent>
    …
    <AlertDialogAction asChild onClick={deleteAccount}>
      <Button variant="destructive">Delete</Button>
    </AlertDialogAction>
  </AlertDialogContent>
</AlertDialog>`}</CodeBlock>
            </div>
          </div>
        </div>

        <DocsPropsTable
          props={[
            { name: "open", type: "boolean", description: t.pOpen },
            {
              name: "defaultOpen",
              type: "boolean",
              default: "false",
              description: t.pDefaultOpen,
            },
            {
              name: "onOpenChange",
              type: "(open: boolean) => void",
              description: t.pOnOpenChange,
            },
            { name: "id", type: "string", description: t.pId },
            {
              name: "asChild",
              type: "boolean",
              default: "false",
              description: t.pAsChild,
            },
            { name: "className", type: "string", description: t.pClassName },
          ]}
        />

        <div className="space-y-4">
          <h2 id="features" className={h2}>
            {t.features}
          </h2>
          <ul className="list-disc space-y-2 pl-6 text-sm text-muted-foreground">
            {t.featureList.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </div>
      </div>
    </DocsPage>
  )
}
