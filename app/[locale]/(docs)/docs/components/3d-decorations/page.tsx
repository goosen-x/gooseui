import { setRequestLocale } from "next-intl/server"
import { CodeBlock } from "@/components/docs/code-block"
import { DocsPage } from "@/components/docs/docs-page"
import { DocsPageNav } from "@/components/docs/docs-page-nav"
import { DocsPropsTable } from "@/components/docs/docs-props-table"
import { CodeInstall, UsageCode } from "@/components/docs/usage-code"
import type { Dict } from "@/i18n/dict"
import type { Locale } from "@/i18n/routing"
import { pageMetadata } from "@/lib/seo/page-metadata"
import { Decoration3D } from "@/registry/gooseui/ui/3d-decorations"
import { DecorationsDemo } from "./3d-decorations-demo"

type Props = { params: Promise<{ locale: string }> }
const en = {
  title: "3D Decorations",
  description:
    "Ten looping transparent illustrations with ink outlines and a still frame for reduced motion.",
  preview: "Preview",
  installation: "Installation",
  usage: "Usage",
  examples: "Examples",
  props: "Props",
  example: "Still image",
  browser: "Browser support",
  vt: "Text and artwork cross-fade. Without View Transitions the selected category changes immediately.",
  cq: "The layout follows its container width.",
  notes:
    "Images load from SkillQuiz. For self-hosting keep spiral files at the root and other shapes in figures, with -still and -180 variants. The spiral uses -216 and -540.",
  prop0:
    "spiral, trefoil, wave, links, star, knot, infinity, curl, bloom, chain",
  prop1: "Show the first frame only.",
  prop2: "Root directory for the WebP files.",
  prop3: "Use eager above the fold.",
  prop4: "Leave empty for a decorative image.",
  prop5: "Extra classes on the wrapper.",
}
const content: Dict<typeof en> = {
  en,
  ru: {
    title: "3D Decorations",
    description:
      "Десять зацикленных иллюстраций с чёрным контуром на прозрачном фоне. При ограничении движения виден статичный кадр.",
    preview: "Превью",
    installation: "Установка",
    usage: "Использование",
    examples: "Примеры",
    props: "Свойства",
    example: "Статичная фигура",
    browser: "Поддержка браузеров",
    vt: "Текст и иллюстрация плавно сменяют друг друга. Без View Transitions разделы переключаются мгновенно.",
    cq: "Компоновка зависит от ширины контейнера.",
    notes:
      "Файлы загружаются с SkillQuiz. Для своего хостинга положите спираль в корень, а остальные фигуры в папку figures вместе с версиями -still и -180. У спирали размеры -216 и -540.",
    prop0:
      "spiral, trefoil, wave, links, star, knot, infinity, curl, bloom, chain",
    prop1: "Показывать только первый кадр.",
    prop2: "Каталог с WebP-файлами.",
    prop3: "Для первого экрана укажите eager.",
    prop4: "Оставьте пустым для декора.",
    prop5: "Дополнительные классы обёртки.",
  },
}
const heading =
  "scroll-m-20 border-b pb-2 text-2xl font-semibold tracking-tight"
export async function generateMetadata({ params }: Props) {
  const { locale } = await params
  return pageMetadata({
    locale,
    path: "/docs/components/3d-decorations",
    title: "3D Decorations",
    description: content[locale as Locale].description,
  })
}

export default async function Page({ params }: Props) {
  const { locale } = await params
  setRequestLocale(locale)
  const t = content[locale as Locale]
  const ru = locale === "ru"

  const toc = [
    ...(["preview", "installation", "usage", "examples", "props"] as const).map(
      (id) => ({ id, title: t[id], level: 2 }),
    ),
  ]
  return (
    <DocsPage toc={toc}>
      <div className="space-y-8">
        <DocsPageNav title={t.title} />
        <p className="text-muted-foreground">{t.description}</p>

        <div className="space-y-4">
          <h2 id="preview" className={heading}>
            {t.preview}
          </h2>
          <div className="flex justify-center rounded-lg bg-muted/30">
            <DecorationsDemo ru={ru} />
          </div>
        </div>
        <div className="space-y-4">
          <h2 id="installation" className={heading}>
            {t.installation}
          </h2>
          <CodeInstall slug="3d-decorations" />
        </div>
        <div className="space-y-4">
          <h2 id="usage" className={heading}>
            {t.usage}
          </h2>
          <p className="text-sm text-muted-foreground">{t.notes}</p>
          <UsageCode
            slug="3d-decorations"
            react={`import { Decoration3D } from "@/components/ui/3d-decorations"

export function Example() {
  return <Decoration3D shape="trefoil" className="w-48" />
}`}
          />
        </div>
        <div className="space-y-4">
          <h2 id="examples" className={heading}>
            {t.examples}
          </h2>
          <h3 className="text-lg font-medium">{t.example}</h3>
          <div className="flex justify-center rounded-lg bg-muted/30 py-8">
            <div className="w-40">
              <Decoration3D shape="knot" still />
            </div>
          </div>
          <CodeBlock>{`<Decoration3D shape="knot" still />`}</CodeBlock>
        </div>
        <DocsPropsTable
          props={[
            {
              name: "shape",
              type: "DecorationShape",
              default: "spiral",
              description: t.prop0,
            },
            {
              name: "still",
              type: "boolean",
              default: "false",
              description: t.prop1,
            },
            {
              name: "baseUrl",
              type: "string",
              default: "https://skillquiz.ru/images",
              description: t.prop2,
            },
            {
              name: "loading",
              type: "lazy | eager",
              default: "lazy",
              description: t.prop3,
            },
            {
              name: "alt",
              type: "string",
              default: '""',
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
