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
  ResizableHandle,
  ResizablePanel,
  ResizablePanelGroup,
} from "@/registry/gooseui/ui/resizable"

type Props = { params: Promise<{ locale: string }> }

const h2 = "scroll-m-20 border-b pb-2 text-2xl font-semibold tracking-tight"

const en = {
  title: "Resizable",
  description:
    "Split panes with draggable separators, horizontal or vertical, with keyboard control",
  intro:
    "Two or more panels divided by separators you can drag or move with the arrow keys. Panels are plain flex children whose size is their flex-grow, so the layout and the initial sizes are CSS and correct before hydration. A small client script handles pointer events and the keyboard by rewriting the two neighbouring sizes directly, without React state. Separators follow the ARIA window splitter pattern.",
  preview: "Preview",
  installation: "Installation",
  usage: "Usage",
  examples: "Examples",
  one: "One",
  two: "Two",
  three: "Three",
  sidebar: "Sidebar",
  content: "Content",
  verticalTitle: "Vertical and nested",
  verticalText:
    'direction="vertical" stacks the panels. Groups nest freely: here a vertical group sits inside the second panel of a horizontal one. The group needs a height.',
  limitsTitle: "Limits",
  limitsText:
    "minSize and maxSize (percent of the group) stop a panel from shrinking or growing past a limit, for the mouse and for the keyboard. Here the sidebar stays between 20% and 40%.",
  keyboardTitle: "Keyboard",
  keyboardText:
    "Every separator is focusable and has role=separator with aria-valuenow, aria-valuemin and aria-valuemax (the size of the panel before it, in percent).",
  keys: [
    ["← →", "Resize 5% in a horizontal group (Shift: 10%)"],
    ["↑ ↓", "Resize 5% in a vertical group (Shift: 10%)"],
    ["Home End", "Jump to the smallest and the largest size"],
  ],
  props: "Props",
  pDirection:
    "ResizablePanelGroup: horizontal puts panels side by side, vertical stacks them",
  pDefaultSize:
    "ResizablePanel: initial size as a ratio, usually percent. Set it on all panels of a group or on none",
  pMinSize: "ResizablePanel: smallest size, percent of the group",
  pMaxSize: "ResizablePanel: largest size, percent of the group",
  pWithHandle: "ResizableHandle: show a grip in the middle of the separator",
  pAriaLabel: "ResizableHandle: accessible name of the separator",
  pClassName: "Additional CSS classes on any part",
  features: "Features",
  featureList: [
    "Layout and initial sizes are CSS (flex-grow), so the panes are right before hydration. Only dragging needs the script.",
    "Dragging rewrites the two neighbouring flex-grow values directly on the DOM: no React state and no re-render while you drag.",
    "Pointer events with pointer capture: mouse, touch and pen, and the drag does not stop when the pointer leaves the separator.",
    "role=separator, tabIndex 0, aria-orientation, aria-valuenow, aria-valuemin and aria-valuemax; arrow keys, Home and End.",
    "Works in right-to-left layouts: the horizontal direction is mirrored.",
    "The group needs a size along its direction (h-64, h-full or a fixed width). Separators must be direct children of the group, each between two panels.",
    "Sizes are not saved and there is no onLayout callback: the script only owns the DOM. Read the aria-valuenow of a separator if you need a size.",
  ],
}

