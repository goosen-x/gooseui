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
import { Checkbox } from "@/registry/gooseui/ui/checkbox"
import {
  Field,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
  FieldLegend,
  FieldSet,
} from "@/registry/gooseui/ui/field"
import { Input } from "@/registry/gooseui/ui/input"

type Props = { params: Promise<{ locale: string }> }

const h2 = "scroll-m-20 border-b pb-2 text-2xl font-semibold tracking-tight"

const en = {
  title: "Field",
  description: "Label, control, hint and error in one block",
  intro:
    "Wraps a control with a label, a hint and an error. The error is hidden until the browser marks the control :user-invalid (the user touched it and left a bad value), so there is no state and no JavaScript. Parts are linked with ids and aria-describedby. Server component.",
  browserSupport: "Browser Support",
  supportUserInvalid:
    "Shows the error and the red border only after the user touched the field. Without it the error never appears; native validation still blocks the submit",
  supportHas:
    "Lets the group react to its control: the red label and the visible error",
  preview: "Preview",
  installation: "Installation",
  usage: "Usage",
  examples: "Examples",
  emailLabel: "Email",
  emailHint: "We send the receipt here.",
  emailError: "Enter a valid email, for example name@example.com",
  horizontalTitle: "Horizontal",
  horizontalText:
    'orientation="horizontal" puts the control and the label in a row: for checkboxes and switches.',
  termsLabel: "I accept the terms",
  serverTitle: "Error from the server",
  serverText:
    "invalid forces the error. Add aria-invalid on the control and its id to aria-describedby.",
  usernameLabel: "Username",
  usernameError: "This username is taken",
  groupTitle: "Group with a legend",
  groupText:
    "FieldSet and FieldLegend make a <fieldset> for related fields; FieldGroup spaces the fields.",
  legend: "Account",
  nameLabel: "Name",
  nameError: "At least 2 characters",
  props: "Props",
  pOrientation: "Control and label stacked or in a row",
  pInvalid: "Forces the invalid state and shows FieldError",
  pClassName: "Additional CSS classes",
  partsTitle: "Parts",
  partName: "Part",
  partElement: "Element",
  partDescription: "Description",
  pPartField: 'Wrapper, role="group", holds the invalid state',
  pPartLabel:
    "Label from the registry; red when invalid, adds * for required controls",
  pPartDescription: "Hint under the control; reference it in aria-describedby",
  pPartError: 'Error text, role="alert"; visible only when invalid',
  pPartGroup: "Column of fields with a gap",
  pPartSet: "<fieldset> and <legend> for related fields",
}

const content: Dict<typeof en> = {
  en,
  ru: {
    title: "Field",
    description: "Подпись, поле, подсказка и ошибка одним блоком",
    intro:
      "Оборачивает поле подписью, подсказкой и ошибкой. Ошибка скрыта, пока браузер не пометит поле как :user-invalid (пользователь его тронул и оставил плохое значение), поэтому нет состояния и нет JavaScript. Части связаны через id и aria-describedby. Серверный компонент.",
    browserSupport: "Поддержка браузеров",
    supportUserInvalid:
      "Показывает ошибку и красную рамку только после того, как пользователь тронул поле. Без него ошибка не появится; нативная валидация всё равно остановит отправку",
    supportHas:
      "Позволяет группе реагировать на своё поле: красная подпись и видимая ошибка",
    preview: "Превью",
    installation: "Установка",
    usage: "Использование",
    examples: "Примеры",
    emailLabel: "Email",
    emailHint: "Сюда придёт чек.",
    emailError: "Введите корректный email, например name@example.com",
    horizontalTitle: "Горизонтальный",
    horizontalText:
      'orientation="horizontal" ставит поле и подпись в ряд: для чекбоксов и переключателей.',
    termsLabel: "Принимаю условия",
    serverTitle: "Ошибка с сервера",
    serverText:
      "invalid принудительно показывает ошибку. Добавьте aria-invalid полю и его id в aria-describedby.",
    usernameLabel: "Имя пользователя",
    usernameError: "Это имя уже занято",
    groupTitle: "Группа с заголовком",
    groupText:
      "FieldSet и FieldLegend дают <fieldset> для связанных полей; FieldGroup задаёт отступы между полями.",
    legend: "Аккаунт",
    nameLabel: "Имя",
    nameError: "Минимум 2 символа",
    props: "Пропсы",
    pOrientation: "Поле и подпись столбцом или в ряд",
    pInvalid:
      "Принудительно включает невалидное состояние и показывает FieldError",
    pClassName: "Дополнительные CSS-классы",
    partsTitle: "Части",
    partName: "Часть",
    partElement: "Элемент",
    partDescription: "Описание",
    pPartField: 'Обёртка, role="group", хранит невалидное состояние',
    pPartLabel:
      "Подпись из реестра; красная при ошибке, добавляет * для обязательных полей",
    pPartDescription: "Подсказка под полем; укажите её в aria-describedby",
    pPartError: 'Текст ошибки, role="alert"; виден только при ошибке',
    pPartGroup: "Колонка полей с отступом",
    pPartSet: "<fieldset> и <legend> для связанных полей",
  },
}

export async function generateMetadata({ params }: Props) {
  const { locale } = await params
  const t = content[locale as Locale]
  return pageMetadata({
    locale,
    path: "/docs/components/field",
    title: t.title,
    description: t.description,
  })
}

