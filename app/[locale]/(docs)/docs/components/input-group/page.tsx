import { AtSign, Search } from "lucide-react"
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
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
  InputGroupText,
} from "@/registry/gooseui/ui/input-group"

type Props = { params: Promise<{ locale: string }> }

const h2 = "scroll-m-20 border-b pb-2 text-2xl font-semibold tracking-tight"

const en = {
  title: "Input Group",
  description: "Input with a prefix or suffix: icon, text or button",
  intro:
    "One border and one focus ring around an input and its addons. The group draws the ring through :focus-within and turns red through :has(:user-invalid), the inner input has no border of its own. Order in the DOM is the order on screen. Server component, no JavaScript.",
  browserSupport: "Browser Support",
  supportFocusWithin: "Draws the focus ring around the whole group",
  supportHas:
    "Turns the group border red when the inner input is invalid. Without it the border stays neutral",
  preview: "Preview",
  installation: "Installation",
  usage: "Usage",
  examples: "Examples",
  searchPlaceholder: "Search…",
  textTitle: "Text prefix and suffix",
  textText: "InputGroupText holds a short label before or after the value.",
  buttonTitle: "Button",
  buttonText:
    "InputGroupButton is a small Button for an action next to the input.",
  buttonLabel: "Subscribe",
  invalidTitle: "Validation",
  invalidText:
    "The group reacts to the input: :user-invalid and aria-invalid turn the border red.",
  props: "Props",
  partsTitle: "Parts",
  partName: "Part",
  partElement: "Element",
  partDescription: "Description",
  pPartGroup: 'Border, focus ring and invalid state; role="group"',
  pPartAddon: "Slot before or after the input for an icon, text or button",
  pPartText: "Text inside an addon",
  pPartInput: "Borderless input; takes all the remaining width",
  pPartButton: "Button for an addon; ghost and small by default",
  pClassName: "Additional CSS classes",
  clearTitle: "Clear animation",
  clearText:
    "Type something and press the X, or select the text and press Delete. The X pops in and the placeholder slides back. Pure CSS, no JavaScript.",
}

const content: Dict<typeof en> = {
  en,
  ru: {
    title: "Input Group",
    description: "Поле с префиксом или суффиксом: иконка, текст или кнопка",
    intro:
      "Одна рамка и одно кольцо фокуса вокруг поля и его добавок. Группа рисует кольцо через :focus-within и краснеет через :has(:user-invalid), у самого поля рамки нет. Порядок в DOM совпадает с порядком на экране. Серверный компонент, без JavaScript.",
    browserSupport: "Поддержка браузеров",
    supportFocusWithin: "Рисует кольцо фокуса вокруг всей группы",
    supportHas:
      "Красит рамку группы, когда поле внутри невалидно. Без него рамка остаётся обычной",
    preview: "Превью",
    installation: "Установка",
    usage: "Использование",
    examples: "Примеры",
    searchPlaceholder: "Поиск…",
    textTitle: "Текстовый префикс и суффикс",
    textText: "InputGroupText хранит короткую подпись до или после значения.",
    buttonTitle: "Кнопка",
    buttonText:
      "InputGroupButton — маленькая Button для действия рядом с полем.",
    buttonLabel: "Подписаться",
    invalidTitle: "Валидация",
    invalidText:
      "Группа реагирует на поле: :user-invalid и aria-invalid красят рамку.",
    props: "Пропсы",
    partsTitle: "Части",
    partName: "Часть",
    partElement: "Элемент",
    partDescription: "Описание",
    pPartGroup: 'Рамка, кольцо фокуса и невалидное состояние; role="group"',
    pPartAddon: "Слот до или после поля для иконки, текста или кнопки",
    pPartText: "Текст внутри добавки",
    pPartInput: "Поле без рамки; занимает всю оставшуюся ширину",
    pPartButton: "Кнопка для добавки; по умолчанию ghost и маленькая",
    pClassName: "Дополнительные CSS-классы",
    clearTitle: "Анимация очистки",
    clearText:
      "Введите текст и нажмите крестик или выделите текст и нажмите Delete. Крестик появляется с отскоком, плейсхолдер возвращается плавно. Только CSS, без JavaScript.",
  },
}

export async function generateMetadata({ params }: Props) {
  const { locale } = await params
  const t = content[locale as Locale]
  return pageMetadata({
    locale,
    path: "/docs/components/input-group",
    title: t.title,
    description: t.description,
  })
}

