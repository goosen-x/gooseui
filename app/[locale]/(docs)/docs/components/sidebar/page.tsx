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
import { SidebarDemo } from "./sidebar-demo"

type Props = { params: Promise<{ locale: string }> }

const h2 = "scroll-m-20 border-b pb-2 text-2xl font-semibold tracking-tight"

const en = {
  title: "Sidebar",
  description:
    "A collapsible sidebar with foldable groups, no JavaScript: details, a checkbox and :has()",
  intro:
    "An application sidebar built without a script. Groups are native details elements, so they fold with a click, Enter or Space. Collapsing is a checkbox inside the trigger button and the layout reads it with :has(). The layout answers to the width of its own container: wide gives a sidebar that hides or shrinks to an icon rail, narrow gives an off-canvas panel with a backdrop. It is all server-rendered and works before hydration.",
  browserSupport: "Browser Support",
  supportHas:
    "Reads the checkbox state to collapse or open the sidebar. Without it the sidebar stays in its default open state and the trigger does nothing.",
  supportContainer:
    "Switches between the wide sidebar and the off-canvas panel by the width of the layout container. Without it the sidebar stays wide.",
  supportDetails:
    "Folds and unfolds a group with keyboard and mouse, no script.",
  preview: "Preview",
  installation: "Installation",
  usage: "Usage",
  examples: "Examples",
  demo: {
    brand: "Goose Inc",
    platform: "Platform",
    projects: "Projects",
    playground: "Playground",
    history: "History",
    settings: "Settings",
    general: "General",
    team: "Team",
    design: "Design",
    sales: "Sales",
    travel: "Travel",
    user: "Account",
    pageTitle: "Dashboard",
    pageText:
      "Click the panel button to collapse the sidebar. Fold a group by clicking its label.",
    collapse: "Collapse sidebar",
    open: "Open sidebar",
  },
  iconTitle: "Icon rail",
  iconText:
    'collapsible="icon" shrinks the sidebar to a narrow rail with icons instead of hiding it. Labels, group titles and nested lists disappear, titles remain as tooltips.',
  narrowTitle: "Narrow container: off-canvas panel",
  narrowText:
    "Below 40rem of container width the sidebar becomes a panel that slides in over the content, with a backdrop that closes it. This frame is 340px wide, so it behaves like a phone.",
  props: "Props",
  pId: "SidebarProvider: id used by the backdrop to close the panel. Must match sidebarId of the trigger. Default sidebar; make it unique when there are several sidebars on a page",
  pSidebarId: "SidebarTrigger: same value as id of the provider",
  pLabels:
    "SidebarTrigger: accessible names of the two checkboxes (collapse and open)",
  pSide: "Sidebar: side of the layout",
  pCollapsible:
    "Sidebar: what the button does on wide containers. offcanvas hides it, icon leaves an icon rail, none keeps it open",
  pDefaultOpen: "SidebarGroup: start expanded (a native details element)",
  pIsActive:
    "SidebarMenuButton: highlight the current page and set aria-current",
  pIcon: "SidebarMenuButton: leading icon, visible in the icon rail",
  pAsChild:
    "SidebarMenuButton: render the only child, for example a framework Link",
  pClassName:
    "Additional CSS classes on any part. Width is the --sidebar-width variable on the provider (16rem)",
  features: "Features",
  featureList: [
    "No client JavaScript: collapse and open are native checkboxes, groups are details elements.",
    "The layout reads the checkbox with :has() on the provider, so toggling works before hydration.",
    "Responds to the container width, not the viewport, so it also fits a sidebar inside a card or a framed preview. The breakpoint is 40rem.",
    "The panel is position: absolute inside the provider: give the provider a height (h-svh or min-h-svh for a full page).",
    "Hidden sidebar and closed panel use visibility: hidden, so their links leave the Tab order.",
    "Uses the sidebar color tokens (--sidebar, --sidebar-accent, ...).",
    "There is no keyboard shortcut and no remembered state: keep the choice in your own code if you need it.",
  ],
}

