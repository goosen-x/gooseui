import { ArrowUpRight } from "lucide-react"
import { setRequestLocale } from "next-intl/server"
import { CodeBlock } from "@/components/docs/code-block"
import { DocsPage } from "@/components/docs/docs-page"
import { DocsPageNav } from "@/components/docs/docs-page-nav"
import { DocsPropsTable } from "@/components/docs/docs-props-table"
import { CodeInstall, UsageCode } from "@/components/docs/usage-code"
import type { Dict } from "@/i18n/dict"
import { Link } from "@/i18n/navigation"
import type { Locale } from "@/i18n/routing"
import { BLOCKS_ENABLED } from "@/lib/config/features"
import { pageMetadata } from "@/lib/seo/page-metadata"
import { Button } from "@/registry/gooseui/ui/button"
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyIcon,
  EmptyMedia,
  EmptyTitle,
  emptyIconNames,
} from "@/registry/gooseui/ui/empty"

type Props = { params: Promise<{ locale: string }> }

const h2 = "scroll-m-20 border-b pb-2 text-2xl font-semibold tracking-tight"

const en = {
  title: "Empty",
  description: "Empty state with an icon, a title, a description and actions",
  intro:
    "What to show when a list, a search or a page has nothing to display yet: an icon, a short title, one sentence of explanation and the next step. Plain markup, a server component, no JavaScript. EmptyIcon brings six animated line icons where parts of the drawing move: a folder opens, a letter drops into the tray, a bell rings. Use only the parts you need.",
  preview: "Preview",
  projectsTitle: "No projects yet",
  projectsText:
    "You have not created any projects yet. Get started by creating your first project.",
  create: "Create project",
  import: "Import project",
  installation: "Installation",
  usage: "Usage",
  examples: "Examples",
  outlineTitle: "Outline",
  outlineText:
    "Empty has no border by default. Add border and the dashed style comes with it.",
  notificationsTitle: "No notifications",
  notificationsText:
    "You are all caught up. New notifications will appear here.",
  refresh: "Refresh",
  searchTitle: "With a link and without an icon background",
  searchText:
    "The default EmptyMedia variant has no background, so any icon or picture fits. Links in the description are underlined.",
  searchHeading: "No results found",
  searchBody: "Nothing matches your search. Try different keywords or",
  searchLink: "clear the filters",
  learn: "Learn more",
  galleryTitle: "All icons",
  galleryText:
    "EmptyIcon takes any icon from AnimatedIcon (installed with Empty), the six below are picked for common empty states. offline is an alias of wifi-off. Each loop starts and ends in the rest pose, and with reduced motion the icon stays in that pose.",
  gallerySet: "The whole set is on the",
  galleryLink: "icons page",
  iconLabels: {
    folder: "folder: the front wall falls open and shuts again",
    search: "search: the lens looks around, a glint runs over the glass",
    inbox: "inbox: a letter drops into the box",
    file: "file: lines are written one by one",
    offline: "offline: the signal blinks out, the slash is drawn",
    bell: "bell: the bell swings, the clapper strikes",
  },
  hoverTitle: "Play on hover",
  hoverText:
    'With animate="hover" the icon rests until the pointer is over the Empty or focus moves inside it. Hover the block below.',
  offlineTitle: "You are offline",
  offlineText:
    "Check your connection. We will sync the changes once you are back.",
  retry: "Try again",
  emptyIcon: "EmptyIcon",
  emptyIconText:
    "An inline SVG on the lucide grid: 24 viewBox, currentColor, round caps. Size and color come from className, like any lucide icon. It is aria-hidden by default, so the title next to it carries the meaning.",
  iName:
    "Which icon to draw: one of the six empty-state icons or any AnimatedIcon name",
  iAnimate:
    '"loop" plays all the time, "hover" plays while the pointer is over the Empty or focus is inside it, "none" shows the rest pose',
  iStroke: "Line width in viewBox units, as in lucide",
  iClassName: "Size and color, size-6 by default",
  iRest: "Any other SVG attribute",
  thProp: "Prop",
  thType: "Type",
  thDefault: "Default",
  thDescription: "Description",
  props: "Props",
  pVariant: "EmptyMedia: plain content or an icon in a rounded square",
  pClassName: "Additional CSS classes (every part)",
  pParts:
    "Empty, EmptyHeader, EmptyMedia, EmptyTitle, EmptyDescription and EmptyContent accept all props of their HTML element",
}

