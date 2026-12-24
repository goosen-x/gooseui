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
import { Input } from "@/registry/gooseui/ui/input"
import { Label } from "@/registry/gooseui/ui/label"
import {
  Popover,
  PopoverAnchor,
  PopoverClose,
  PopoverContent,
  PopoverTrigger,
} from "@/registry/gooseui/ui/popover"
import { PopoverControlledDemo } from "./popover-demo"

type Props = { params: Promise<{ locale: string }> }

const h2 = "scroll-m-20 border-b pb-2 text-2xl font-semibold tracking-tight"

const en = {
  title: "Popover",
  description:
    "Rich content next to a trigger, on the native Popover API and CSS anchor positioning",
  intro:
    "Shows rich content in a box next to its trigger. The trigger is a popovertarget button and the content is a native popover, so opening, closing on Escape or a click outside, the top layer and the Tab order all come from the browser and work before hydration. CSS anchor positioning places the box on the chosen side and flips it when there is no room. A tiny client script keeps aria-expanded in sync, moves focus into the box and positions it in browsers without anchor positioning.",
  browserSupport: "Browser Support",
  supportPopover:
    "Opens and closes the content in the top layer, with light dismiss and Escape.",
  supportAnchor:
    "Places the content next to the trigger and flips it. Without it a small script computes the position; without JavaScript the content opens in the center of the screen.",
  supportStarting:
    "Fades the content in when it opens. Without it the content appears at once.",
  supportTransition:
    "Fades the content out when it closes. Without it the content disappears at once.",
  preview: "Preview",
  open: "Open popover",
  dimensions: "Dimensions",
  dimensionsText: "Set the dimensions for the layer.",
  width: "Width",
  height: "Height",
  installation: "Installation",
  usage: "Usage",
  examples: "Examples",
  sidesTitle: "Side and alignment",
  sidesText:
    "side picks the preferred side, align the alignment along it, sideOffset and alignOffset the gaps in pixels. When the chosen side has no room, the content flips to the opposite one.",
  sides: { top: "Top", right: "Right", bottom: "Bottom", left: "Left" },
  sideContent: "Placed on this side when there is room.",
  closeTitle: "Close button",
  closeText:
    'PopoverClose is a native popovertargetaction="hide" button. With asChild it turns a Button into the close button, no JavaScript needed.',
  closeTrigger: "Notifications",
  closeHeading: "Turn on notifications?",
  closeBody: "We will only send updates about your orders.",
  closeCancel: "Not now",
  closeConfirm: "Turn on",
  controlledTitle: "Controlled",
  controlledText:
    "open and onOpenChange from a client component. The browser still toggles the popover on its own; onOpenChange reports every change and open opens or closes it from outside.",
  controlled: {
    label: "Edit name",
    openFromOutside: "Open from outside",
    stateOpen: "State: open",
    stateClosed: "State: closed",
    title: "Project name",
    text: "Shown in the sidebar and in emails.",
    save: "Save",
    saved: "Name saved",
    nameLabel: "Name",
  },
  anchorTitle: "Custom anchor",
  anchorText:
    "PopoverAnchor positions the content against another element, here the whole search field instead of the small button.",
  searchPlaceholder: "Search components",
  filters: "Filters",
  filtersText: "Only show components without client JavaScript.",
  props: "Props",
  pOpen: "Controlled open state. Client components only",
  pDefaultOpen: "Open right after hydration",
  pOnOpenChange:
    "Called with the new state on every open and close. Client components only: functions cannot cross the server boundary",
  pId: "id of the content element. Generated when omitted",
  pAsChild:
    "Merge the props into the only child, for example a Button (PopoverTrigger, PopoverClose, PopoverAnchor)",
  pSide: "Preferred side of the anchor (PopoverContent)",
  pAlign: "Alignment along the side (PopoverContent)",
  pSideOffset: "Gap between the anchor and the content, px (PopoverContent)",
  pAlignOffset: "Shift along the side for start and end, px (PopoverContent)",
  pFocusOnOpen:
    "Move focus to the first focusable element, or to the content itself, on open (PopoverContent)",
  pClassName: "Additional CSS classes. The content is w-72 with p-4 by default",
  features: "Features",
  featureList: [
    'Opens, closes on Escape and on a click outside without any JavaScript: popover="auto" with a popovertarget trigger.',
    "Opening another popover closes this one, and a popover opened from inside another stays open: the browser keeps the stack.",
    "Content is rendered on the server, right after the trigger in the DOM, so Tab moves from the trigger into the content.",
    'role="dialog" on the content, aria-haspopup, aria-controls and aria-expanded on the trigger.',
    "Focus moves into the content on open and back to the trigger on close.",
    "Parts are linked without React context, so Popover and its parts stay server components. A part rendered inside your own component is not reached: keep the parts in the JSX passed to Popover, or pass the same id to Popover.",
  ],
}

