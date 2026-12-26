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
import {
  ContactPopoverDemo,
  ContactPopoverErrorDemo,
  ContactPopoverHeaderDemo,
  ContactPopoverMessageDemo,
} from "./contact-popover-demo"

type Props = { params: Promise<{ locale: string }> }

const h2 = "scroll-m-20 border-b pb-2 text-2xl font-semibold tracking-tight"

const en = {
  title: "Contact Popover",
  description:
    "A button that opens a short contact form in a popover, to collect leads",
  intro:
    "A call to action for a site header or any other place: press the button and a short form opens right next to it. The popover is native, so Escape, a click outside and the top layer come from the browser. On phones it becomes a sheet at the bottom of the screen that stays above the keyboard. What a visitor typed survives an accidental close, and the thank-you message appears in the same place without changing the size of the panel.",
  browserSupport: "Browser Support",
  supportPopover: "Opens the form in the top layer and closes it.",
  supportAnchor:
    "Places the form next to the button. Without it a small script computes the position.",
  supportStarting: "Animates the opening. Without it the form appears at once.",
  supportTransition:
    "Animates the closing. Without it the form disappears at once.",
  supportInert:
    "Keeps the sent form and the field for bots away from the keyboard and screen readers.",
  supportUser:
    "Marks a field in red after the visitor has left it with a mistake.",
  preview: "Preview",
  previewHint:
    "The forms on this page send nothing. Try an empty form, a wrong phone number, and close the form halfway: the text stays.",
  installation: "Installation",
  usage: "Usage",
  usageText:
    "Pass endpoint, and the fields go there by POST as FormData. Any answer with a 2xx status shows the thank-you message, anything else shows the error. Without JavaScript the browser posts the form to the same address.",
  examples: "Examples",
  messageTitle: "Email and message",
  messageText:
    "fields is a list of what to ask for. Email and phone are checked by the browser, the messages next to the fields come from labels. Checkboxes in consents are never checked in advance.",
  headerTitle: "In a header",
  headerText:
    "The button is an ordinary Button with variant and size. By default the panel is aligned with its right edge, so it fits the right side of a header.",
  errorTitle: "Error and retry",
  errorText:
    "If the request fails, the fields stay filled in and the button offers another try.",
  submitTitle: "Your own sending",
  submitText:
    "onSubmit receives FormData and replaces endpoint. A rejected promise shows the error. A Server Action works here too, then the component can stay in a server component.",
  serverTitle: "On the server",
  serverText:
    "The form has a hidden field _gotcha for bots. People never see it, so if it comes filled in, the request is spam. Check the fields and the consent on the server as well.",
  props: "Props",
  rows: {
    children: "Text of the button",
    variant: "Look of the button, as in Button",
    size: "Size of the button, as in Button",
    align: "Edge of the button the panel is aligned with",
    sideOffset: "Gap between the button and the panel, px",
    title: "Title of the form",
    description: "One line under the title",
    fields:
      "Fields: name, label, type, required, autoComplete, placeholder. By default a name and a required phone",
    consents:
      "Checkboxes under the fields: name, label, required. The label may contain a link",
    endpoint: "Address that receives the form by POST",
    onSubmit:
      "Sends the form instead of endpoint. Without both the form only checks the fields",
    labels: "Texts of the buttons, states and mistakes, the defaults are below",
    className: "Additional CSS classes of the wrapper",
  },
  features: "Features",
  featureList: [
    [
      "Personal data",
      "values stay in the fields: they never get into attributes, hidden fields, the URL or browser storage, and the form is cleared after sending",
    ],
    [
      "Focus",
      "moves to the first field on open, to the first mistake on a wrong submit and back to the button on close",
    ],
    [
      "No jumps",
      "messages unfold smoothly, and the thank-you message takes exactly the place of the form",
    ],
    [
      "Phones",
      "a full-width sheet with its own scroll, large fields and 16px text, so iOS does not zoom in",
    ],
    ["Reduced motion", "the panel and the messages appear at once"],
  ],
}