const content: Dict<typeof en> = {
  en,
  ru: {
    title: "Sidebar",
    description:
      "Сворачиваемая боковая панель со складными группами без JavaScript: details, чекбокс и :has()",
    intro:
      "Боковая панель приложения без скриптов. Группы — нативные элементы details, поэтому они складываются кликом, Enter или пробелом. Сворачивание — чекбокс внутри кнопки-триггера, а раскладка читает его через :has(). Раскладка зависит от ширины собственного контейнера: на широком панель скрывается или сжимается до полосы с иконками, на узком становится выезжающей панелью с затемнением. Всё рендерится на сервере и работает ещё до гидратации.",
    browserSupport: "Поддержка браузеров",
    supportHas:
      "Читает состояние чекбокса, чтобы свернуть или открыть панель. Без поддержки панель остаётся открытой, а кнопка ничего не делает.",
    supportContainer:
      "Переключает широкую панель и выезжающую по ширине контейнера раскладки. Без поддержки панель остаётся широкой.",
    supportDetails:
      "Складывает и раскрывает группу с клавиатуры и мышью, без скриптов.",
    preview: "Превью",
    installation: "Установка",
    usage: "Использование",
    examples: "Примеры",
    demo: {
      brand: "Goose Inc",
      platform: "Платформа",
      projects: "Проекты",
      playground: "Песочница",
      history: "История",
      settings: "Настройки",
      general: "Общие",
      team: "Команда",
      design: "Дизайн",
      sales: "Продажи",
      travel: "Поездки",
      user: "Аккаунт",
      pageTitle: "Дашборд",
      pageText:
        "Нажмите кнопку с панелью, чтобы свернуть сайдбар. Группу можно сложить кликом по её названию.",
      collapse: "Свернуть боковую панель",
      open: "Открыть боковую панель",
    },
    iconTitle: "Полоса с иконками",
    iconText:
      'collapsible="icon" сжимает панель до узкой полосы с иконками вместо полного скрытия. Подписи, заголовки групп и вложенные списки пропадают, названия остаются во всплывающих подсказках.',
    narrowTitle: "Узкий контейнер: выезжающая панель",
    narrowText:
      "Когда контейнер уже 40rem, панель становится выезжающей поверх содержимого, с затемнением, по клику на которое она закрывается. Эта рамка шириной 340px, поэтому ведёт себя как телефон.",
    props: "Пропсы",
    pId: "SidebarProvider: id, через который затемнение закрывает панель. Должен совпадать с sidebarId у триггера. По умолчанию sidebar; сделайте уникальным, если панелей на странице несколько",
    pSidebarId: "SidebarTrigger: то же значение, что id у провайдера",
    pLabels:
      "SidebarTrigger: доступные имена двух чекбоксов (свернуть и открыть)",
    pSide: "Sidebar: сторона раскладки",
    pCollapsible:
      "Sidebar: что делает кнопка на широком контейнере. offcanvas скрывает панель, icon оставляет полосу с иконками, none держит открытой",
    pDefaultOpen: "SidebarGroup: начинать развёрнутой (нативный details)",
    pIsActive:
      "SidebarMenuButton: подсветить текущую страницу и поставить aria-current",
    pIcon: "SidebarMenuButton: иконка слева, видна в полосе с иконками",
    pAsChild:
      "SidebarMenuButton: отрисовать единственного потомка, например Link фреймворка",
    pClassName:
      "Дополнительные CSS-классы любой части. Ширина — переменная --sidebar-width у провайдера (16rem)",
    features: "Возможности",
    featureList: [
      "Нет клиентского JavaScript: сворачивание и открытие — нативные чекбоксы, группы — элементы details.",
      "Раскладка читает чекбокс через :has() на провайдере, поэтому переключение работает до гидратации.",
      "Реагирует на ширину контейнера, а не окна, поэтому подходит и для панели внутри карточки или рамки с превью. Порог — 40rem.",
      "Панель стоит как position: absolute внутри провайдера: задайте провайдеру высоту (h-svh или min-h-svh для целой страницы).",
      "Скрытая панель использует visibility: hidden, поэтому её ссылки выходят из порядка Tab.",
      "Использует цветовые токены sidebar (--sidebar, --sidebar-accent, ...).",
      "Горячей клавиши и запоминания состояния нет: храните выбор в своём коде, если он нужен.",
    ],
  },
}

