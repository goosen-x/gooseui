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
import { CategoryHero } from "@/registry/gooseui/ui/category-hero"
import { CategoryHeroDemo } from "./category-hero-demo"

type Props = { params: Promise<{ locale: string }> }
const en = {
  title: "Category Hero",
  description:
    "Choose a category to change the title, description, color and artwork without moving the controls.",
  preview: "Preview",
  installation: "Installation",
  usage: "Usage",
  examples: "Examples",
  props: "Props",
  example: "Two categories without artwork",
  browser: "Browser support",
  vt: "The text cross-fades with scoped View Transitions. Other browsers use a short fade-in.",
  cq: "The layout follows its container width.",
  notes:
    'Pass a custom illustration as art or install 3D Decorations separately. Use align="top" for the spiral. Arrow keys move between categories.',
  prop0:
    "Unique id, label, title and description. Optional count, color, ink, pattern, art and align.",
  prop1: "Initial category.",
  prop2: "Selected id in controlled mode.",
  prop3: "Use the new id to filter a list or update the URL.",
  prop4: "Accessible name of the group.",
  prop5: "Extra classes on the wrapper.",
}
const content: Dict<typeof en> = {
  en,
  ru: {
    title: "Category Hero",
    description:
      "Выберите раздел, чтобы сменить заголовок, описание, цвет и иллюстрацию. Кнопки остаются на месте.",
    preview: "Превью",
    installation: "Установка",
    usage: "Использование",
    examples: "Примеры",
    props: "Свойства",
    example: "Две категории без иллюстраций",
    browser: "Поддержка браузеров",
    vt: "Для смены текста используется View Transition внутри блока. В остальных браузерах текст плавно появляется.",
    cq: "Компоновка зависит от ширины контейнера.",
    notes:
      'Передайте свою иллюстрацию в art или установите 3D Decorations отдельно. Для спирали задайте align="top". Переключать разделы можно стрелками.',
    prop0:
      "Уникальный id, label, title и description. Дополнительно можно указать count, color, ink, pattern, art и align.",
    prop1: "Начальная категория.",
    prop2: "Выбранный id в управляемом режиме.",
    prop3: "Передаёт новый id для фильтрации списка или смены адреса.",
    prop4: "Доступное имя группы.",
    prop5: "Дополнительные классы обёртки.",
  },
}
const heading =
  "scroll-m-20 border-b pb-2 text-2xl font-semibold tracking-tight"
export async function generateMetadata({ params }: Props) {
  const { locale } = await params
  return pageMetadata({
    locale,
    path: "/docs/components/category-hero",
    title: "Category Hero",
    description: content[locale as Locale].description,
  })
}

export default async function Page({ params }: Props) {
  const { locale } = await params
  setRequestLocale(locale)
  const t = content[locale as Locale]
  const ru = locale === "ru"
  const compact = [
    {
      id: "read",
      label: ru ? "Читать" : "Read",
      title: ru ? "Книги" : "Books",
      description: ru ? "Романы и рассказы." : "Novels and short stories.",
    },
    {
      id: "listen",
      label: ru ? "Слушать" : "Listen",
      title: ru ? "Аудиокниги" : "Audiobooks",
      description: ru ? "Записи в исполнении авторов." : "Read by the authors.",
    },
  ]

  const toc = [
    { id: "browser-support", title: t.browser, level: 2 },
    ...(["preview", "installation", "usage", "examples", "props"] as const).map(
      (id) => ({ id, title: t[id], level: 2 }),
    ),
  ]
  return (
    <DocsPage toc={toc}>
      <div className="space-y-8">
        <DocsPageNav title={t.title} />
        <p className="text-muted-foreground">{t.description}</p>
        <BrowserSupport
          title={t.browser}
          features={[
            { featureId: "view-transitions", description: t.vt },
            { featureId: "container-queries", description: t.cq },
          ]}
        />
        <div className="space-y-4">
          <h2 id="preview" className={heading}>
            {t.preview}
          </h2>
          <div className="flex justify-center rounded-lg bg-muted/30">
            <CategoryHeroDemo ru={ru} />
          </div>
        </div>
        <div className="space-y-4">
          <h2 id="installation" className={heading}>
            {t.installation}
          </h2>
          <CodeInstall slug="category-hero" />
        </div>
        <div className="space-y-4">
          <h2 id="usage" className={heading}>
            {t.usage}
          </h2>
          <p className="text-sm text-muted-foreground">{t.notes}</p>
          <UsageCode
            slug="category-hero"
            react={`import { CategoryHero } from "@/components/ui/category-hero"
import { Decoration3D } from "@/components/ui/3d-decorations"

export function Example() {
  return <CategoryHero items={[
    { id: "read", label: "Read", title: "Books", description: "Novels and stories.", count: 18,
      color: "#FFBE00", ink: "#111", align: "top", art: <Decoration3D shape="spiral" /> },
    { id: "listen", label: "Listen", title: "Audio", description: "Read by authors.", count: 6,
      color: "#C9B6FF", ink: "#111", art: <Decoration3D shape="wave" /> },
  ]} />
}`}
          />
        </div>
        <div className="space-y-4">
          <h2 id="examples" className={heading}>
            {t.examples}
          </h2>
          <h3 className="text-lg font-medium">{t.example}</h3>
          <div className="flex justify-center rounded-lg bg-muted/30 py-8">
            <CategoryHero items={compact} />
          </div>
          <CodeBlock>{`<CategoryHero items={items} defaultValue="listen" />`}</CodeBlock>
        </div>
        <DocsPropsTable
          props={[
            {
              name: "items",
              type: "HeroCategory[]",
              default: "—",
              description: t.prop0,
            },
            {
              name: "defaultValue",
              type: "string",
              default: "items[0].id",
              description: t.prop1,
            },
            {
              name: "value",
              type: "string",
              default: "—",
              description: t.prop2,
            },
            {
              name: "onValueChange",
              type: "(id: string) => void",
              default: "—",
              description: t.prop3,
            },
            {
              name: "label",
              type: "string",
              default: "Categories",
              description: t.prop4,
            },
            {
              name: "className",
              type: "string",
              default: "—",
              description: t.prop5,
            },
          ]}
        />
      </div>
    </DocsPage>
  )
}
