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
import { Button } from "@/registry/gooseui/ui/button"
import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from "@/registry/gooseui/ui/drawer"
import { Input } from "@/registry/gooseui/ui/input"
import { Label } from "@/registry/gooseui/ui/label"

type Props = { params: Promise<{ locale: string }> }

/** Filler for the scrolling example */
const LOREM = [
  "Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat.",
  "Duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore eu fugiat nulla pariatur. Excepteur sint occaecat cupidatat non proident, sunt in culpa qui officia deserunt mollit anim id est laborum.",
  "Sed ut perspiciatis unde omnis iste natus error sit voluptatem accusantium doloremque laudantium, totam rem aperiam, eaque ipsa quae ab illo inventore veritatis et quasi architecto beatae vitae dicta sunt explicabo.",
  "Nemo enim ipsam voluptatem quia voluptas sit aspernatur aut odit aut fugit, sed quia consequuntur magni dolores eos qui ratione voluptatem sequi nesciunt. Neque porro quisquam est, qui dolorem ipsum quia dolor sit amet.",
  "Ut enim ad minima veniam, quis nostrum exercitationem ullam corporis suscipit laboriosam, nisi ut aliquid ex ea commodi consequatur. Quis autem vel eum iure reprehenderit qui in ea voluptate velit esse quam nihil molestiae.",
  "At vero eos et accusamus et iusto odio dignissimos ducimus qui blanditiis praesentium voluptatum deleniti atque corrupti quos dolores et quas molestias excepturi sint occaecati cupiditate non provident.",
  "Nam libero tempore, cum soluta nobis est eligendi optio cumque nihil impedit quo minus id quod maxime placeat facere possimus, omnis voluptas assumenda est, omnis dolor repellendus.",
]

const h2 = "scroll-m-20 border-b pb-2 text-2xl font-semibold tracking-tight"

const en = {
  title: "Drawer",
  description:
    "Bottom sheet on a native dialog element, closed with a swipe down",
  intro:
    "A panel that slides up from the bottom edge, common on mobile. It is a native modal dialog: the trigger is a button with Invoker Commands, closedby=any gives Escape and a click on the backdrop, and the top layer, inert page content and focus return come from the browser. A small client script adds the swipe down on the handle and the header and wires the buttons in browsers without Invoker Commands or closedby.",
  browserSupport: "Browser Support",
  supportDialog:
    "Opens the modal in the top layer with a backdrop and Escape to close.",
  supportInvoker:
    "Opens and closes the drawer from buttons without JavaScript. Without it a small script does the same.",
  supportClosedby:
    "Closes the drawer on a click on the backdrop natively. Without it a small script handles the click.",
  supportStarting:
    "Slides the drawer in when it opens. Without it the drawer appears at once.",
  supportTransition:
    "Slides the drawer out when it closes. Without it the drawer disappears at once.",
  preview: "Preview",
  open: "Open drawer",
  goalTitle: "Move goal",
  goalText: "Set your daily activity goal.",
  goalLabel: "Calories per day",
  submit: "Submit",
  cancel: "Cancel",
  installation: "Installation",
  usage: "Usage",
  examples: "Examples",
  scrollTitle: "Long content",
  scrollText:
    "The drawer is at most 85% of the screen height and scrolls inside. The swipe starts on the handle or the header, so scrolling the content never closes it.",
  scrollTrigger: "Terms of service",
  scrollHeading: "Terms of service",
  scrollBody:
    "By using the service you agree to these terms. We may update them from time to time and will tell you about important changes by email. You can stop using the service at any time and ask us to delete your data.",
  scrollClose: "I agree",
  noHandleTitle: "Without a handle",
  noHandleText:
    "showHandle={false} hides the grab handle. The swipe still works on DrawerHeader.",
  noHandleTrigger: "Share",
  noHandleHeading: "Share project",
  noHandleBody: "Anyone with the link can view the project.",
  props: "Props",
  pOpen: "Controlled open state. Client components only",
  pDefaultOpen: "Open right after hydration",
  pOnOpenChange:
    "Called with the new state on every open and close. Client components only: functions cannot cross the server boundary",
  pId: "id of the dialog element. Generated when omitted",
  pAsChild:
    "Merge the props into the only child, for example a Button (DrawerTrigger, DrawerClose)",
  pShowHandle:
    "Show the grab handle at the top (DrawerContent). The swipe works on the handle and on DrawerHeader",
  pClassName: "Additional CSS classes",
  features: "Features",
  featureList: [
    'A native modal dialog with closedby="any": Escape and a click on the backdrop close it.',
    "Swipe down on the handle or the header closes it when pulled far enough or fast enough; otherwise it springs back.",
    "Labelled by DrawerTitle and described by DrawerDescription; focus returns to the trigger on close.",
    "The page behind the drawer is inert and does not scroll.",
    "Parts are linked without React context, so Drawer and its parts stay server components. A part rendered inside your own component is not reached: keep the parts in the JSX passed to Drawer.",
  ],
}