export default async function FieldPage({ params }: Props) {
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
    { id: "parts", title: t.partsTitle, level: 2 },
  ]

  const parts = [
    { name: "Field", element: "div", description: t.pPartField },
    { name: "FieldLabel", element: "label", description: t.pPartLabel },
    {
      name: "FieldDescription",
      element: "p",
      description: t.pPartDescription,
    },
    { name: "FieldError", element: "p", description: t.pPartError },
    { name: "FieldGroup", element: "div", description: t.pPartGroup },
    {
      name: "FieldSet / FieldLegend",
      element: "fieldset / legend",
      description: t.pPartSet,
    },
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
            { featureId: "has", description: t.supportHas },
          ]}
        />

        <div className="space-y-4">
          <h2 id="preview" className={h2}>
            {t.preview}
          </h2>
          <div className="flex justify-center rounded-lg bg-muted/30 px-4 py-12">
            <Field className="max-w-sm">
              <FieldLabel htmlFor="field-email">{t.emailLabel}</FieldLabel>
              <Input
                id="field-email"
                type="email"
                required
                placeholder="name@example.com"
                aria-describedby="field-email-hint"
              />
              <FieldDescription id="field-email-hint">
                {t.emailHint}
              </FieldDescription>
              <FieldError>{t.emailError}</FieldError>
            </Field>
          </div>
        </div>

        <div className="space-y-4">
          <h2 id="installation" className={h2}>
            {t.installation}
          </h2>
          <CodeInstall slug="field" />
        </div>

        <div className="space-y-4">
          <h2 id="usage" className={h2}>
            {t.usage}
          </h2>
          <UsageCode
            slug="field"
            react={`import { Field, FieldDescription, FieldError, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"

export default function Example() {
  return (
    <Field>
      <FieldLabel htmlFor="email">Email</FieldLabel>
      <Input id="email" type="email" required aria-describedby="email-hint" />
      <FieldDescription id="email-hint">We send the receipt here.</FieldDescription>
      <FieldError>Enter a valid email</FieldError>
    </Field>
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
              <h3 className="mb-3 text-lg font-medium">{t.horizontalTitle}</h3>
              <p className="mb-4 text-sm text-muted-foreground">
                {t.horizontalText}
              </p>
              <div className="flex justify-center rounded-lg bg-muted/30 px-4 py-8">
                <Field orientation="horizontal" className="max-w-sm">
                  <Checkbox id="field-terms" required />
                  <FieldLabel htmlFor="field-terms">{t.termsLabel}</FieldLabel>
                </Field>
              </div>
              <CodeBlock className="mt-4">{`<Field orientation="horizontal">
  <Checkbox id="terms" required />
  <FieldLabel htmlFor="terms">I accept the terms</FieldLabel>
</Field>`}</CodeBlock>
            </div>

            <div>
              <h3 className="mb-3 text-lg font-medium">{t.serverTitle}</h3>
              <p className="mb-4 text-sm text-muted-foreground">
                {t.serverText}
              </p>
              <div className="flex justify-center rounded-lg bg-muted/30 px-4 py-8">
                <Field invalid className="max-w-sm">
                  <FieldLabel htmlFor="field-username">
                    {t.usernameLabel}
                  </FieldLabel>
                  <Input
                    id="field-username"
                    defaultValue="goose"
                    aria-invalid="true"
                    aria-describedby="field-username-error"
                  />
                  <FieldError id="field-username-error">
                    {t.usernameError}
                  </FieldError>
                </Field>
              </div>
              <CodeBlock className="mt-4">{`<Field invalid>
  <FieldLabel htmlFor="username">Username</FieldLabel>
  <Input id="username" aria-invalid="true" aria-describedby="username-error" />
  <FieldError id="username-error">This username is taken</FieldError>
</Field>`}</CodeBlock>
            </div>

            <div>
              <h3 className="mb-3 text-lg font-medium">{t.groupTitle}</h3>
              <p className="mb-4 text-sm text-muted-foreground">
                {t.groupText}
              </p>
              <div className="flex justify-center rounded-lg bg-muted/30 px-4 py-8">
                <FieldSet className="w-full max-w-sm">
                  <FieldLegend>{t.legend}</FieldLegend>
                  <FieldGroup>
                    <Field>
                      <FieldLabel htmlFor="field-name">
                        {t.nameLabel}
                      </FieldLabel>
                      <Input id="field-name" required minLength={2} />
                      <FieldError>{t.nameError}</FieldError>
                    </Field>
                  </FieldGroup>
                </FieldSet>
              </div>
              <CodeBlock className="mt-4">{`<FieldSet>
  <FieldLegend>Account</FieldLegend>
  <FieldGroup>
    <Field>…</Field>
    <Field>…</Field>
  </FieldGroup>
</FieldSet>`}</CodeBlock>
            </div>
          </div>
        </div>

        <DocsPropsTable
          props={[
            {
              name: "orientation",
              type: '"vertical" | "horizontal"',
              default: '"vertical"',
              description: t.pOrientation,
            },
            {
              name: "invalid",
              type: "boolean",
              default: "false",
              description: t.pInvalid,
            },
            { name: "className", type: "string", description: t.pClassName },
          ]}
        />

        <div className="space-y-4">
          <h2 id="parts" className={h2}>
            {t.partsTitle}
          </h2>
          <div className="overflow-x-auto rounded-lg border">
            <table className="w-full text-sm">
              <thead className="bg-muted">
                <tr>
                  <th className="p-3 text-left font-medium">{t.partName}</th>
                  <th className="p-3 text-left font-medium">{t.partElement}</th>
                  <th className="p-3 text-left font-medium">
                    {t.partDescription}
                  </th>
                </tr>
              </thead>
              <tbody>
                {parts.map((part) => (
                  <tr key={part.name} className="border-t">
                    <td className="p-3 font-mono text-xs">{part.name}</td>
                    <td className="p-3 font-mono text-xs">{part.element}</td>
                    <td className="p-3 text-muted-foreground">
                      {part.description}
                    </td>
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
