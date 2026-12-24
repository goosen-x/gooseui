import { setRequestLocale } from "next-intl/server"
import { BrowserSupport } from "@/components/docs/browser-support"
import { DocsPage } from "@/components/docs/docs-page"
import { DocsPageNav } from "@/components/docs/docs-page-nav"
import { DocsPropsTable } from "@/components/docs/docs-props-table"
import { CodeInstall, UsageCode } from "@/components/docs/usage-code"
import type { Dict } from "@/i18n/dict"
import type { Locale } from "@/i18n/routing"
import { pageMetadata } from "@/lib/seo/page-metadata"
import { TraceDemo } from "./trace-demo"

type Props = { params: Promise<{ locale: string }> }
const en = {
  title: "Trace",
  description: "Native expandable rows for actions, tool calls and results.",
  intro:
    "Use Trace to show what a task is doing, for example which file an import is reading and which step failed. Each row shows the action and status. Expand it to see the result, error or a retry button. TraceDescription should name the status explicitly.",
  browserSupport: "Browser Support",
  animatedContent: "Targets the part of each step that opens and closes.",
  animatedSize: "Animates the height from zero to the size of the content.",
  animatedVisibility:
    "Keeps the content visible while it closes. Steps still toggle instantly when the required CSS is unavailable.",
  animatedFocus:
    "Removes the closing content from keyboard navigation immediately. Without it, the row closes instantly.",
  preview: "Preview",
  installation: "Installation",
  usage: "Usage",
  examples: "Composition and behavior",
  example:
    "Focus a row and press Enter or Space to expand or collapse it. Retry the failed step to see the spinner while it runs. The animation respects reduced motion. Place actions and links in TraceContent.",
  parts:
    "TraceItem is a details element. Its first child must be TraceTrigger (summary), containing TraceTitle and TraceDescription. Put output, links and separate actions in TraceContent. Plain pre output wraps on narrow screens. Use CodeBlock when you need horizontal scrolling. Disclosure needs no client JavaScript; callbacks do.",
  props: "Props",
  p0: "Sets data-status and the decorative indicator; supply accessible state text in TraceDescription.",
  p1: "Native initial/open attribute. The browser handles pointer, Enter and Space disclosure.",
  p2: "Native details group name; matching names allow one open item. Omit for independent rows.",
  p3: "Native toggle notification in a client parent; read currentTarget.open.",
  p4: "Title and description only. Keep independently focusable controls in TraceContent.",
}
const content: Dict<typeof en> = {
  en,
  ru: {
    title: "Trace",
    description:
      "Нативные раскрывающиеся строки действий, вызовов инструментов и результатов.",
    intro:
      "Trace показывает, на каком этапе находится задача. Например, какой файл сейчас читается при импорте и на каком шаге возникла ошибка. В строке видны действие и статус, а внутри можно показать результат, ошибку или кнопку повтора. Указывайте статус текстом в TraceDescription.",
    browserSupport: "Поддержка браузеров",
    animatedContent: "Позволяет анимировать раскрываемую часть шага.",
    animatedSize: "Плавно меняет высоту от нуля до высоты содержимого.",
    animatedVisibility:
      "Сохраняет содержимое видимым на время закрытия. Если нужный CSS не поддерживается, шаги открываются и закрываются мгновенно.",
    animatedFocus:
      "Сразу исключает сворачиваемое содержимое из навигации с клавиатуры. Без поддержки строка закрывается мгновенно.",
    preview: "Превью",
    installation: "Установка",
    usage: "Использование",
    examples: "Композиция и поведение",
    example:
      "Сфокусируйте строку и нажмите Enter или пробел, чтобы открыть или закрыть её. Повторите неудачный запрос, чтобы увидеть спиннер во время выполнения. Анимация учитывает настройку уменьшения движения. Размещайте действия и ссылки в TraceContent.",
    parts:
      "TraceItem — элемент details. Его первый потомок — TraceTrigger (summary) с TraceTitle и TraceDescription. Вывод, ссылки и отдельные действия размещайте в TraceContent. На узком экране вывод в pre переносится по строкам. Для горизонтальной прокрутки используйте CodeBlock. Раскрытие работает без клиентского JavaScript, а обработчики требуют его.",
    props: "Пропсы",
    p0: "Задаёт data-status и оформление индикатора; доступный текст состояния укажите в TraceDescription.",
    p1: "Нативный атрибут открытия. Браузер обрабатывает мышь, Enter и пробел.",
    p2: "Нативная группа details: одинаковое имя оставляет открытой одну строку. Без name строки независимы.",
    p3: "Нативное событие toggle в клиентском родителе; состояние в currentTarget.open.",
    p4: "Заголовок и описание. Отдельно фокусируемые действия размещайте в TraceContent.",
  },
}

export async function generateMetadata({ params }: Props) {
  const { locale } = await params
  const t = content[locale as Locale]
  return pageMetadata({
    locale,
    path: "/docs/components/trace",
    title: t.title,
    description: t.description,
  })
}
export default async function Page({ params }: Props) {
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
  const heading =
    "scroll-m-20 border-b pb-2 text-2xl font-semibold tracking-tight"
  return (
    <DocsPage toc={toc}>
      <div className="space-y-8">
        <DocsPageNav title={t.title} />
        <p className="text-muted-foreground">{t.intro}</p>
        <BrowserSupport
          title={t.browserSupport}
          features={[
            { featureId: "details-content", description: t.animatedContent },
            { featureId: "interpolate-size", description: t.animatedSize },
            {
              featureId: "transition-behavior",
              description: t.animatedVisibility,
            },
            { featureId: "interactivity", description: t.animatedFocus },
          ]}
        />
        <section className="space-y-4">
          <h2 id="preview" className={heading}>
            {t.preview}
          </h2>
          <div className="flex justify-center rounded-lg bg-muted/30 p-6">
            <TraceDemo locale={locale} />
          </div>
        </section>
        <section className="space-y-4">
          <h2 id="installation" className={heading}>
            {t.installation}
          </h2>
          <CodeInstall slug="trace" />
        </section>
        <section className="space-y-4">
          <h2 id="usage" className={heading}>
            {t.usage}
          </h2>
          <UsageCode
            slug="trace"
            react={
              'import { Trace, TraceItem, TraceTrigger, TraceTitle, TraceDescription, TraceContent } from "@/components/ui/trace"\n\nexport function Example() {\n  return (\n    <Trace>\n      <TraceItem status="error" open>\n        <TraceTrigger>\n          <TraceTitle>Fetch source</TraceTitle>\n          <TraceDescription>Error · request timed out</TraceDescription>\n        </TraceTrigger>\n        <TraceContent>The server did not respond within 30 seconds.</TraceContent>\n      </TraceItem>\n    </Trace>\n  )\n}'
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
              name: "TraceItem: status",
              type: '"pending" | "running" | "success" | "error"',
              default: '"pending"',
              description: t.p0,
            },
            {
              name: "TraceItem: open",
              type: "boolean",
              default: "false",
              description: t.p1,
            },
            {
              name: "TraceItem: name",
              type: "string",
              default: "\u2014",
              description: t.p2,
            },
            {
              name: "TraceItem: onToggle",
              type: "ReactEventHandler<HTMLDetailsElement>",
              default: "\u2014",
              description: t.p3,
            },
            {
              name: "TraceTrigger: children",
              type: "ReactNode",
              default: "\u2014",
              description: t.p4,
            },
          ]}
        />
      </div>
    </DocsPage>
  )
}