const content: Dict<typeof en> = {
  en,
  ru: {
    title: "Resizable",
    description:
      "Раздвигаемые панели с перетаскиваемыми разделителями, горизонтальные и вертикальные, с управлением с клавиатуры",
    intro:
      "Две и больше панелей, разделённых разделителями, которые можно тянуть мышью или двигать стрелками. Панели — обычные flex-элементы, размер которых равен их flex-grow, поэтому раскладка и начальные размеры — это CSS и они верны до гидратации. Небольшой клиентский скрипт обрабатывает события указателя и клавиатуру, напрямую переписывая размеры двух соседних панелей, без состояния React. Разделители следуют паттерну ARIA window splitter.",
    preview: "Превью",
    installation: "Установка",
    usage: "Использование",
    examples: "Примеры",
    one: "Один",
    two: "Два",
    three: "Три",
    sidebar: "Боковая",
    content: "Содержимое",
    verticalTitle: "Вертикальная и вложенные",
    verticalText:
      'direction="vertical" складывает панели в столбец. Группы вкладываются свободно: здесь вертикальная группа лежит во второй панели горизонтальной. Группе нужна высота.',
    limitsTitle: "Ограничения",
    limitsText:
      "minSize и maxSize (проценты от группы) не дают панели стать меньше или больше предела, и для мыши, и для клавиатуры. Здесь боковая панель остаётся между 20% и 40%.",
    keyboardTitle: "Клавиатура",
    keyboardText:
      "Каждый разделитель получает фокус и имеет role=separator с aria-valuenow, aria-valuemin и aria-valuemax (размер предыдущей панели в процентах).",
    keys: [
      ["← →", "Изменить на 5% в горизонтальной группе (Shift: 10%)"],
      ["↑ ↓", "Изменить на 5% в вертикальной группе (Shift: 10%)"],
      ["Home End", "Перейти к наименьшему и наибольшему размеру"],
    ],
    props: "Пропсы",
    pDirection:
      "ResizablePanelGroup: horizontal ставит панели рядом, vertical — в столбец",
    pDefaultSize:
      "ResizablePanel: начальный размер как доля, обычно проценты. Задайте у всех панелей группы или ни у одной",
    pMinSize: "ResizablePanel: наименьший размер, проценты от группы",
    pMaxSize: "ResizablePanel: наибольший размер, проценты от группы",
    pWithHandle: "ResizableHandle: показать ручку посередине разделителя",
    pAriaLabel: "ResizableHandle: доступное имя разделителя",
    pClassName: "Дополнительные CSS-классы любой части",
    features: "Возможности",
    featureList: [
      "Раскладка и начальные размеры — CSS (flex-grow), поэтому панели верны до гидратации. Скрипт нужен только для перетаскивания.",
      "Перетаскивание переписывает два соседних flex-grow прямо в DOM: без состояния React и перерисовок во время движения.",
      "События указателя с захватом: мышь, касание и стилус, и перетаскивание не обрывается, когда указатель уходит с разделителя.",
      "role=separator, tabIndex 0, aria-orientation, aria-valuenow, aria-valuemin и aria-valuemax; стрелки, Home и End.",
      "Работает в раскладках справа налево: горизонтальное направление зеркалится.",
      "Группе нужен размер вдоль её направления (h-64, h-full или фиксированная ширина). Разделители должны быть прямыми детьми группы, каждый между двумя панелями.",
      "Размеры не сохраняются, колбэка onLayout нет: скрипт владеет только DOM. Нужен размер — читайте aria-valuenow разделителя.",
    ],
  },
}

export async function generateMetadata({ params }: Props) {
  const { locale } = await params
  const t = content[locale as Locale]
  return pageMetadata({
    locale,
    path: "/docs/components/resizable",
    title: t.title,
    description: t.description,
  })
}

const cell = "flex h-full items-center justify-center p-4 text-sm font-medium"

