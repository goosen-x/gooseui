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
import { FormDemo } from "./form-demo"

type Props = { params: Promise<{ locale: string }> }

const h2 = "scroll-m-20 border-b pb-2 text-2xl font-semibold tracking-tight"

const en = {
  title: "Form",
  description:
    "Form with inline field errors and focus on the first invalid control",
  intro:
    "Form checks the fields before calling onSubmit or action. Put a FieldError inside each Field to show your own message. The first invalid control receives focus. Browser popups are disabled.",
  browserSupport: "Browser Support",
  supportUserInvalid:
    "Browsers with :user-invalid can also highlight fields on blur. Form shows errors on submit even without this selector.",
  preview: "Preview",
  installation: "Installation",
  usage: "Usage",
  examples: "Examples",
  name: "Name",
  nameError: "At least 2 characters",
  email: "Email",
  emailError: "Enter a valid email, for example name@example.com",
  handle: "Handle (optional)",
  handleHint: "3 to 16 characters: a-z, 0-9, underscore.",
  handleError: "Use 3 to 16 characters: a-z, 0-9, underscore",
  terms: "I accept the terms",
  termsError: "Accept the terms to continue",
  submit: "Send",
  reset: "Reset",
  sent: "Form sent",
  actionTitle: "Server action",
  actionText:
    "Pass a server action and validate the submitted values on the server as well.",
  rulesTitle: "Constraint attributes",
  rulesText:
    "Use HTML constraints or supply validate to check individual controls. Return true for a valid value, false for an error or undefined to use the HTML constraints.",
  props: "Props",
  pOnSubmit:
    "Runs after the fields pass validation. Call preventDefault to handle submission locally.",
  pAction: "Server action or URL the form is sent to",
  pNoValidate:
    "Skip Form checks and handle validation in onSubmit. Browser popups stay disabled.",
  pClassName: "Additional CSS classes",
}

const content: Dict<typeof en> = {
  en,
  ru: {
    title: "Form",
    description:
      "Форма с ошибками под полями и фокусом на первом неверно заполненном поле",
    intro:
      "Form проверяет поля перед вызовом onSubmit или action. Внутри каждого Field укажите сообщение в FieldError. Фокус перейдёт к первому полю с ошибкой. Всплывающие подсказки браузера отключены.",
    browserSupport: "Поддержка браузеров",
    supportUserInvalid:
      "Браузеры с поддержкой :user-invalid могут подсветить ошибку при потере фокуса. При отправке Form показывает ошибки и без этого селектора.",
    preview: "Превью",
    installation: "Установка",
    usage: "Использование",
    examples: "Примеры",
    name: "Имя",
    nameError: "Минимум 2 символа",
    email: "Email",
    emailError: "Введите корректный email, например name@example.com",
    handle: "Ник (необязательно)",
    handleHint: "От 3 до 16 символов: a-z, 0-9, нижнее подчёркивание.",
    handleError: "Нужно от 3 до 16 символов: a-z, 0-9, нижнее подчёркивание",
    terms: "Принимаю условия",
    termsError: "Примите условия, чтобы продолжить",
    submit: "Отправить",
    reset: "Сбросить",
    sent: "Форма отправлена",
    actionTitle: "Серверный action",
    actionText:
      "Передайте серверный обработчик action. На сервере также проверьте полученные данные.",
    rulesTitle: "Атрибуты ограничений",
    rulesText:
      "Задайте ограничения в HTML или передайте функцию validate. Верните true для верного значения, false для ошибки или undefined для проверки по HTML-атрибутам.",
    props: "Пропсы",
    pOnSubmit:
      "Выполняется после успешной проверки. Для обработки на клиенте вызовите preventDefault.",
    pAction: "Серверный action или URL, куда уходит форма",
    pNoValidate:
      "Передаёт проверку полей в onSubmit. Всплывающие подсказки браузера остаются отключёнными.",
    pClassName: "Дополнительные CSS-классы",
  },
}

