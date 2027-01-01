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
import { AuthPanelDemo } from "./auth-panel-demo"

type Props = { params: Promise<{ locale: string }> }
const en = {
  title: "Auth Panel",
  intro:
    "Use the same panel for sign-in, registration and account recovery. Supply an email form, password fields or a provider button. Your app handles authentication.",
  browser: "Browser Support",
  queries:
    "Wide panels show artwork beside the form. Narrow panels and older browsers show just the form.",
  preview: "Preview",
  installation: "Installation",
  usage: "Usage",
  examples: "Examples",
  props: "Props",
  compact: "Inside a dialog",
  note: "The dialog supplies the border and padding. Keep its accessible title and description in the corresponding slots.",
  labels: [
    "Heading content.",
    "Heading tag. Use div when title already includes a heading.",
    "Instructions for this step.",
    "Decorative artwork shown from 46rem. Keep controls and essential text in the form.",
    "Form, provider action or status.",
    "Optional account links or a short note.",
    "Remove the outer frame, padding and artwork.",
    "Extra classes for the panel.",
  ],
}
const content: Dict<typeof en> = {
  en,
  ru: {
    title: "Auth Panel",
    intro:
      "Один блок для входа, регистрации и восстановления доступа. Внутрь можно поставить форму с кодом из письма, поля для пароля или кнопку входа через другой сервис. Данные проверяет приложение.",
    browser: "Поддержка браузеров",
    queries:
      "В широком блоке рядом с формой появляется иллюстрация. В узком блоке и в старых браузерах видна только форма.",
    preview: "Превью",
    installation: "Установка",
    usage: "Использование",
    examples: "Примеры",
    props: "Пропсы",
    compact: "Внутри диалога",
    note: "Рамку и отступы задаёт диалог. Передайте его заголовок и описание в соответствующие свойства блока, чтобы их прочитали экранные дикторы.",
    labels: [
      "Заголовок.",
      "Тег заголовка. Выберите div, если в title уже есть заголовок.",
      "Подсказка к текущему шагу.",
      "Декор при ширине от 46rem. Оставьте все действия и важный текст в форме.",
      "Форма, кнопка входа или сообщение.",
      "Ссылки или короткое пояснение под формой.",
      "Убирает рамку, отступы и иллюстрацию.",
      "Дополнительные классы блока.",
    ],
  },
}
const usage = `import { AuthPanel } from "@/components/ui/auth-panel"

export function Login({ form }: { form: React.ReactNode }) {
  return (
    <AuthPanel heading="h1" title="Sign in" description="Use your email address.">
      {form}
    </AuthPanel>
  )
}`
const heading =
  "scroll-m-20 border-b pb-2 text-2xl font-semibold tracking-tight"

export async function generateMetadata({ params }: Props) {
  const { locale } = await params
  const t = content[locale as Locale]
  return pageMetadata({
    locale,
    path: "/docs/components/auth-panel",
    title: t.title,
    description: t.intro,
  })
}

export default async function AuthPanelPage({ params }: Props) {
  const { locale } = await params
  setRequestLocale(locale)
  const t = content[locale as Locale]
  const toc = [
    { id: "browser-support", title: t.browser, level: 2 },
    { id: "preview", title: t.preview, level: 2 },
    { id: "installation", title: t.installation, level: 2 },
    { id: "usage", title: t.usage, level: 2 },
    { id: "examples", title: t.examples, level: 2 },
    { id: "props", title: t.props, level: 2 },
  ]
  return (
    <DocsPage toc={toc}>
      <div className="space-y-8">
        <DocsPageNav title={t.title} />
        <p className="text-muted-foreground">{t.intro}</p>
        <BrowserSupport
          title={t.browser}
          features={[
            { featureId: "container-queries", description: t.queries },
          ]}
        />
        <div className="space-y-4">
          <h2 className={heading} id="preview">
            {t.preview}
          </h2>
          <div className="flex justify-center rounded-lg bg-muted/30 px-2 py-12">
            <AuthPanelDemo />
          </div>
        </div>
        <div className="space-y-4">
          <h2 className={heading} id="installation">
            {t.installation}
          </h2>
          <CodeInstall slug="auth-panel" />
        </div>
        <div className="space-y-4">
          <h2 className={heading} id="usage">
            {t.usage}
          </h2>
          <UsageCode slug="auth-panel" react={usage} />
        </div>
        <div className="space-y-4">
          <h2 className={heading} id="examples">
            {t.examples}
          </h2>
          <h3 className="text-lg font-medium">{t.compact}</h3>
          <p className="text-sm text-muted-foreground">{t.note}</p>
          <div className="mx-auto max-w-sm rounded-lg bg-muted/30 p-6">
            <AuthPanelDemo embedded />
          </div>
          <CodeBlock>{`<AuthPanel embedded heading="div" title={<DialogTitle>Sign in</DialogTitle>}>
  {form}
</AuthPanel>`}</CodeBlock>
        </div>
        <DocsPropsTable
          props={[
            ["title", "ReactNode"],
            ["heading", '"h1" | "h2" | "h3" | "div"', '"h2"'],
            ["description", "ReactNode"],
            ["visual", "ReactNode"],
            ["children", "ReactNode"],
            ["footer", "ReactNode"],
            ["embedded", "boolean", "false"],
            ["className", "string"],
          ].map(([name, type, value], i) => ({
            name,
            type,
            default: value,
            description: t.labels[i],
          }))}
        />
      </div>
    </DocsPage>
  )
}