export default async function ResizablePage({ params }: Props) {
  const { locale } = await params
  setRequestLocale(locale)
  const t = content[locale as Locale]

  const toc = [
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

        <div className="space-y-4">
          <h2 id="preview" className={h2}>
            {t.preview}
          </h2>
          <div className="rounded-lg bg-muted/30 p-4">
            <ResizablePanelGroup
              direction="horizontal"
              className="h-40 max-w-md rounded-lg border bg-background"
            >
              <ResizablePanel defaultSize={50}>
                <div className={cell}>{t.one}</div>
              </ResizablePanel>
              <ResizableHandle withHandle aria-label={t.one} />
              <ResizablePanel defaultSize={50}>
                <div className={cell}>{t.two}</div>
              </ResizablePanel>
            </ResizablePanelGroup>
          </div>
        </div>

        <div className="space-y-4">
          <h2 id="installation" className={h2}>
            {t.installation}
          </h2>
          <CodeInstall slug="resizable" />
        </div>

        <div className="space-y-4">
          <h2 id="usage" className={h2}>
            {t.usage}
          </h2>
          <UsageCode
            slug="resizable"
            react={`import {
  ResizableHandle,
  ResizablePanel,
  ResizablePanelGroup,
} from "@/components/ui/resizable"

export default function Example() {
  return (
    <ResizablePanelGroup
      direction="horizontal"
      className="h-40 max-w-md rounded-lg border"
    >
      <ResizablePanel defaultSize={50}>One</ResizablePanel>
      <ResizableHandle withHandle />
      <ResizablePanel defaultSize={50}>Two</ResizablePanel>
    </ResizablePanelGroup>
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
              <h3 className="mb-3 text-lg font-medium">{t.verticalTitle}</h3>
              <p className="mb-4 text-sm text-muted-foreground">
                {t.verticalText}
              </p>
              <div className="rounded-lg bg-muted/30 p-4">
                <ResizablePanelGroup
                  direction="horizontal"
                  className="h-52 max-w-lg rounded-lg border bg-background"
                >
                  <ResizablePanel defaultSize={25}>
                    <div className={cell}>{t.one}</div>
                  </ResizablePanel>
                  <ResizableHandle withHandle aria-label={t.one} />
                  <ResizablePanel defaultSize={75}>
                    <ResizablePanelGroup direction="vertical">
                      <ResizablePanel defaultSize={30}>
                        <div className={cell}>{t.two}</div>
                      </ResizablePanel>
                      <ResizableHandle withHandle aria-label={t.two} />
                      <ResizablePanel defaultSize={70}>
                        <div className={cell}>{t.three}</div>
                      </ResizablePanel>
                    </ResizablePanelGroup>
                  </ResizablePanel>
                </ResizablePanelGroup>
              </div>
              <CodeBlock className="mt-4">{`<ResizablePanelGroup direction="horizontal" className="h-52">
  <ResizablePanel defaultSize={25}>One</ResizablePanel>
  <ResizableHandle withHandle />
  <ResizablePanel defaultSize={75}>
    <ResizablePanelGroup direction="vertical">
      <ResizablePanel defaultSize={30}>Two</ResizablePanel>
      <ResizableHandle withHandle />
      <ResizablePanel defaultSize={70}>Three</ResizablePanel>
    </ResizablePanelGroup>
  </ResizablePanel>
</ResizablePanelGroup>`}</CodeBlock>
            </div>

            <div>
              <h3 className="mb-3 text-lg font-medium">{t.limitsTitle}</h3>
              <p className="mb-4 text-sm text-muted-foreground">
                {t.limitsText}
              </p>
              <div className="rounded-lg bg-muted/30 p-4">
                <ResizablePanelGroup
                  direction="horizontal"
                  className="h-36 max-w-lg rounded-lg border bg-background"
                >
                  <ResizablePanel defaultSize={30} minSize={20} maxSize={40}>
                    <div className={cell}>{t.sidebar}</div>
                  </ResizablePanel>
                  <ResizableHandle aria-label={t.sidebar} />
                  <ResizablePanel defaultSize={70}>
                    <div className={cell}>{t.content}</div>
                  </ResizablePanel>
                </ResizablePanelGroup>
              </div>
              <CodeBlock className="mt-4">{`<ResizablePanel defaultSize={30} minSize={20} maxSize={40}>
  Sidebar
</ResizablePanel>`}</CodeBlock>
            </div>

            <div>
              <h3 className="mb-3 text-lg font-medium">{t.keyboardTitle}</h3>
              <p className="mb-4 text-sm text-muted-foreground">
                {t.keyboardText}
              </p>
              <ul className="space-y-1 text-sm">
                {t.keys.map(([key, text]) => (
                  <li key={key} className="flex gap-3">
                    <kbd className="min-w-20 rounded border bg-muted px-1.5 py-0.5 text-center font-mono text-xs">
                      {key}
                    </kbd>
                    <span className="text-muted-foreground">{text}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        <DocsPropsTable
          props={[
            {
              name: "direction",
              type: '"horizontal" | "vertical"',
              default: '"horizontal"',
              description: t.pDirection,
            },
            {
              name: "defaultSize",
              type: "number",
              description: t.pDefaultSize,
            },
            { name: "minSize", type: "number", description: t.pMinSize },
            { name: "maxSize", type: "number", description: t.pMaxSize },
            {
              name: "withHandle",
              type: "boolean",
              default: "false",
              description: t.pWithHandle,
            },
            {
              name: "aria-label",
              type: "string",
              default: '"Resize"',
              description: t.pAriaLabel,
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