const content: Dict<typeof en> = {
  en,
  ru: {
    title: "Drawer",
    description: "Нижняя панель на нативном dialog, закрывается свайпом вниз",
    intro:
      "Панель, которая выезжает снизу, привычная для мобильных экранов. Это нативный модальный dialog: триггер — кнопка с Invoker Commands, closedby=any даёт Escape и клик по подложке, а верхний слой, недоступность страницы и возврат фокуса даёт браузер. Небольшой клиентский скрипт добавляет свайп вниз по ручке и заголовку и подключает кнопки в браузерах без Invoker Commands или closedby.",
    browserSupport: "Поддержка браузеров",
    supportDialog:
      "Открывает модальное окно в верхнем слое с подложкой и закрытием по Escape.",
    supportInvoker:
      "Открывает и закрывает панель кнопками без JavaScript. Без поддержки то же делает небольшой скрипт.",
    supportClosedby:
      "Закрывает панель по клику на подложку средствами браузера. Без поддержки клик обрабатывает небольшой скрипт.",
    supportStarting:
      "Выдвигает панель при открытии. Без поддержки она появляется сразу.",
    supportTransition:
      "Задвигает панель при закрытии. Без поддержки она исчезает сразу.",
    preview: "Превью",
    open: "Открыть панель",
    goalTitle: "Цель по активности",
    goalText: "Задайте дневную цель по активности.",
    goalLabel: "Калорий в день",
    submit: "Сохранить",
    cancel: "Отмена",
    installation: "Установка",
    usage: "Использование",
    examples: "Примеры",
    scrollTitle: "Длинное содержимое",
    scrollText:
      "Высота панели не больше 85% экрана, внутри она прокручивается. Свайп начинается на ручке или заголовке, поэтому прокрутка содержимого её не закрывает.",
    scrollTrigger: "Условия использования",
    scrollHeading: "Условия использования",
    scrollBody:
      "Используя сервис, вы принимаете эти условия. Мы можем время от времени их обновлять и сообщим о важных изменениях по почте. Вы можете перестать пользоваться сервисом в любой момент и попросить удалить ваши данные.",
    scrollClose: "Согласен",
    noHandleTitle: "Без ручки",
    noHandleText:
      "showHandle={false} скрывает ручку. Свайп по-прежнему работает на DrawerHeader.",
    noHandleTrigger: "Поделиться",
    noHandleHeading: "Поделиться проектом",
    noHandleBody: "Любой, у кого есть ссылка, может смотреть проект.",
    props: "Пропсы",
    pOpen: "Управляемое состояние. Только в клиентских компонентах",
    pDefaultOpen: "Открыть сразу после гидратации",
    pOnOpenChange:
      "Вызывается с новым состоянием при каждом открытии и закрытии. Только в клиентских компонентах: функции не проходят через границу сервера",
    pId: "id элемента dialog. Если не задан, генерируется",
    pAsChild:
      "Передать пропсы единственному дочернему элементу, например Button (DrawerTrigger, DrawerClose)",
    pShowHandle:
      "Показывать ручку сверху (DrawerContent). Свайп работает на ручке и на DrawerHeader",
    pClassName: "Дополнительные CSS-классы",
    features: "Возможности",
    featureList: [
      'Нативный модальный dialog с closedby="any": Escape и клик по подложке закрывают его.',
      "Свайп вниз по ручке или заголовку закрывает панель, если потянуть достаточно далеко или быстро; иначе она возвращается на место.",
      "Заголовок из DrawerTitle, описание из DrawerDescription; при закрытии фокус возвращается на триггер.",
      "Страница под панелью недоступна и не прокручивается.",
      "Части связаны без React-контекста, поэтому Drawer и его части остаются серверными компонентами. Часть внутри вашего собственного компонента не будет найдена: держите части прямо в JSX, переданном в Drawer.",
    ],
  },
}

export async function generateMetadata({ params }: Props) {
  const { locale } = await params
  const t = content[locale as Locale]
  return pageMetadata({
    locale,
    path: "/docs/components/drawer",
    title: t.title,
    description: t.description,
  })
}

