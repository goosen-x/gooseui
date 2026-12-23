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
import { SplitButtonDemo } from "./split-button-demo"

type Props = { params: Promise<{ locale: string }> }
const en = {
  title: "Split Button",
  description:
    "A primary action joined to a keyboard-accessible menu of alternatives.",
  intro:
    "Keep the most common action one click away and place alternatives in the attached menu. Arrow keys navigate the menu; Escape closes it and restores focus. Uses our Button Group and Dropdown Menu, with no additional dependencies.",
  browser: "Browser Support",
  browserText:
    "Native popover with CSS anchor positioning and a JavaScript positioning fallback.",
  preview: "Preview",
  installation: "Installation",
  usage: "Usage",
  examples: "Examples",
  exampleTitle: "Sizes, variants and disabled actions",
  exampleText:
    'The primary action and menu share variant, size and disabled. A disabled menu item is skipped by keyboard navigation. Buttons use type="button" by default; set type="submit" on the primary action when needed.',
  props: "Props",
  p0: "Primary action label.",
  p1: "Items with a stable id, label, optional disabled and onSelect.",
  p2: "Accessible name of the menu trigger. Localize this label.",
  p3: "Appearance shared by both buttons.",
  p4: "Height and padding of both buttons.",
  p5: "Disables the primary action and menu trigger.",
  p6: "Primary action handler; onSelect belongs to each menu item.",
  p7: "Native type of the primary button.",
  p8: "Additional classes for the button group.",
}
const content: Dict<typeof en> = {
  en,
  ru: {
    title: "Split Button",
    description: "Основное действие и меню альтернатив в одной группе кнопок.",
    intro:
      "Основное действие доступно одним нажатием, а дополнительные варианты находятся в соседнем меню. Стрелки перемещают фокус по меню, Escape закрывает его и возвращает фокус на кнопку. Компонент собран из наших Button Group и Dropdown Menu без новых зависимостей.",
    browser: "Поддержка браузеров",
    browserText:
      "Нативный popover с CSS anchor positioning и резервным позиционированием на JavaScript.",
    preview: "Превью",
    installation: "Установка",
    usage: "Использование",
    examples: "Примеры",
    exampleTitle: "Размеры, оформление и недоступные действия",
    exampleText:
      'Основная кнопка и меню используют общие variant, size и disabled. Стрелки пропускают недоступные пункты меню. По умолчанию кнопки имеют type="button"; для отправки формы укажите type="submit" у основной кнопки.',
    props: "Пропсы",
    p0: "Подпись основной кнопки.",
    p1: "Пункты со стабильным id, подписью label, необязательными disabled и onSelect.",
    p2: "Доступное имя кнопки меню. Переведите его на язык интерфейса.",
    p3: "Общее оформление двух кнопок.",
    p4: "Высота и отступы двух кнопок.",
    p5: "Выключает основное действие и кнопку меню.",
    p6: "Обработчик основной кнопки; onSelect задаётся у каждого пункта.",
    p7: "Нативный тип основной кнопки.",
    p8: "Дополнительные классы группы кнопок.",
  },
}
const h2 = "scroll-m-20 border-b pb-2 text-2xl font-semibold tracking-tight"

export async function generateMetadata({ params }: Props) {
  const { locale } = await params
  const t = content[locale as Locale]
  return pageMetadata({
    locale,
    path: "/docs/components/split-button",
    title: t.title,
    description: t.description,
  })
}

export default async function ComponentPage({ params }: Props) {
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
            { featureId: "popover", description: t.browserText },
            { featureId: "anchor-positioning", description: t.browserText },
            { featureId: "starting-style", description: t.browserText },
          ]}
        />
        <div className="space-y-4">
          <h2 id="preview" className={h2}>
            {t.preview}
          </h2>
          <div className="flex justify-center rounded-lg bg-muted/30 py-12">
            <SplitButtonDemo />
          </div>
        </div>
        <div className="space-y-4">
          <h2 id="installation" className={h2}>
            {t.installation}
          </h2>
          <CodeInstall slug="split-button" />
        </div>
        <div className="space-y-4">
          <h2 id="usage" className={h2}>
            {t.usage}
          </h2>
          <UsageCode
            slug="split-button"
            react={
              '"use client"\n\nimport { SplitButton } from "@/components/ui/split-button"\n\nexport function SaveActions() {\n  return (\n    <SplitButton\n      menuLabel="More save options"\n      onClick={() => saveDocument()}\n      actions={[\n        { id: "draft", label: "Save as draft", onSelect: () => saveDraft() },\n        { id: "copy", label: "Save a copy", onSelect: () => saveCopy() },\n      ]}\n    >\n      Save changes\n    </SplitButton>\n  )\n}'
            }
          />
        </div>
        <div className="space-y-4">
          <h2 id="examples" className={h2}>
            {t.examples}
          </h2>
          <h3 className="text-lg font-medium">{t.exampleTitle}</h3>
          <p className="text-sm text-muted-foreground">{t.exampleText}</p>
          <div className="flex justify-center rounded-lg bg-muted/30 py-8">
            <SplitButtonDemo variants />
          </div>
          <CodeBlock>
            {
              '<SplitButton variant="outline" size="sm" actions={actions}>Export</SplitButton>\n<SplitButton disabled actions={actions}>Unavailable</SplitButton>'
            }
          </CodeBlock>
        </div>
        <DocsPropsTable
          props={[
            {
              name: "children",
              type: "ReactNode",
              default: "\u2014",
              description: t.p0,
            },
            {
              name: "actions",
              type: "SplitButtonAction[]",
              default: "required",
              description: t.p1,
            },
            {
              name: "menuLabel",
              type: "string",
              default: '"More actions"',
              description: t.p2,
            },
            {
              name: "variant",
              type: "Button variant",
              default: '"default"',
              description: t.p3,
            },
            {
              name: "size",
              type: '"default" | "sm" | "lg"',
              default: '"default"',
              description: t.p4,
            },
            {
              name: "disabled",
              type: "boolean",
              default: "false",
              description: t.p5,
            },
            {
              name: "onClick",
              type: "MouseEventHandler",
              default: "\u2014",
              description: t.p6,
            },
            {
              name: "type",
              type: '"button" | "submit" | "reset"',
              default: '"button"',
              description: t.p7,
            },
            {
              name: "className",
              type: "string",
              default: "\u2014",
              description: t.p8,
            },
          ]}
        />
      </div>
    </DocsPage>
  )
}