const content: Dict<typeof en> = {
  en,
  ru: {
    title: "Empty",
    description:
      "Пустое состояние с иконкой, заголовком, описанием и действиями",
    intro:
      "Что показать, когда в списке, поиске или на странице пока нечего показывать: иконку, короткий заголовок, одно предложение с пояснением и следующий шаг. Простая разметка, серверный компонент, без JavaScript. В EmptyIcon шесть анимированных линейных иконок, у которых двигаются части рисунка: открывается папка, письмо падает в лоток, звенит колокольчик. Используйте только нужные части.",
    preview: "Превью",
    projectsTitle: "Проектов пока нет",
    projectsText:
      "Вы ещё не создали ни одного проекта. Начните с создания первого.",
    create: "Создать проект",
    import: "Импортировать проект",
    installation: "Установка",
    usage: "Использование",
    examples: "Примеры",
    outlineTitle: "С рамкой",
    outlineText:
      "По умолчанию у Empty нет рамки. Добавьте border, и пунктирный стиль уже заложен.",
    notificationsTitle: "Нет уведомлений",
    notificationsText: "Вы всё прочитали. Новые уведомления появятся здесь.",
    refresh: "Обновить",
    searchTitle: "Со ссылкой и без подложки у иконки",
    searchText:
      "У варианта EmptyMedia по умолчанию нет фона, поэтому подойдёт любая иконка или картинка. Ссылки в описании подчёркнуты.",
    searchHeading: "Ничего не найдено",
    searchBody:
      "Ничего не подходит под ваш запрос. Попробуйте другие слова или",
    searchLink: "сбросьте фильтры",
    learn: "Подробнее",
    galleryTitle: "Все иконки",
    galleryText:
      "EmptyIcon принимает любую иконку из AnimatedIcon (ставится вместе с Empty), шесть ниже подобраны для частых пустых состояний. offline это псевдоним wifi-off. Каждый цикл начинается и заканчивается в позе покоя, а при «уменьшить движение» иконка в ней и остаётся.",
    gallerySet: "Весь набор на",
    galleryLink: "странице иконок",
    iconLabels: {
      folder: "folder: передняя стенка откидывается и закрывается",
      search: "search: лупа оглядывается, по стеклу пробегает блик",
      inbox: "inbox: письмо падает в ящик",
      file: "file: строки пишутся по очереди",
      offline: "offline: сигнал мигает и гаснет, рисуется черта",
      bell: "bell: колокольчик качается, язычок бьёт",
    },
    hoverTitle: "Анимация при наведении",
    hoverText:
      'С animate="hover" иконка стоит, пока курсор не окажется над Empty или фокус не попадёт внутрь. Наведите на блок ниже.',
    offlineTitle: "Нет подключения",
    offlineText:
      "Проверьте интернет. Изменения синхронизируются, когда связь вернётся.",
    retry: "Повторить",
    emptyIcon: "EmptyIcon",
    emptyIconText:
      "Встроенный SVG на сетке lucide: viewBox 24, currentColor, скруглённые концы. Размер и цвет задаются через className, как у любой иконки lucide. По умолчанию aria-hidden, смысл передаёт заголовок рядом.",
    iName:
      "Какую иконку нарисовать: одну из шести для пустых состояний или любую из AnimatedIcon",
    iAnimate:
      "«loop» играет постоянно, «hover» играет, пока курсор над Empty или фокус внутри него, «none» показывает позу покоя",
    iStroke: "Толщина линии в единицах viewBox, как в lucide",
    iClassName: "Размер и цвет, по умолчанию size-6",
    iRest: "Любые другие атрибуты SVG",
    thProp: "Проп",
    thType: "Тип",
    thDefault: "По умолчанию",
    thDescription: "Описание",
    props: "Пропсы",
    pVariant: "EmptyMedia: просто содержимое или иконка в скруглённом квадрате",
    pClassName: "Дополнительные CSS-классы (у каждой части)",
    pParts:
      "Empty, EmptyHeader, EmptyMedia, EmptyTitle, EmptyDescription и EmptyContent принимают все пропсы своего HTML-элемента",
  },
}

export async function generateMetadata({ params }: Props) {
  const { locale } = await params
  const t = content[locale as Locale]
  return pageMetadata({
    locale,
    path: "/docs/components/empty",
    title: t.title,
    description: t.description,
  })
}