const content: Dict<typeof en> = {
  en,
  ru: {
    title: "Contact Popover",
    description:
      "Кнопка, которая открывает короткую форму заявки во всплывающем окне",
    intro:
      "Кнопка с призывом для шапки сайта или любого другого места: нажмите, и рядом откроется короткая форма. Всплывающее окно нативное, поэтому Escape, клик снаружи и показ поверх страницы работают средствами браузера. На телефоне оно становится панелью у нижнего края экрана и держится над клавиатурой. Если случайно закрыть форму, введённое не пропадёт. Благодарность появляется на том же месте, и размер окна не меняется.",
    browserSupport: "Поддержка браузеров",
    supportPopover: "Открывает форму поверх страницы и закрывает её.",
    supportAnchor:
      "Ставит форму рядом с кнопкой. Без него место считает небольшой скрипт.",
    supportStarting: "Анимирует появление. Без него форма показывается сразу.",
    supportTransition: "Анимирует закрытие. Без него форма исчезает сразу.",
    supportInert:
      "Убирает отправленную форму и поле для ботов от клавиатуры и скринридеров.",
    supportUser:
      "Подсвечивает поле красным, когда посетитель ушёл из него с ошибкой.",
    preview: "Превью",
    previewHint:
      "Формы на этой странице ничего не отправляют. Попробуйте отправить пустую, ошибиться в телефоне и закрыть форму на полпути: текст останется.",
    installation: "Установка",
    usage: "Использование",
    usageText:
      "Передайте endpoint, и поля уйдут туда методом POST в виде FormData. Любой ответ со статусом 2xx показывает благодарность, всё остальное показывает ошибку. Без JavaScript браузер сам отправит форму по тому же адресу.",
    examples: "Примеры",
    messageTitle: "Почта и сообщение",
    messageText:
      "Что спросить, перечислите в fields. Почту и телефон проверяет браузер, тексты ошибок рядом с полями берутся из labels. Галочки в consents никогда не стоят заранее.",
    headerTitle: "В шапке сайта",
    headerText:
      "Кнопка обычная, с variant и size как у Button. По умолчанию окно выровнено по её правому краю и подходит для правой части шапки.",
    errorTitle: "Ошибка и повтор",
    errorText:
      "Если отправить не удалось, поля остаются заполненными, а кнопка предлагает попробовать ещё раз.",
    submitTitle: "Своя отправка",
    submitText:
      "onSubmit получает FormData и заменяет endpoint. Если промис завершился ошибкой, форма её покажет. Подходит и Server Action, тогда компонент можно оставить в серверном компоненте.",
    serverTitle: "На сервере",
    serverText:
      "В форме есть скрытое поле _gotcha для ботов. Люди его не видят, поэтому заполненное поле означает спам. Поля и согласие проверяйте и на сервере тоже.",
    props: "Пропсы",
    rows: {
      children: "Текст кнопки",
      variant: "Вид кнопки, как у Button",
      size: "Размер кнопки, как у Button",
      align: "Край кнопки, по которому выровнено окно",
      sideOffset: "Расстояние от кнопки до окна, px",
      title: "Заголовок формы",
      description: "Одна строка под заголовком",
      fields:
        "Поля: name, label, type, required, autoComplete, placeholder. По умолчанию имя и обязательный телефон",
      consents:
        "Галочки под полями: name, label, required. В label можно поставить ссылку",
      endpoint: "Адрес, на который форма уходит методом POST",
      onSubmit:
        "Отправляет форму вместо endpoint. Без обоих форма только проверяет поля",
      labels: "Тексты кнопок, состояний и ошибок, стандартные приведены ниже",
      className: "Дополнительные CSS-классы обёртки",
    },
    features: "Возможности",
    featureList: [
      [
        "Личные данные",
        "значения остаются в полях: они не попадают в атрибуты, скрытые поля, адрес страницы и хранилище браузера, а после отправки форма очищается",
      ],
      [
        "Фокус",
        "при открытии переходит в первое поле, при ошибке в первое неверное, при закрытии возвращается на кнопку",
      ],
      [
        "Без скачков",
        "сообщения раскрываются плавно, а благодарность занимает ровно место формы",
      ],
      [
        "Телефоны",
        "панель во всю ширину со своей прокруткой, крупные поля и текст 16px, чтобы iOS не увеличивал страницу",
      ],
      [
        "Меньше движения",
        "с prefers-reduced-motion окно и сообщения появляются сразу",
      ],
    ],
  },
}