const content: Dict<typeof en> = {
  en,
  ru: {
    title: "Popover",
    description:
      "Содержимое рядом с триггером на нативном Popover API и CSS anchor positioning",
    intro:
      "Показывает произвольное содержимое в окошке рядом с триггером. Триггер — кнопка с popovertarget, содержимое — нативный popover, поэтому открытие, закрытие по Escape и клику снаружи, верхний слой и порядок Tab даёт браузер, и всё это работает ещё до гидратации. CSS anchor positioning ставит окошко с нужной стороны и переворачивает его, если места нет. Маленький клиентский скрипт синхронизирует aria-expanded, переводит фокус внутрь и позиционирует окошко в браузерах без anchor positioning.",
    browserSupport: "Поддержка браузеров",
    supportPopover:
      "Открывает и закрывает содержимое в верхнем слое, закрытие по клику снаружи и Escape.",
    supportAnchor:
      "Ставит содержимое рядом с триггером и переворачивает его. Без поддержки позицию считает небольшой скрипт, без JavaScript содержимое открывается по центру экрана.",
    supportStarting:
      "Плавно показывает содержимое при открытии. Без поддержки оно появляется сразу.",
    supportTransition:
      "Плавно скрывает содержимое при закрытии. Без поддержки оно исчезает сразу.",
    preview: "Превью",
    open: "Открыть popover",
    dimensions: "Размеры",
    dimensionsText: "Задайте размеры слоя.",
    width: "Ширина",
    height: "Высота",
    installation: "Установка",
    usage: "Использование",
    examples: "Примеры",
    sidesTitle: "Сторона и выравнивание",
    sidesText:
      "side выбирает сторону, align — выравнивание вдоль неё, sideOffset и alignOffset — отступы в пикселях. Если с выбранной стороны места нет, содержимое переворачивается на противоположную.",
    sides: { top: "Сверху", right: "Справа", bottom: "Снизу", left: "Слева" },
    sideContent: "Стоит с этой стороны, если хватает места.",
    closeTitle: "Кнопка закрытия",
    closeText:
      'PopoverClose — нативная кнопка с popovertargetaction="hide". С asChild она превращает Button в кнопку закрытия, JavaScript не нужен.',
    closeTrigger: "Уведомления",
    closeHeading: "Включить уведомления?",
    closeBody: "Будем писать только о ваших заказах.",
    closeCancel: "Не сейчас",
    closeConfirm: "Включить",
    controlledTitle: "Управляемое состояние",
    controlledText:
      "open и onOpenChange из клиентского компонента. Браузер по-прежнему сам открывает и закрывает popover, onOpenChange сообщает о каждом изменении, а open открывает или закрывает его снаружи.",
    controlled: {
      label: "Изменить название",
      openFromOutside: "Открыть снаружи",
      stateOpen: "Состояние: открыт",
      stateClosed: "Состояние: закрыт",
      title: "Название проекта",
      text: "Показывается в боковой панели и в письмах.",
      save: "Сохранить",
      saved: "Название сохранено",
      nameLabel: "Название",
    },
    anchorTitle: "Свой якорь",
    anchorText:
      "PopoverAnchor позиционирует содержимое относительно другого элемента, здесь — всего поля поиска, а не маленькой кнопки.",
    searchPlaceholder: "Поиск компонентов",
    filters: "Фильтры",
    filtersText: "Показывать только компоненты без клиентского JavaScript.",
    props: "Пропсы",
    pOpen: "Управляемое состояние. Только в клиентских компонентах",
    pDefaultOpen: "Открыть сразу после гидратации",
    pOnOpenChange:
      "Вызывается с новым состоянием при каждом открытии и закрытии. Только в клиентских компонентах: функции не проходят через границу сервера",
    pId: "id элемента с содержимым. Если не задан, генерируется",
    pAsChild:
      "Передать пропсы единственному дочернему элементу, например Button (PopoverTrigger, PopoverClose, PopoverAnchor)",
    pSide: "Предпочтительная сторона якоря (PopoverContent)",
    pAlign: "Выравнивание вдоль стороны (PopoverContent)",
    pSideOffset: "Отступ между якорем и содержимым, px (PopoverContent)",
    pAlignOffset: "Сдвиг вдоль стороны для start и end, px (PopoverContent)",
    pFocusOnOpen:
      "При открытии перевести фокус на первый фокусируемый элемент или на само содержимое (PopoverContent)",
    pClassName:
      "Дополнительные CSS-классы. По умолчанию у содержимого w-72 и p-4",
    features: "Возможности",
    featureList: [
      'Открытие, закрытие по Escape и по клику снаружи работают без JavaScript: popover="auto" и триггер с popovertarget.',
      "Открытие другого popover закрывает этот, а popover, открытый изнутри другого, остаётся открытым: стек ведёт браузер.",
      "Содержимое рендерится на сервере сразу после триггера в DOM, поэтому Tab переходит с триггера внутрь.",
      'role="dialog" у содержимого, aria-haspopup, aria-controls и aria-expanded у триггера.',
      "При открытии фокус переходит внутрь, при закрытии возвращается на триггер.",
      "Части связаны без React-контекста, поэтому Popover и его части остаются серверными компонентами. Часть внутри вашего собственного компонента не будет найдена: держите части прямо в JSX, переданном в Popover, или передайте Popover тот же id.",
    ],
  },
}