export async function generateMetadata({ params }: Props) {
  const { locale } = await params
  const t = content[locale as Locale]
  return pageMetadata({
    locale,
    path: "/docs/components/form",
    title: t.title,
    description: t.description,
  })
}

export default async function FormPage({ params }: Props) {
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

  return (
    <DocsPage toc={toc}>
      <div className="space-y-8">
        <DocsPageNav title={t.title} />

        <p className="text-muted-foreground">{t.intro}</p>

        <BrowserSupport
          title={t.browserSupport}
          features={[
            { featureId: "user-pseudos", description: t.supportUserInvalid },
          ]}
        />

        <div className="space-y-4">
          <h2 id="preview" className={h2}>
            {t.preview}
          </h2>
          <div className="flex justify-center rounded-lg bg-muted/30 px-4 py-12">
            <FormDemo
              t={{
                name: t.name,
                nameError: t.nameError,
                email: t.email,
                emailError: t.emailError,
                handle: t.handle,
                handleHint: t.handleHint,
                handleError: t.handleError,
                terms: t.terms,
                termsError: t.termsError,
                submit: t.submit,
                reset: t.reset,
                sent: t.sent,
              }}
            />
          </div>
        </div>

        <div className="space-y-4">
          <h2 id="installation" className={h2}>
            {t.installation}
          </h2>
          <CodeInstall slug="form" />
        </div>

        <div className="space-y-4">
          <h2 id="usage" className={h2}>
            {t.usage}
          </h2>
          <UsageCode
            slug="form"
            react={`"use client"

import { Button } from "@/components/ui/button"
import { Field, FieldError, FieldLabel } from "@/components/ui/field"
import { Form, FormActions } from "@/components/ui/form"
import { Input } from "@/components/ui/input"

export default function Example() {
  return (
    <Form
      onSubmit={(event) => {
        event.preventDefault()
        const data = new FormData(event.currentTarget)
        console.log(Object.fromEntries(data))
      }}
    >
      <Field>
        <FieldLabel htmlFor="email">Email</FieldLabel>
        <Input id="email" name="email" type="email" required />
        <FieldError>Enter a valid email</FieldError>
      </Field>
      <FormActions>
        <Button type="submit">Send</Button>
      </FormActions>
    </Form>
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
              <h3 className="mb-3 text-lg font-medium">{t.actionTitle}</h3>
              <p className="mb-4 text-sm text-muted-foreground">
                {t.actionText}
              </p>
              <CodeBlock>{`async function subscribe(formData: FormData) {
  "use server"
  await save(String(formData.get("email")))
}

<Form action={subscribe}>
  <Field>
    <FieldLabel htmlFor="email">Email</FieldLabel>
    <Input id="email" name="email" type="email" required />
    <FieldError>Enter a valid email</FieldError>
  </Field>
  <Button type="submit">Subscribe</Button>
</Form>`}</CodeBlock>
            </div>

            <div>
              <h3 className="mb-3 text-lg font-medium">{t.rulesTitle}</h3>
              <p className="mb-4 text-sm text-muted-foreground">
                {t.rulesText}
              </p>
              <CodeBlock>{`<Input required />                         // must not be empty
<Input type="email" />                     // email format
<Input type="url" />                       // URL format
<Input minLength={2} maxLength={40} />     // text length
<Input type="number" min={1} max={10} />   // number range
<Input pattern="[a-z0-9_]{3,16}" />        // regular expression`}</CodeBlock>
            </div>
          </div>
        </div>

        <DocsPropsTable
          props={[
            {
              name: "onSubmit",
              type: "(event: FormEvent) => void",
              description: t.pOnSubmit,
            },
            {
              name: "action",
              type: "string | ((formData: FormData) => void)",
              description: t.pAction,
            },
            {
              name: "validate",
              type: "(control: HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement) => boolean | undefined",
              description: t.rulesText,
            },
            {
              name: "noValidate",
              type: "boolean",
              default: "false",
              description: t.pNoValidate,
            },
            { name: "className", type: "string", description: t.pClassName },
          ]}
        />
      </div>
    </DocsPage>
  )
}