export default async function DrawerPage({ params }: Props) {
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
            { featureId: "dialog-closedby", description: t.supportClosedby },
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
            <Drawer>
              <DrawerTrigger asChild>
                <Button variant="outline">{t.open}</Button>
              </DrawerTrigger>
              <DrawerContent className="mx-auto sm:max-w-md">
                <DrawerHeader>
                  <DrawerTitle>{t.goalTitle}</DrawerTitle>
                  <DrawerDescription>{t.goalText}</DrawerDescription>
                </DrawerHeader>
                <div className="grid gap-2 px-4">
                  <Label htmlFor="drawer-goal">{t.goalLabel}</Label>
                  <Input id="drawer-goal" type="number" defaultValue="350" />
                </div>
                <DrawerFooter>
                  <DrawerClose asChild>
                    <Button>{t.submit}</Button>
                  </DrawerClose>
                  <DrawerClose asChild>
                    <Button variant="outline">{t.cancel}</Button>
                  </DrawerClose>
                </DrawerFooter>
              </DrawerContent>
            </Drawer>
          </div>
        </div>

        <div className="space-y-4">
          <h2 id="installation" className={h2}>
            {t.installation}
          </h2>
          <CodeInstall slug="drawer" />
        </div>

        <div className="space-y-4">
          <h2 id="usage" className={h2}>
            {t.usage}
          </h2>
          <UsageCode
            slug="drawer"
            react={`import { Button } from "@/components/ui/button"
import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from "@/components/ui/drawer"

export default function Example() {
  return (
    <Drawer>
      <DrawerTrigger asChild>
        <Button variant="outline">Open drawer</Button>
      </DrawerTrigger>
      <DrawerContent>
        <DrawerHeader>
          <DrawerTitle>Move goal</DrawerTitle>
          <DrawerDescription>Set your daily activity goal.</DrawerDescription>
        </DrawerHeader>
        <DrawerFooter>
          <DrawerClose asChild>
            <Button>Submit</Button>
          </DrawerClose>
        </DrawerFooter>
      </DrawerContent>
    </Drawer>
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
              <h3 className="mb-3 text-lg font-medium">{t.scrollTitle}</h3>
              <p className="mb-4 text-sm text-muted-foreground">
                {t.scrollText}
              </p>
              <div className="flex justify-center rounded-lg bg-muted/30 py-8">
                <Drawer>
                  <DrawerTrigger asChild>
                    <Button variant="outline">{t.scrollTrigger}</Button>
                  </DrawerTrigger>
                  <DrawerContent className="mx-auto sm:max-w-md">
                    <DrawerHeader>
                      <DrawerTitle>{t.scrollHeading}</DrawerTitle>
                    </DrawerHeader>
                    <div className="space-y-3 px-4 text-sm text-muted-foreground">
                      <p>{t.scrollBody}</p>
                      {LOREM.map((text) => (
                        <p key={text.slice(0, 24)}>{text}</p>
                      ))}
                    </div>
                    <DrawerFooter>
                      <DrawerClose asChild>
                        <Button>{t.scrollClose}</Button>
                      </DrawerClose>
                    </DrawerFooter>
                  </DrawerContent>
                </Drawer>
              </div>
              <CodeBlock className="mt-4">{`<DrawerContent className="mx-auto sm:max-w-md">
  <DrawerHeader>…</DrawerHeader>
  <div className="px-4">Long content scrolls inside</div>
  <DrawerFooter>…</DrawerFooter>
</DrawerContent>`}</CodeBlock>
            </div>

            <div>
              <h3 className="mb-3 text-lg font-medium">{t.noHandleTitle}</h3>
              <p className="mb-4 text-sm text-muted-foreground">
                {t.noHandleText}
              </p>
              <div className="flex justify-center rounded-lg bg-muted/30 py-8">
                <Drawer>
                  <DrawerTrigger asChild>
                    <Button variant="outline">{t.noHandleTrigger}</Button>
                  </DrawerTrigger>
                  <DrawerContent showHandle={false}>
                    <DrawerHeader>
                      <DrawerTitle>{t.noHandleHeading}</DrawerTitle>
                      <DrawerDescription>{t.noHandleBody}</DrawerDescription>
                    </DrawerHeader>
                  </DrawerContent>
                </Drawer>
              </div>
              <CodeBlock className="mt-4">{`<DrawerContent showHandle={false}>…</DrawerContent>`}</CodeBlock>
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
            {
              name: "showHandle",
              type: "boolean",
              default: "true",
              description: t.pShowHandle,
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