export async function generateMetadata({ params }: Props) {
  const { locale } = await params
  const t = content[locale as Locale]
  return pageMetadata({
    locale,
    path: "/docs/components/contact-popover",
    title: t.title,
    description: t.description,
  })
}

export default async function ContactPopoverPage({ params }: Props) {
  const { locale } = await params
  setRequestLocale(locale)
  const loc = locale as Locale
  const t = content[loc]

  const toc = [
    { id: "browser-support", title: t.browserSupport, level: 2 },
    { id: "preview", title: t.preview, level: 2 },
    { id: "installation", title: t.installation, level: 2 },
    { id: "usage", title: t.usage, level: 2 },
    { id: "examples", title: t.examples, level: 2 },
    { id: "props", title: t.props, level: 2 },
    { id: "features", title: t.features, level: 2 },
  ]

  const examples = [
    {
      title: t.messageTitle,
      text: t.messageText,
      demo: <ContactPopoverMessageDemo locale={loc} />,
      code: `<ContactPopover
  variant="outline"
  title="Ask a question"
  description="We answer by email within one working day."
  fields={[
    { name: "email", label: "Email", type: "email", required: true },
    { name: "message", label: "Your question", type: "textarea", required: true },
  ]}
  consents={[
    {
      name: "consent",
      required: true,
      label: <>I agree to the <a href="/privacy">privacy policy</a></>,
    },
    { name: "news", label: "Send me the schedule once a month" },
  ]}
  endpoint="/api/request"
>
  Ask a question
</ContactPopover>`,
    },
    {
      title: t.headerTitle,
      text: t.headerText,
      demo: <ContactPopoverHeaderDemo locale={loc} />,
      code: `<header className="flex h-16 items-center gap-6 border-b px-6">
  <Logo />
  <nav>…</nav>
  <ContactPopover className="ms-auto" endpoint="/api/request">
    Book a workshop
  </ContactPopover>
</header>`,
    },
    {
      title: t.errorTitle,
      text: t.errorText,
      demo: <ContactPopoverErrorDemo locale={loc} />,
      code: `<ContactPopover
  endpoint="/api/request"
  labels={{
    failed: "The request was not sent. Try again or call +1 555 0100.",
    retry: "Try again",
  }}
/>`,
    },
    {
      title: t.submitTitle,
      text: t.submitText,
      code: `async function sendRequest(data: FormData) {
  "use server"
  const name = data.get("name")
  const phone = data.get("phone")
  // Save the request. Throw an error if it did not work.
}

<ContactPopover onSubmit={sendRequest} />`,
    },
    {
      title: t.serverTitle,
      text: t.serverText,
      code: `// app/api/request/route.ts
export async function POST(request: Request) {
  const data = await request.formData()
  // Spam: answer as usual and save nothing.
  if (data.get("_gotcha")) return Response.json({ ok: true })
  if (!data.get("phone") || !data.get("consent"))
    return Response.json({ ok: false }, { status: 422 })
  // Save the request here.
  return Response.json({ ok: true })
}`,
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
            { featureId: "popover", description: t.supportPopover },
            { featureId: "anchor-positioning", description: t.supportAnchor },
            { featureId: "starting-style", description: t.supportStarting },
            {
              featureId: "transition-behavior",
              description: t.supportTransition,
            },
            { featureId: "inert", description: t.supportInert },
            { featureId: "user-pseudos", description: t.supportUser },
          ]}
        />

        <div className="space-y-4">
          <h2 id="preview" className={h2}>
            {t.preview}
          </h2>
          <p className="text-sm text-muted-foreground">{t.previewHint}</p>
          <div className="flex justify-center rounded-lg bg-muted/30 px-4 py-12">
            <ContactPopoverDemo locale={loc} />
          </div>
        </div>

        <div className="space-y-4">
          <h2 id="installation" className={h2}>
            {t.installation}
          </h2>
          <CodeInstall slug="contact-popover" />
        </div>

        <div className="space-y-4">
          <h2 id="usage" className={h2}>
            {t.usage}
          </h2>
          <p className="text-sm text-muted-foreground">{t.usageText}</p>
          <UsageCode
            slug="contact-popover"
            react={`import { ContactPopover } from "@/components/ui/contact-popover"

export default function Example() {
  return (
    <ContactPopover
      endpoint="/api/request"
      title="Leave a request"
      description="We will call you back and help you choose a course."
      consents={[
        {
          name: "consent",
          required: true,
          label: <>I agree to the <a href="/privacy">privacy policy</a></>,
        },
      ]}
    >
      Contact us
    </ContactPopover>
  )
}`}
          />
        </div>

        <div className="space-y-4">
          <h2 id="examples" className={h2}>
            {t.examples}
          </h2>
          <div className="space-y-8">
            {examples.map(({ title, text, demo, code }) => (
              <div key={title}>
                <h3 className="mb-3 text-lg font-medium">{title}</h3>
                <p className="mb-4 text-sm text-muted-foreground">{text}</p>
                {demo && (
                  <div className="mb-4 flex justify-center rounded-lg bg-muted/30 px-4 py-8">
                    {demo}
                  </div>
                )}
                <CodeBlock>{code}</CodeBlock>
              </div>
            ))}
          </div>
        </div>

        <DocsPropsTable
          props={[
            {
              name: "children",
              type: "ReactNode",
              default: '"Contact us"',
              description: t.rows.children,
            },
            {
              name: "variant",
              type: '"default" | "outline" | "secondary" | "ghost" | …',
              default: '"default"',
              description: t.rows.variant,
            },
            {
              name: "size",
              type: '"default" | "sm" | "lg"',
              default: '"default"',
              description: t.rows.size,
            },
            {
              name: "align",
              type: '"start" | "center" | "end"',
              default: '"end"',
              description: t.rows.align,
            },
            {
              name: "sideOffset",
              type: "number",
              default: "8",
              description: t.rows.sideOffset,
            },
            {
              name: "title",
              type: "ReactNode",
              default: '"Leave a request"',
              description: t.rows.title,
            },
            {
              name: "description",
              type: "ReactNode",
              default: '"We will call you back…"',
              description: t.rows.description,
            },
            {
              name: "fields",
              type: "ContactField[]",
              default: "name, phone",
              description: t.rows.fields,
            },
            {
              name: "consents",
              type: "ContactConsent[]",
              default: "[]",
              description: t.rows.consents,
            },
            {
              name: "endpoint",
              type: "string",
              description: t.rows.endpoint,
            },
            {
              name: "onSubmit",
              type: "(data: FormData) => Promise<void> | void",
              description: t.rows.onSubmit,
            },
            {
              name: "labels",
              type: "Partial<ContactPopoverLabels>",
              description: t.rows.labels,
            },
            {
              name: "className",
              type: "string",
              description: t.rows.className,
            },
          ]}
        />
        <CodeBlock>{`type ContactField = {
  name: string
  label: string
  type?: "text" | "email" | "tel" | "textarea"
  required?: boolean
  autoComplete?: string
  placeholder?: string
}

type ContactConsent = {
  name: string
  label: ReactNode
  required?: boolean
}`}</CodeBlock>
        <CodeBlock>{`const labels: ContactPopoverLabels = {
  submit: "Send",
  sending: "Sending",
  retry: "Try again",
  failed: "The request was not sent. Check the connection and try again.",
  sentTitle: "Thank you",
  sent: "We have your request and will get back to you soon.",
  checked: "The fields are valid. Sending is not connected yet.",
  close: "Close",
  required: "Fill in this field",
  email: "Check the email address",
  tel: "Check the phone number",
  consent: "Tick the box to continue",
}`}</CodeBlock>

        <div className="space-y-4">
          <h2 id="features" className={h2}>
            {t.features}
          </h2>
          <ul className="list-inside list-disc space-y-2 text-muted-foreground">
            {t.featureList.map(([title, text]) => (
              <li key={title}>
                <strong className="text-foreground">{title}</strong>: {text}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </DocsPage>
  )
}
