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
import { HoverCardControlledDemo, HoverCardDemo } from "./hover-card-demo"

type Props = { params: Promise<{ locale: string }> }
const en = {
  title: "Hover Card",
  description: "A rich preview on hover or focus, using the native top layer",
  intro1:
    "Preview a profile or link with rich content. Opens after a hover delay and immediately on focus. The pointer can move into the card. Unlike text-only Hint, the content can include links and actions.",
  title2: "Controlled state and delays",
  description3:
    "open and onOpenChange let a client component observe the state. Delays use milliseconds; spacing uses rem.",
  description4: "Controlled/initial state",
  description5: "Requests an open state change",
  description6: "Hover/open and close delays in ms. Focus opens immediately",
  description7:
    "Disables the preview while preserving the original link action",
  description8: "Merges props into its single child, such as a link",
  description9: "Preferred side",
  description10: "Alignment against the trigger",
  description11: "Gap from trigger in rem",
  description12: "Styles on the trigger or content part",
  notes13: [
    "Hover never steals focus. Escape closes the card and restores trigger focus when focus was inside it.",
    "On touch screens, the original link should still reach the main content. Important actions must not exist only in a hover card.",
    "Requires the Popover API. CSS anchor positioning places the card; a geometry fallback handles browsers without anchor positioning.",
    "In controlled mode, update open in response to onOpenChange so the user can dismiss the card.",
  ],
  preview: "Preview",
  installation: "Installation",
  usage: "Usage",
  examples: "Examples",
  props: "Props",
  notes: "Behavior and accessibility",
  browserSupport: "Browser Support",
  feature0:
    "Native top layer, Escape and outside dismissal. Requires the Popover API.",
  feature1:
    "Positioning against the trigger, with a JavaScript geometry fallback.",
  feature2: "Opening animation; older browsers show content immediately.",
  feature3:
    "Discrete display transitions; without them the overlay toggles immediately.",
}
const content: Dict<typeof en> = {
  en,
  ru: {
    title: "Hover Card",
    description:
      "Карточка предпросмотра по наведению или фокусу в нативном верхнем слое",
    intro1:
      "Карточка с подробностями профиля или ссылки. Открывается по наведению с задержкой и сразу по фокусу. Указатель можно перевести внутрь карточки. В отличие от текстового Hint, содержимое может включать ссылки и действия.",
    title2: "Управляемое состояние и задержки",
    description3:
      "open и onOpenChange позволяют наблюдать состояние из клиентского компонента. Задержки задаются в миллисекундах, отступ — в rem.",
    description4: "Управляемое/начальное состояние",
    description5: "Запрос изменения состояния",
    description6: "Задержки наведения/закрытия в мс. Фокус открывает сразу",
    description7: "Отключает предпросмотр, сохраняя исходное действие ссылки",
    description8: "Объединяет props с единственным ребёнком, например ссылкой",
    description9: "Предпочитаемая сторона",
    description10: "Выравнивание относительно триггера",
    description11: "Отступ от триггера в rem",
    description12: "Стили триггера или содержимого на соответствующей части",
    notes13: [
      "Наведение не перехватывает фокус. Escape закрывает карточку; если фокус был внутри, он возвращается к триггеру.",
      "На сенсорном экране доступ к основному содержимому должен оставаться по исходной ссылке. Важные действия не должны быть доступны только в hover-карточке.",
      "Используется Popover API. CSS anchor positioning размещает карточку; без anchor positioning работает геометрический JS fallback.",
      "В controlled-режиме обновляйте open в ответ на onOpenChange, чтобы пользователь мог закрыть карточку.",
    ],
    preview: "Превью",
    installation: "Установка",
    usage: "Использование",
    examples: "Примеры",
    props: "Пропсы",
    notes: "Поведение и доступность",
    browserSupport: "Поддержка браузеров",
    feature0:
      "Нативный верхний слой, Escape и закрытие снаружи. Нужен Popover API.",
    feature1:
      "Положение рядом с кнопкой; без CSS-якорей работает геометрический JS fallback.",
    feature2:
      "Анимация появления; в старых браузерах содержимое появляется сразу.",
    feature3: "Переходы display; без поддержки слой переключается сразу.",
  },
}

