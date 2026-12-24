import { setRequestLocale } from "next-intl/server"
import { CodeBlock } from "@/components/docs/code-block"
import { DocsPage } from "@/components/docs/docs-page"
import { DocsPageNav } from "@/components/docs/docs-page-nav"
import { DocsPropsTable } from "@/components/docs/docs-props-table"
import { CodeInstall, UsageCode } from "@/components/docs/usage-code"
import type { Dict } from "@/i18n/dict"
import type { Locale } from "@/i18n/routing"
import { pageMetadata } from "@/lib/seo/page-metadata"
import { Button } from "@/registry/gooseui/ui/button"
import { Spinner } from "@/registry/gooseui/ui/spinner"

type Props = { params: Promise<{ locale: string }> }

const h2 = "scroll-m-20 border-b pb-2 text-2xl font-semibold tracking-tight"

const en = {
  title: "Spinner",
  description: "Small loading indicator with text for screen readers",
  intro:
    'A spinning icon that shows something is loading. It has role="status" and visually hidden text, so screen readers hear "Loading" while the icon itself stays hidden from them. Size and color come from className. Server component, no JavaScript.',
  preview: "Preview",
  installation: "Installation",
  usage: "Usage",
  examples: "Examples",
  sizesTitle: "Size and color",
  sizesText:
    "size-* sets the size, text-* the color: the icon is drawn with currentColor.",
  buttonTitle: "Inside a button",
  buttonText:
    "Put the spinner before the label and disable the button while the request runs.",
  saving: "Saving…",
  labelTitle: "Custom text",
  labelText:
    "label replaces the hidden text. Describe what is loading when there are several spinners on the page.",
  loadingComments: "Loading comments",
  props: "Props",
  pLabel: "Hidden text for screen readers",
  pClassName: "size-* for the size, text-* for the color",
  features: "Features",
  featureList: [
    'role="status": screen readers announce the hidden text.',
    "With reduced motion the icon spins much slower instead of stopping, so it still shows that work is going on.",
  ],
}

const content: Dict<typeof en> = {
  en,
  ru: {
    title: "Spinner",
    description: "Небольшой индикатор загрузки с текстом для скринридеров",
    intro:
      'Вращающаяся иконка, которая показывает, что что-то загружается. У неё role="status" и визуально скрытый текст, поэтому скринридер слышит «Loading», а сама иконка от него скрыта. Размер и цвет задаются через className. Серверный компонент, без JavaScript.',
    preview: "Превью",
    installation: "Установка",
    usage: "Использование",
    examples: "Примеры",
    sizesTitle: "Размер и цвет",
    sizesText:
      "size-* задаёт размер, text-* — цвет: иконка рисуется через currentColor.",
    buttonTitle: "Внутри кнопки",
    buttonText:
      "Поставьте спиннер перед подписью и отключите кнопку, пока идёт запрос.",
    saving: "Сохраняем…",
    labelTitle: "Свой текст",
    labelText:
      "label заменяет скрытый текст. Если спиннеров на странице несколько, напишите, что именно загружается. Для русскоязычного интерфейса передайте перевод.",
    loadingComments: "Загружаем комментарии",
    props: "Пропсы",
    pLabel: "Скрытый текст для скринридеров",
    pClassName: "size-* для размера, text-* для цвета",
    features: "Возможности",
    featureList: [
      'role="status": скринридеры зачитывают скрытый текст.',
      "При reduced motion иконка не останавливается, а крутится намного медленнее, чтобы было видно, что работа идёт.",
    ],
  },
}

export async function generateMetadata({ params }: Props) {
  const { locale } = await params
  const t = content[locale as Locale]
  return pageMetadata({
    locale,
    path: "/docs/components/spinner",
    title: t.title,
    description: t.description,
  })
}

export default async function SpinnerPage({ params }: Props) {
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
          <div className="flex justify-center rounded-lg bg-muted/30 py-12">
            <Spinner className="size-6" />
          </div>
        </div>

        <div className="space-y-4">
          <h2 id="installation" className={h2}>
            {t.installation}
          </h2>
          <CodeInstall slug="spinner" />
        </div>

        <div className="space-y-4">
          <h2 id="usage" className={h2}>
            {t.usage}
          </h2>
          <UsageCode
            slug="spinner"
            react={`import { Spinner } from "@/components/ui/spinner"

export default function Example() {
  return <Spinner />
}`}
          />
        </div>

        <div className="space-y-4">
          <h2 id="examples" className={h2}>
            {t.examples}
          </h2>

          <div className="space-y-8">
            <div>
              <h3 className="mb-3 text-lg font-medium">{t.sizesTitle}</h3>
              <p className="mb-4 text-sm text-muted-foreground">
                {t.sizesText}
              </p>
              <div className="flex items-center justify-center gap-6 rounded-lg bg-muted/30 py-8">
                <Spinner className="size-3" />
                <Spinner className="size-4 text-muted-foreground" />
                <Spinner className="size-6 text-primary" />
                <Spinner className="size-8 text-destructive" />
              </div>
              <CodeBlock className="mt-4">{`<Spinner className="size-3" />
<Spinner className="size-4 text-muted-foreground" />
<Spinner className="size-6 text-primary" />
<Spinner className="size-8 text-destructive" />`}</CodeBlock>
            </div>

            <div>
              <h3 className="mb-3 text-lg font-medium">{t.buttonTitle}</h3>
              <p className="mb-4 text-sm text-muted-foreground">
                {t.buttonText}
              </p>
              <div className="flex flex-wrap items-center justify-center gap-3 rounded-lg bg-muted/30 py-8">
                <Button disabled>
                  <Spinner label={t.saving} />
                  {t.saving}
                </Button>
                <Button variant="outline" disabled>
                  <Spinner label={t.saving} />
                  {t.saving}
                </Button>
              </div>
              <CodeBlock className="mt-4">{`<Button disabled>
  <Spinner label="Saving" />
  Saving…
</Button>`}</CodeBlock>
            </div>

            <div>
              <h3 className="mb-3 text-lg font-medium">{t.labelTitle}</h3>
              <p className="mb-4 text-sm text-muted-foreground">
                {t.labelText}
              </p>
              <div className="flex items-center justify-center gap-2 rounded-lg bg-muted/30 py-8 text-sm text-muted-foreground">
                <Spinner label={t.loadingComments} />
                <span aria-hidden="true">{t.loadingComments}</span>
              </div>
              <CodeBlock className="mt-4">{`<Spinner label="Loading comments" />`}</CodeBlock>
            </div>
          </div>
        </div>

        <DocsPropsTable
          props={[
            {
              name: "label",
              type: "string",
              default: '"Loading"',
              description: t.pLabel,
            },
            {
              name: "className",
              type: "string",
              default: '"size-4"',
              description: t.pClassName,
            },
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
