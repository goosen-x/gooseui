import { setRequestLocale } from "next-intl/server"
import { DocsPage } from "@/components/docs/docs-page"
import { DocsPageNav } from "@/components/docs/docs-page-nav"
import { DocsPropsTable } from "@/components/docs/docs-props-table"
import { CodeInstall, UsageCode } from "@/components/docs/usage-code"
import type { Dict } from "@/i18n/dict"
import type { Locale } from "@/i18n/routing"
import { pageMetadata } from "@/lib/seo/page-metadata"
import { MarkerDemo } from "./marker-demo"

type Props = { params: Promise<{ locale: string }> }
const en = {
  title: "Marker",
  description:
    "Quiet inline labels, bordered statuses and conversation separators.",
  intro:
    "Use Marker inside a message list to show where a new day starts or which replies are unread. It is an informational divider, not a notification or a clickable tag. For a plain line, use Separator.",
  preview: "Preview",
  installation: "Installation",
  usage: "Usage",
  examples: "Composition and behavior",
  example:
    "In this conversation the date applies to both replies, and the unread divider shows the point where reading should resume. A bordered Marker can also display connection state; add role=status when the change should be announced.",
  parts:
    "MarkerContent holds the label. MarkerIcon hides a decorative icon from assistive technology. Separator lines are CSS decoration and do not replace the label or create a live announcement.",
  props: "Props",
  p0: "Plain label, bordered container or label between decorative lines.",
  p1: "Caller-selected semantics, such as status for polite updates or note for static context.",
  p2: "Optional announcement controls; no automatic role or politeness is added.",
  p3: "Supply visible status text. Decorative MarkerIcon is aria-hidden.",
}
const content: Dict<typeof en> = {
  en,
  ru: {
    title: "Marker",
    description:
      "Ненавязчивые метки, состояния с рамкой и разделители переписки.",
    intro:
      "Marker обозначает границу в переписке: начало нового дня или место, с которого идут непрочитанные ответы. Это информационный разделитель с подписью. Для обычной линии без текста используйте Separator.",
    preview: "Превью",
    installation: "Установка",
    usage: "Использование",
    examples: "Композиция и поведение",
    example:
      "В примере дата относится к обеим репликам, а разделитель непрочитанного показывает, с какого ответа продолжить чтение. Вариант с рамкой также подходит для состояния соединения; role=status включает объявление изменений.",
    parts:
      "MarkerContent содержит подпись. MarkerIcon скрывает декоративную иконку от вспомогательных технологий. Линии разделителя — CSS-декорация: они не заменяют подпись и не создают объявление.",
    props: "Пропсы",
    p0: "Обычная метка, контейнер с рамкой или подпись между декоративными линиями.",
    p1: "Семантика приложения: например, status для спокойных обновлений или note для статичного контекста.",
    p2: "Необязательные настройки объявлений; роль и приоритет автоматически не добавляются.",
    p3: "Добавьте видимый текст состояния. Декоративный MarkerIcon имеет aria-hidden.",
  },
}

export async function generateMetadata({ params }: Props) {
  const { locale } = await params
  const t = content[locale as Locale]
  return pageMetadata({
    locale,
    path: "/docs/components/marker",
    title: t.title,
    description: t.description,
  })
}
export default async function Page({ params }: Props) {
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
  const heading =
    "scroll-m-20 border-b pb-2 text-2xl font-semibold tracking-tight"
  return (
    <DocsPage toc={toc}>
      <div className="space-y-8">
        <DocsPageNav title={t.title} />
        <p className="text-muted-foreground">{t.intro}</p>
        <section className="space-y-4">
          <h2 id="preview" className={heading}>
            {t.preview}
          </h2>
          <div className="flex justify-center rounded-lg bg-muted/30 p-6">
            <MarkerDemo locale={locale} />
          </div>
        </section>
        <section className="space-y-4">
          <h2 id="installation" className={heading}>
            {t.installation}
          </h2>
          <CodeInstall slug="marker" />
        </section>
        <section className="space-y-4">
          <h2 id="usage" className={heading}>
            {t.usage}
          </h2>
          <UsageCode
            slug="marker"
            react={
              'import { Marker, MarkerContent } from "@/components/ui/marker"\n\nexport function Example() {\n  return (\n    <>\n      <Marker variant="separator"><MarkerContent>Unread messages</MarkerContent></Marker>\n      <Marker variant="border" role="status" aria-atomic="true">\n        <MarkerContent>Connection restored</MarkerContent>\n      </Marker>\n    </>\n  )\n}'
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
              name: "variant",
              type: '"default" | "border" | "separator"',
              default: '"default"',
              description: t.p0,
            },
            {
              name: "role",
              type: "React.AriaRole",
              default: "none",
              description: t.p1,
            },
            {
              name: "aria-live / aria-atomic",
              type: "native ARIA props",
              default: "\u2014",
              description: t.p2,
            },
            {
              name: "children",
              type: "ReactNode",
              default: "\u2014",
              description: t.p3,
            },
          ]}
        />
      </div>
    </DocsPage>
  )
}