export async function generateMetadata({ params }: Props) {
  const { locale } = await params
  const t = content[locale as Locale]
  return pageMetadata({
    locale,
    path: "/docs/components/popover",
    title: t.title,
    description: t.description,
  })
}

const SIDES = ["top", "right", "bottom", "left"] as const

export default async function PopoverPage({ params }: Props) {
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
            { featureId: "popover", description: t.supportPopover },
            { featureId: "anchor-positioning", description: t.supportAnchor },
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
            <Popover>
              <PopoverTrigger asChild>
                <Button variant="outline">{t.open}</Button>
              </PopoverTrigger>
              <PopoverContent className="w-80">
                <div className="grid gap-4">
                  <div className="space-y-2">
                    <h4 className="font-medium leading-none">{t.dimensions}</h4>
                    <p className="text-sm text-muted-foreground">
                      {t.dimensionsText}
                    </p>
                  </div>
                  <div className="grid gap-2">
                    <div className="grid grid-cols-3 items-center gap-4">
                      <Label htmlFor="popover-width">{t.width}</Label>
                      <Input
                        id="popover-width"
                        defaultValue="100%"
                        className="col-span-2 h-8"
                      />
                    </div>
                    <div className="grid grid-cols-3 items-center gap-4">
                      <Label htmlFor="popover-height">{t.height}</Label>
                      <Input
                        id="popover-height"
                        defaultValue="25px"
                        className="col-span-2 h-8"
                      />
                    </div>
                  </div>
                </div>
              </PopoverContent>
            </Popover>
          </div>
        </div>

        <div className="space-y-4">
          <h2 id="installation" className={h2}>
            {t.installation}
          </h2>
          <CodeInstall slug="popover" />
        </div>

        <div className="space-y-4">
          <h2 id="usage" className={h2}>
            {t.usage}
          </h2>
          <UsageCode
            slug="popover"
            react={`import { Button } from "@/components/ui/button"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"

export default function Example() {
  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button variant="outline">Open popover</Button>
      </PopoverTrigger>
      <PopoverContent>Place content for the popover here.</PopoverContent>
    </Popover>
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
              <h3 className="mb-3 text-lg font-medium">{t.sidesTitle}</h3>
              <p className="mb-4 text-sm text-muted-foreground">
                {t.sidesText}
              </p>
              <div className="flex flex-wrap justify-center gap-2 rounded-lg bg-muted/30 py-8">
                {SIDES.map((side) => (
                  <Popover key={side}>
                    <PopoverTrigger asChild>
                      <Button variant="outline">{t.sides[side]}</Button>
                    </PopoverTrigger>
                    <PopoverContent
                      side={side}
                      align={side === "top" ? "start" : "center"}
                      sideOffset={8}
                      className="w-56 text-sm"
                    >
                      {t.sideContent}
                    </PopoverContent>
                  </Popover>
                ))}
              </div>
              <CodeBlock className="mt-4">{`<PopoverContent side="top" align="start" sideOffset={8}>
  Placed on this side when there is room.
</PopoverContent>`}</CodeBlock>
            </div>

            <div>
              <h3 className="mb-3 text-lg font-medium">{t.closeTitle}</h3>
              <p className="mb-4 text-sm text-muted-foreground">
                {t.closeText}
              </p>
              <div className="flex justify-center rounded-lg bg-muted/30 py-8">
                <Popover>
                  <PopoverTrigger asChild>
                    <Button variant="outline">{t.closeTrigger}</Button>
                  </PopoverTrigger>
                  <PopoverContent className="grid gap-3">
                    <p className="font-medium leading-none">{t.closeHeading}</p>
                    <p className="text-sm text-muted-foreground">
                      {t.closeBody}
                    </p>
                    <div className="flex justify-end gap-2">
                      <PopoverClose asChild>
                        <Button variant="ghost" size="sm">
                          {t.closeCancel}
                        </Button>
                      </PopoverClose>
                      <PopoverClose asChild>
                        <Button size="sm">{t.closeConfirm}</Button>
                      </PopoverClose>
                    </div>
                  </PopoverContent>
                </Popover>
              </div>
              <CodeBlock className="mt-4">{`<PopoverContent>
  <p>Turn on notifications?</p>
  <PopoverClose asChild>
    <Button variant="ghost" size="sm">Not now</Button>
  </PopoverClose>
</PopoverContent>`}</CodeBlock>
            </div>

            <div>
              <h3 className="mb-3 text-lg font-medium">{t.controlledTitle}</h3>
              <p className="mb-4 text-sm text-muted-foreground">
                {t.controlledText}
              </p>
              <div className="flex justify-center rounded-lg bg-muted/30 py-8">
                <PopoverControlledDemo {...t.controlled} />
              </div>
              <CodeBlock className="mt-4">{`"use client"

const [open, setOpen] = React.useState(false)

<Popover open={open} onOpenChange={setOpen}>
  <PopoverTrigger asChild>
    <Button variant="outline">Edit name</Button>
  </PopoverTrigger>
  <PopoverContent>…</PopoverContent>
</Popover>
<Button onClick={() => setOpen(true)}>Open from outside</Button>`}</CodeBlock>
            </div>

            <div>
              <h3 className="mb-3 text-lg font-medium">{t.anchorTitle}</h3>
              <p className="mb-4 text-sm text-muted-foreground">
                {t.anchorText}
              </p>
              <div className="flex justify-center rounded-lg bg-muted/30 px-4 py-8">
                <Popover>
                  <PopoverAnchor className="flex w-full max-w-sm items-center gap-2 rounded-md border bg-background p-1">
                    <Input
                      aria-label={t.searchPlaceholder}
                      placeholder={t.searchPlaceholder}
                      className="h-8 border-0 shadow-none focus-visible:ring-0"
                    />
                    <PopoverTrigger asChild>
                      <Button size="sm" variant="secondary">
                        {t.filters}
                      </Button>
                    </PopoverTrigger>
                  </PopoverAnchor>
                  <PopoverContent align="start" className="w-80 text-sm">
                    {t.filtersText}
                  </PopoverContent>
                </Popover>
              </div>
              <CodeBlock className="mt-4">{`<Popover>
  <PopoverAnchor className="flex items-center gap-2 rounded-md border p-1">
    <Input placeholder="Search components" />
    <PopoverTrigger asChild>
      <Button size="sm" variant="secondary">Filters</Button>
    </PopoverTrigger>
  </PopoverAnchor>
  <PopoverContent align="start">…</PopoverContent>
</Popover>`}</CodeBlock>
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
              name: "side",
              type: '"top" | "right" | "bottom" | "left"',
              default: '"bottom"',
              description: t.pSide,
            },
            {
              name: "align",
              type: '"start" | "center" | "end"',
              default: '"center"',
              description: t.pAlign,
            },
            {
              name: "sideOffset",
              type: "number",
              default: "4",
              description: t.pSideOffset,
            },
            {
              name: "alignOffset",
              type: "number",
              default: "0",
              description: t.pAlignOffset,
            },
            {
              name: "focusOnOpen",
              type: "boolean",
              default: "true",
              description: t.pFocusOnOpen,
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