export default async function InputGroupPage({ params }: Props) {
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
    { name: "InputGroup", element: "div", description: t.pPartGroup },
    { name: "InputGroupAddon", element: "div", description: t.pPartAddon },
    { name: "InputGroupText", element: "span", description: t.pPartText },
    { name: "InputGroupInput", element: "input", description: t.pPartInput },
    { name: "InputGroupButton", element: "button", description: t.pPartButton },
  ]

  return (
    <DocsPage toc={toc}>
      <div className="space-y-8">
        <DocsPageNav title={t.title} />

        <p className="text-muted-foreground">{t.intro}</p>

        <BrowserSupport
          title={t.browserSupport}
          features={[
            { featureId: "focus-within", description: t.supportFocusWithin },
            { featureId: "has", description: t.supportHas },
          ]}
        />

        <div className="space-y-4">
          <h2 id="preview" className={h2}>
            {t.preview}
          </h2>
          <div className="flex justify-center rounded-lg bg-muted/30 px-4 py-12">
            <InputGroup className="max-w-sm">
              <InputGroupAddon>
                <Search />
              </InputGroupAddon>
              <InputGroupInput
                type="search"
                aria-label={t.searchPlaceholder}
                placeholder={t.searchPlaceholder}
              />
            </InputGroup>
          </div>
        </div>

        <div className="space-y-4">
          <h2 id="installation" className={h2}>
            {t.installation}
          </h2>
          <CodeInstall slug="input-group" />
        </div>

        <div className="space-y-4">
          <h2 id="usage" className={h2}>
            {t.usage}
          </h2>
          <UsageCode
            slug="input-group"
            react={`import { Search } from "lucide-react"
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@/components/ui/input-group"

export default function Example() {
  return (
    <InputGroup>
      <InputGroupAddon>
        <Search />
      </InputGroupAddon>
      <InputGroupInput type="search" aria-label="Search" placeholder="Search…" />
    </InputGroup>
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
              <h3 className="mb-3 text-lg font-medium">{t.clearTitle}</h3>
              <p className="mb-4 text-sm text-muted-foreground">
                {t.clearText}
              </p>
              <div className="flex justify-center rounded-lg bg-muted/30 px-4 py-8">
                <InputGroup className="max-w-sm">
                  <InputGroupAddon>
                    <Search />
                  </InputGroupAddon>
                  <InputGroupInput
                    type="search"
                    aria-label={t.searchPlaceholder}
                    placeholder={t.searchPlaceholder}
                    defaultValue="GooseUI components"
                  />
                </InputGroup>
              </div>
              <CodeBlock className="mt-4">{`<InputGroup>
  <InputGroupAddon>
    <Search />
  </InputGroupAddon>
  <InputGroupInput
    type="search"
    aria-label="Search"
    placeholder="Search…"
  />
</InputGroup>`}</CodeBlock>
            </div>

            <div>
              <h3 className="mb-3 text-lg font-medium">{t.textTitle}</h3>
              <p className="mb-4 text-sm text-muted-foreground">{t.textText}</p>
              <div className="flex justify-center rounded-lg bg-muted/30 px-4 py-8">
                <InputGroup className="max-w-sm">
                  <InputGroupAddon>
                    <InputGroupText>https://</InputGroupText>
                  </InputGroupAddon>
                  <InputGroupInput aria-label="Domain" placeholder="example" />
                  <InputGroupAddon>
                    <InputGroupText>.com</InputGroupText>
                  </InputGroupAddon>
                </InputGroup>
              </div>
              <CodeBlock className="mt-4">{`<InputGroup>
  <InputGroupAddon>
    <InputGroupText>https://</InputGroupText>
  </InputGroupAddon>
  <InputGroupInput aria-label="Domain" placeholder="example" />
  <InputGroupAddon>
    <InputGroupText>.com</InputGroupText>
  </InputGroupAddon>
</InputGroup>`}</CodeBlock>
            </div>

            <div>
              <h3 className="mb-3 text-lg font-medium">{t.buttonTitle}</h3>
              <p className="mb-4 text-sm text-muted-foreground">
                {t.buttonText}
              </p>
              <div className="flex justify-center rounded-lg bg-muted/30 px-4 py-8">
                <InputGroup className="max-w-sm">
                  <InputGroupAddon>
                    <AtSign />
                  </InputGroupAddon>
                  <InputGroupInput
                    type="email"
                    aria-label="Email"
                    placeholder="name@example.com"
                  />
                  <InputGroupAddon>
                    <InputGroupButton variant="secondary">
                      {t.buttonLabel}
                    </InputGroupButton>
                  </InputGroupAddon>
                </InputGroup>
              </div>
              <CodeBlock className="mt-4">{`<InputGroup>
  <InputGroupAddon>
    <AtSign />
  </InputGroupAddon>
  <InputGroupInput type="email" aria-label="Email" placeholder="name@example.com" />
  <InputGroupAddon>
    <InputGroupButton variant="secondary">Subscribe</InputGroupButton>
  </InputGroupAddon>
</InputGroup>`}</CodeBlock>
            </div>

            <div>
              <h3 className="mb-3 text-lg font-medium">{t.invalidTitle}</h3>
              <p className="mb-4 text-sm text-muted-foreground">
                {t.invalidText}
              </p>
              <div className="flex justify-center rounded-lg bg-muted/30 px-4 py-8">
                <InputGroup className="max-w-sm">
                  <InputGroupAddon>
                    <AtSign />
                  </InputGroupAddon>
                  <InputGroupInput
                    type="email"
                    aria-label="Email"
                    defaultValue="not-an-email"
                    aria-invalid="true"
                  />
                </InputGroup>
              </div>
              <CodeBlock className="mt-4">{`<InputGroup>
  <InputGroupAddon>
    <AtSign />
  </InputGroupAddon>
  <InputGroupInput type="email" aria-label="Email" aria-invalid="true" />
</InputGroup>`}</CodeBlock>
            </div>
          </div>
        </div>

        <DocsPropsTable
          props={[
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