export async function generateMetadata({ params }: Props) {
  const { locale } = await params
  const t = content[locale as Locale]
  return pageMetadata({
    locale,
    path: "/docs/components/sidebar",
    title: t.title,
    description: t.description,
  })
}

export default async function SidebarPage({ params }: Props) {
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
            { featureId: "has", description: t.supportHas },
            { featureId: "container-queries", description: t.supportContainer },
            { featureId: "details", description: t.supportDetails },
          ]}
        />

        <div className="space-y-4">
          <h2 id="preview" className={h2}>
            {t.preview}
          </h2>
          <div className="rounded-lg bg-muted/30 p-4">
            <SidebarDemo t={t.demo} id="sidebar-preview" />
          </div>
        </div>

        <div className="space-y-4">
          <h2 id="installation" className={h2}>
            {t.installation}
          </h2>
          <CodeInstall slug="sidebar" />
        </div>

        <div className="space-y-4">
          <h2 id="usage" className={h2}>
            {t.usage}
          </h2>
          <UsageCode
            slug="sidebar"
            react={`import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarInset,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  SidebarTrigger,
} from "@/components/ui/sidebar"

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <SidebarProvider className="h-svh">
      <Sidebar>
        <SidebarContent>
          <SidebarGroup>
            <SidebarGroupLabel>Platform</SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu>
                <SidebarMenuItem>
                  <SidebarMenuButton href="/" isActive>
                    Home
                  </SidebarMenuButton>
                </SidebarMenuItem>
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        </SidebarContent>
      </Sidebar>
      <SidebarInset>
        <header className="flex h-12 items-center gap-2 border-b px-3">
          <SidebarTrigger />
        </header>
        {children}
      </SidebarInset>
    </SidebarProvider>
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
              <h3 className="mb-3 text-lg font-medium">{t.iconTitle}</h3>
              <p className="mb-4 text-sm text-muted-foreground">{t.iconText}</p>
              <div className="rounded-lg bg-muted/30 p-4">
                <SidebarDemo t={t.demo} id="sidebar-icon" collapsible="icon" />
              </div>
              <CodeBlock className="mt-4">{`<Sidebar collapsible="icon">…</Sidebar>`}</CodeBlock>
            </div>

            <div>
              <h3 className="mb-3 text-lg font-medium">{t.narrowTitle}</h3>
              <p className="mb-4 text-sm text-muted-foreground">
                {t.narrowText}
              </p>
              <div className="flex justify-center rounded-lg bg-muted/30 p-4">
                <SidebarDemo t={t.demo} id="sidebar-narrow" narrow />
              </div>
              <CodeBlock className="mt-4">{`<SidebarProvider id="docs-nav">
  …
  <SidebarTrigger sidebarId="docs-nav" />
</SidebarProvider>`}</CodeBlock>
            </div>
          </div>
        </div>

        <DocsPropsTable
          props={[
            {
              name: "id",
              type: "string",
              default: '"sidebar"',
              description: t.pId,
            },
            {
              name: "sidebarId",
              type: "string",
              default: '"sidebar"',
              description: t.pSidebarId,
            },
            {
              name: "labels",
              type: "{ collapse?: string; open?: string }",
              description: t.pLabels,
            },
            {
              name: "side",
              type: '"left" | "right"',
              default: '"left"',
              description: t.pSide,
            },
            {
              name: "collapsible",
              type: '"offcanvas" | "icon" | "none"',
              default: '"offcanvas"',
              description: t.pCollapsible,
            },
            {
              name: "defaultOpen",
              type: "boolean",
              default: "true",
              description: t.pDefaultOpen,
            },
            {
              name: "isActive",
              type: "boolean",
              default: "false",
              description: t.pIsActive,
            },
            { name: "icon", type: "ReactNode", description: t.pIcon },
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