export default async function EmptyPage({ params }: Props) {
  const { locale } = await params
  setRequestLocale(locale)
  const t = content[locale as Locale]

  const toc = [
    { id: "preview", title: t.preview, level: 2 },
    { id: "installation", title: t.installation, level: 2 },
    { id: "usage", title: t.usage, level: 2 },
    { id: "examples", title: t.examples, level: 2 },
    { id: "props", title: t.props, level: 2 },
    { id: "empty-icon", title: t.emptyIcon, level: 2 },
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
          <div className="flex justify-center rounded-lg bg-muted/30 py-12">
            <Empty>
              <EmptyHeader>
                <EmptyMedia variant="icon">
                  <EmptyIcon name="folder" />
                </EmptyMedia>
                <EmptyTitle>{t.projectsTitle}</EmptyTitle>
                <EmptyDescription>{t.projectsText}</EmptyDescription>
              </EmptyHeader>
              <EmptyContent>
                <div className="flex flex-wrap justify-center gap-2">
                  <Button>{t.create}</Button>
                  <Button variant="outline">{t.import}</Button>
                </div>
              </EmptyContent>
            </Empty>
          </div>
        </div>

        <div className="space-y-4">
          <h2 id="installation" className={h2}>
            {t.installation}
          </h2>
          <CodeInstall slug="empty" />
        </div>

        <div className="space-y-4">
          <h2 id="usage" className={h2}>
            {t.usage}
          </h2>
          <UsageCode
            slug="empty"
            react={`import { Button } from "@/components/ui/button"
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyIcon,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty"

export default function Example() {
  return (
    <Empty>
      <EmptyHeader>
        <EmptyMedia variant="icon">
          <EmptyIcon name="folder" />
        </EmptyMedia>
        <EmptyTitle>No projects yet</EmptyTitle>
        <EmptyDescription>
          Get started by creating your first project.
        </EmptyDescription>
      </EmptyHeader>
      <EmptyContent>
        <Button>Create project</Button>
      </EmptyContent>
    </Empty>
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
              <h3 className="mb-3 text-lg font-medium">{t.outlineTitle}</h3>
              <p className="mb-4 text-sm text-muted-foreground">
                {t.outlineText}
              </p>
              <div className="flex justify-center rounded-lg bg-muted/30 p-4">
                <Empty className="border">
                  <EmptyHeader>
                    <EmptyMedia variant="icon">
                      <EmptyIcon name="bell" />
                    </EmptyMedia>
                    <EmptyTitle>{t.notificationsTitle}</EmptyTitle>
                    <EmptyDescription>{t.notificationsText}</EmptyDescription>
                  </EmptyHeader>
                  <EmptyContent>
                    <Button variant="outline" size="sm">
                      {t.refresh}
                    </Button>
                  </EmptyContent>
                </Empty>
              </div>
              <CodeBlock className="mt-4">{`<Empty className="border">…</Empty>`}</CodeBlock>
            </div>

            <div>
              <h3 className="mb-3 text-lg font-medium">{t.searchTitle}</h3>
              <p className="mb-4 text-sm text-muted-foreground">
                {t.searchText}
              </p>
              <div className="flex justify-center rounded-lg bg-muted/30 p-4">
                <Empty>
                  <EmptyHeader>
                    <EmptyMedia>
                      <EmptyIcon
                        name="search"
                        strokeWidth={1.5}
                        className="size-10 text-muted-foreground"
                      />
                    </EmptyMedia>
                    <EmptyTitle>{t.searchHeading}</EmptyTitle>
                    <EmptyDescription>
                      {t.searchBody} <a href="#examples">{t.searchLink}</a>.
                    </EmptyDescription>
                  </EmptyHeader>
                  <EmptyContent>
                    <Button variant="link" asChild>
                      <a href="#props">
                        {t.learn} <ArrowUpRight />
                      </a>
                    </Button>
                  </EmptyContent>
                </Empty>
              </div>
              <CodeBlock className="mt-4">{`<EmptyMedia>
  <EmptyIcon
    name="search"
    strokeWidth={1.5}
    className="size-10 text-muted-foreground"
  />
</EmptyMedia>`}</CodeBlock>
            </div>

            <div>
              <h3 className="mb-3 text-lg font-medium">{t.hoverTitle}</h3>
              <p className="mb-4 text-sm text-muted-foreground">
                {t.hoverText}
              </p>
              <div className="flex justify-center rounded-lg bg-muted/30 p-4">
                <Empty className="border">
                  <EmptyHeader>
                    <EmptyMedia variant="icon">
                      <EmptyIcon name="offline" animate="hover" />
                    </EmptyMedia>
                    <EmptyTitle>{t.offlineTitle}</EmptyTitle>
                    <EmptyDescription>{t.offlineText}</EmptyDescription>
                  </EmptyHeader>
                  <EmptyContent>
                    <Button variant="outline" size="sm">
                      {t.retry}
                    </Button>
                  </EmptyContent>
                </Empty>
              </div>
              <CodeBlock className="mt-4">{`<EmptyMedia variant="icon">
  <EmptyIcon name="offline" animate="hover" />
</EmptyMedia>`}</CodeBlock>
            </div>

            <div>
              <h3 className="mb-3 text-lg font-medium">{t.galleryTitle}</h3>
              <p className="mb-4 text-sm text-muted-foreground">
                {t.galleryText}
                {BLOCKS_ENABLED && (
                  <>
                    {" "}
                    {t.gallerySet}{" "}
                    <Link
                      href="/docs/icons"
                      className="underline underline-offset-4 hover:text-foreground"
                    >
                      {t.galleryLink}
                    </Link>
                    .
                  </>
                )}
              </p>
              <ul className="grid grid-cols-2 gap-3 rounded-lg bg-muted/30 p-4 sm:grid-cols-3">
                {emptyIconNames.map((name) => (
                  <li
                    key={name}
                    className="flex flex-col items-center gap-3 rounded-lg border bg-background p-4 text-center"
                  >
                    <EmptyMedia variant="icon" className="mb-0 size-12">
                      <EmptyIcon name={name} className="size-7" />
                    </EmptyMedia>
                    <span className="text-xs text-muted-foreground">
                      {t.iconLabels[name]}
                    </span>
                  </li>
                ))}
              </ul>
              <CodeBlock className="mt-4">{`<EmptyIcon name="folder" />   // folder | search | inbox | file | offline | bell
<EmptyIcon name="heart" />    // or any AnimatedIcon name
<EmptyIcon name="bell" animate="hover" />
<EmptyIcon name="file" animate="none" strokeWidth={1.5} />`}</CodeBlock>
            </div>
          </div>
        </div>

        <DocsPropsTable
          props={[
            {
              name: "variant",
              type: '"default" | "icon"',
              default: '"default"',
              description: t.pVariant,
            },
            { name: "className", type: "string", description: t.pClassName },
            {
              name: "...props",
              type: 'React.ComponentProps<"div">',
              description: t.pParts,
            },
          ]}
        />

        <div className="space-y-4">
          <h2 id="empty-icon" className={h2}>
            {t.emptyIcon}
          </h2>
          <p className="text-muted-foreground">{t.emptyIconText}</p>
          <div className="overflow-x-auto rounded-lg border">
            <table className="w-full min-w-[500px] text-sm">
              <thead className="bg-muted">
                <tr>
                  <th className="p-3 text-left font-medium">{t.thProp}</th>
                  <th className="p-3 text-left font-medium">{t.thType}</th>
                  <th className="p-3 text-left font-medium">{t.thDefault}</th>
                  <th className="p-3 text-left font-medium">
                    {t.thDescription}
                  </th>
                </tr>
              </thead>
              <tbody>
                {[
                  {
                    name: "name",
                    type: "EmptyIconName | AnimatedIconName",
                    def: "-",
                    description: t.iName,
                  },
                  {
                    name: "animate",
                    type: '"loop" | "hover" | "none"',
                    def: '"loop"',
                    description: t.iAnimate,
                  },
                  {
                    name: "strokeWidth",
                    type: "number",
                    def: "2",
                    description: t.iStroke,
                  },
                  {
                    name: "className",
                    type: "string",
                    def: "-",
                    description: t.iClassName,
                  },
                  {
                    name: "...props",
                    type: 'React.ComponentProps<"svg">',
                    def: "-",
                    description: t.iRest,
                  },
                ].map((p, i) => (
                  <tr key={p.name} className={i > 0 ? "border-t" : ""}>
                    <td className="p-3 font-mono text-xs">{p.name}</td>
                    <td className="p-3 font-mono text-xs">{p.type}</td>
                    <td className="p-3 font-mono text-xs">{p.def}</td>
                    <td className="p-3">{p.description}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </DocsPage>
  )
}