export async function generateMetadata({ params }: Props) {
  const { locale } = await params
  const t = content[locale as Locale]
  return pageMetadata({
    locale,
    path: "/docs/components/hover-card",
    title: t.title,
    description: t.description,
  })
}
export default async function Page({ params }: Props) {
  const { locale: code } = await params
  setRequestLocale(code)
  const locale = code as Locale
  const t = content[locale]
  const props = [
    {
      name: "HoverCard.open / defaultOpen",
      type: "boolean",
      default: "false",
      description: t.description4,
    },
    {
      name: "onOpenChange",
      type: "(open: boolean) => void",
      description: t.description5,
    },
    {
      name: "openDelay / closeDelay",
      type: "number",
      default: "500 / 150",
      description: t.description6,
    },
    {
      name: "disabled",
      type: "boolean",
      default: "false",
      description: t.description7,
    },
    {
      name: "HoverCardTrigger.asChild",
      type: "boolean",
      default: "false",
      description: t.description8,
    },
    {
      name: "HoverCardContent.side",
      type: '"top" | "right" | "bottom" | "left"',
      default: '"bottom"',
      description: t.description9,
    },
    {
      name: "align",
      type: '"start" | "center" | "end"',
      default: '"start"',
      description: t.description10,
    },
    {
      name: "sideOffset",
      type: "number",
      default: "0.5",
      description: t.description11,
    },
    {
      name: "className / style",
      type: "string / CSSProperties",
      description: t.description12,
    },
  ]
  const examples = [
    {
      title: t.title2,
      description: t.description3,
      demo: <HoverCardControlledDemo locale={locale} />,
      code: `<HoverCard open={open} onOpenChange={setOpen}
  openDelay={100} closeDelay={250}>
  <HoverCardTrigger>Quick preview</HoverCardTrigger>
  <HoverCardContent side="top" align="center" sideOffset={0.5}>
    Profile details
  </HoverCardContent>
</HoverCard>`,
    },
  ]
  const notes = t.notes13
  const toc = [
    { id: "browser-support", title: t.browserSupport, level: 2 },
    { id: "preview", title: t.preview, level: 2 },
    { id: "installation", title: t.installation, level: 2 },
    { id: "usage", title: t.usage, level: 2 },
    { id: "examples", title: t.examples, level: 2 },
    { id: "props", title: t.props, level: 2 },
    { id: "behavior", title: t.notes, level: 2 },
  ]
  const h2 = "scroll-m-20 border-b pb-2 text-2xl font-semibold tracking-tight"
  return (
    <DocsPage toc={toc}>
      <div className="space-y-8">
        <DocsPageNav title={t.title} />
        <p className="text-muted-foreground">{t.intro1}</p>
        <BrowserSupport
          title={t.browserSupport}
          features={[
            { featureId: "popover", description: t.feature0 },
            { featureId: "anchor-positioning", description: t.feature1 },
            { featureId: "starting-style", description: t.feature2 },
            { featureId: "transition-behavior", description: t.feature3 },
          ]}
        />
        <div className="space-y-4">
          <h2 id="preview" className={h2}>
            {t.preview}
          </h2>
          <div className="flex justify-center py-12 bg-muted/30 rounded-lg px-4">
            {<HoverCardDemo locale={locale} />}
          </div>
        </div>
        <div className="space-y-4">
          <h2 id="installation" className={h2}>
            {t.installation}
          </h2>
          <CodeInstall slug="hover-card" />
        </div>
        <div className="space-y-4">
          <h2 id="usage" className={h2}>
            {t.usage}
          </h2>
          <UsageCode
            slug="hover-card"
            react={`import { HoverCard, HoverCardTrigger, HoverCardContent }
  from "@/components/ui/hover-card"

<HoverCard>
  <HoverCardTrigger asChild>
    <a href="/people/alex">Alex Morgan</a>
  </HoverCardTrigger>
  <HoverCardContent>
    <p>Product designer at Goose Labs.</p>
    <a href="/people/alex">View profile</a>
  </HoverCardContent>
</HoverCard>`}
          />
        </div>
        <div className="space-y-8">
          <h2 id="examples" className={h2}>
            {t.examples}
          </h2>
          {examples.map((example) => (
            <div key={example.title}>
              <h3 className="text-lg font-medium mb-3">{example.title}</h3>
              <p className="text-sm text-muted-foreground mb-4">
                {example.description}
              </p>
              <div className="flex justify-center py-8 bg-muted/30 rounded-lg px-4">
                {example.demo}
              </div>
              {example.code && (
                <CodeBlock className="mt-4">{example.code}</CodeBlock>
              )}
            </div>
          ))}
        </div>
        <DocsPropsTable props={props} />
        <div className="space-y-4">
          <h2 id="behavior" className={h2}>
            {t.notes}
          </h2>
          <ul className="list-disc space-y-2 ps-6 text-sm text-muted-foreground">
            {notes.map((note) => (
              <li key={note}>{note}</li>
            ))}
          </ul>
        </div>
      </div>
    </DocsPage>
  )
}
