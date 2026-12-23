import { Bold, Italic, Underline } from "lucide-react"
import { setRequestLocale } from "next-intl/server"
import { CodeBlock } from "@/components/docs/code-block"
import { DocsLink } from "@/components/docs/docs-link"
import { DocsPage } from "@/components/docs/docs-page"
import { DocsPageNav } from "@/components/docs/docs-page-nav"
import { DocsPropsTable } from "@/components/docs/docs-props-table"
import { CodeInstall, UsageCode } from "@/components/docs/usage-code"
import type { Dict } from "@/i18n/dict"
import type { Locale } from "@/i18n/routing"
import { pageMetadata } from "@/lib/seo/page-metadata"
import { Button } from "@/registry/gooseui/ui/button"
import {
  ButtonGroup,
  ButtonGroupSeparator,
  ButtonGroupText,
} from "@/registry/gooseui/ui/button-group"
import { ButtonGroupSplitDemo } from "./button-group-split-demo"

type Props = { params: Promise<{ locale: string }> }

const h2 = "scroll-m-20 border-b pb-2 text-2xl font-semibold tracking-tight"

const en = {
  title: "Button Group",
  description: "Buttons joined into one segmented control",
  intro:
    'Joins Button elements into one control with shared corners and a single seam between neighbours. Horizontal and vertical, role="group". Server component, no JavaScript: the corners are plain CSS on the direct children.',
  preview: "Preview",
  installation: "Installation",
  usage: "Usage",
  examples: "Examples",
  verticalTitle: "Vertical",
  verticalText:
    'orientation="vertical" stacks the buttons and rounds the outer corners only.',
  iconsTitle: "Icon buttons",
  iconsText:
    "Give the group an accessible name with aria-label; icon buttons need their own labels.",
  textTitle: "Text and separator",
  textText:
    "ButtonGroupText is a static label; ButtonGroupSeparator separates buttons that have no border.",
  splitTitle: "Primary action with a menu",
  splitText:
    "The main button saves immediately. The arrow opens a Dropdown Menu with options to save a draft or a copy.",
  splitDraft: "Split Button draft",
  bold: "Bold",
  italic: "Italic",
  underline: "Underline",
  formatting: "Text formatting",
  day: "Day",
  week: "Week",
  month: "Month",
  year: "Year",
  zoomOut: "Zoom out",
  zoomIn: "Zoom in",
  pages: "Per page",
  props: "Props",
  pOrientation: "Direction of the group",
  pClassName: "Additional CSS classes",
  pChildren: "Buttons, ButtonGroupText, ButtonGroupSeparator or any element",
}

const content: Dict<typeof en> = {
  en,
  ru: {
    title: "Button Group",
    description: "Кнопки, объединённые в один сегментный контрол",
    intro:
      'Объединяет Button в один контрол с общими скруглениями и одним швом между соседями. Горизонтально и вертикально, role="group". Серверный компонент, без JavaScript: скругления — обычный CSS на прямых потомках.',
    preview: "Превью",
    installation: "Установка",
    usage: "Использование",
    examples: "Примеры",
    verticalTitle: "Вертикальная",
    verticalText:
      'orientation="vertical" ставит кнопки в столбец и скругляет только внешние углы.',
    iconsTitle: "Кнопки с иконками",
    iconsText:
      "Дайте группе имя через aria-label; у кнопок-иконок нужны свои подписи.",
    textTitle: "Текст и разделитель",
    textText:
      "ButtonGroupText — статичная подпись; ButtonGroupSeparator разделяет кнопки без рамки.",
    splitTitle: "Основное действие с меню",
    splitText:
      "Основная кнопка сразу сохраняет изменения. Стрелка открывает Dropdown Menu, где можно сохранить черновик или копию.",
    splitDraft: "Черновик Split Button",
    bold: "Жирный",
    italic: "Курсив",
    underline: "Подчёркнутый",
    formatting: "Форматирование текста",
    day: "День",
    week: "Неделя",
    month: "Месяц",
    year: "Год",
    zoomOut: "Уменьшить",
    zoomIn: "Увеличить",
    pages: "На странице",
    props: "Пропсы",
    pOrientation: "Направление группы",
    pClassName: "Дополнительные CSS-классы",
    pChildren:
      "Button, ButtonGroupText, ButtonGroupSeparator или любой элемент",
  },
}

export async function generateMetadata({ params }: Props) {
  const { locale } = await params
  const t = content[locale as Locale]
  return pageMetadata({
    locale,
    path: "/docs/components/button-group",
    title: t.title,
    description: t.description,
  })
}

export default async function ButtonGroupPage({ params }: Props) {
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

  return (
    <DocsPage toc={toc}>
      <div className="space-y-8">
        <DocsPageNav title={t.title} />

        <p className="text-muted-foreground">{t.intro}</p>

        <div className="space-y-4">
          <h2 id="preview" className={h2}>
            {t.preview}
          </h2>
          <div className="flex justify-center rounded-lg bg-muted/30 px-4 py-12">
            <ButtonGroup aria-label={t.title}>
              <Button variant="outline">{t.day}</Button>
              <Button variant="outline">{t.week}</Button>
              <Button variant="outline">{t.month}</Button>
              <Button variant="outline">{t.year}</Button>
            </ButtonGroup>
          </div>
        </div>

        <div className="space-y-4">
          <h2 id="installation" className={h2}>
            {t.installation}
          </h2>
          <CodeInstall slug="button-group" />
        </div>

        <div className="space-y-4">
          <h2 id="usage" className={h2}>
            {t.usage}
          </h2>
          <UsageCode
            slug="button-group"
            react={`import { Button } from "@/components/ui/button"
import { ButtonGroup } from "@/components/ui/button-group"

export default function Example() {
  return (
    <ButtonGroup aria-label="Range">
      <Button variant="outline">Day</Button>
      <Button variant="outline">Week</Button>
      <Button variant="outline">Month</Button>
    </ButtonGroup>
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
              <h3 className="mb-3 text-lg font-medium">{t.verticalTitle}</h3>
              <p className="mb-4 text-sm text-muted-foreground">
                {t.verticalText}
              </p>
              <div className="flex justify-center rounded-lg bg-muted/30 px-4 py-8">
                <ButtonGroup
                  orientation="vertical"
                  aria-label={t.verticalTitle}
                >
                  <Button variant="outline">{t.day}</Button>
                  <Button variant="outline">{t.week}</Button>
                  <Button variant="outline">{t.month}</Button>
                </ButtonGroup>
              </div>
              <CodeBlock className="mt-4">{`<ButtonGroup orientation="vertical" aria-label="Range">
  <Button variant="outline">Day</Button>
  <Button variant="outline">Week</Button>
  <Button variant="outline">Month</Button>
</ButtonGroup>`}</CodeBlock>
            </div>

            <div>
              <h3 className="mb-3 text-lg font-medium">{t.iconsTitle}</h3>
              <p className="mb-4 text-sm text-muted-foreground">
                {t.iconsText}
              </p>
              <div className="flex justify-center rounded-lg bg-muted/30 px-4 py-8">
                <ButtonGroup aria-label={t.formatting}>
                  <Button variant="outline" size="icon" aria-label={t.bold}>
                    <Bold />
                  </Button>
                  <Button variant="outline" size="icon" aria-label={t.italic}>
                    <Italic />
                  </Button>
                  <Button
                    variant="outline"
                    size="icon"
                    aria-label={t.underline}
                  >
                    <Underline />
                  </Button>
                </ButtonGroup>
              </div>
              <CodeBlock className="mt-4">{`<ButtonGroup aria-label="Text formatting">
  <Button variant="outline" size="icon" aria-label="Bold"><Bold /></Button>
  <Button variant="outline" size="icon" aria-label="Italic"><Italic /></Button>
</ButtonGroup>`}</CodeBlock>
            </div>

            <div>
              <h3 className="mb-3 text-lg font-medium">{t.textTitle}</h3>
              <p className="mb-4 text-sm text-muted-foreground">{t.textText}</p>
              <div className="flex flex-wrap items-center justify-center gap-6 rounded-lg bg-muted/30 px-4 py-8">
                <ButtonGroup aria-label={t.pages}>
                  <ButtonGroupText>{t.pages}</ButtonGroupText>
                  <Button variant="outline">25</Button>
                  <Button variant="outline">50</Button>
                </ButtonGroup>
                <ButtonGroup aria-label="Zoom">
                  <Button
                    variant="secondary"
                    size="icon"
                    aria-label={t.zoomOut}
                  >
                    -
                  </Button>
                  <ButtonGroupSeparator />
                  <Button variant="secondary" size="icon" aria-label={t.zoomIn}>
                    +
                  </Button>
                </ButtonGroup>
              </div>
              <CodeBlock className="mt-4">{`<ButtonGroup>
  <ButtonGroupText>Per page</ButtonGroupText>
  <Button variant="outline">25</Button>
  <Button variant="outline">50</Button>
</ButtonGroup>

<ButtonGroup>
  <Button variant="secondary" size="icon" aria-label="Zoom out">-</Button>
  <ButtonGroupSeparator />
  <Button variant="secondary" size="icon" aria-label="Zoom in">+</Button>
</ButtonGroup>`}</CodeBlock>
            </div>

            <div>
              <h3
                id="split-button"
                className="mb-3 scroll-mt-24 text-lg font-medium"
              >
                {t.splitTitle}
              </h3>
              <p className="mb-4 text-sm text-muted-foreground">
                {t.splitText}
                {process.env.NODE_ENV === "development" && (
                  <>
                    {" "}
                    <DocsLink
                      href="/docs/components/split-button"
                      className="font-medium text-foreground underline underline-offset-4"
                    >
                      {t.splitDraft}
                    </DocsLink>
                  </>
                )}
              </p>
              <div className="flex justify-center rounded-lg bg-muted/30 px-4 py-8">
                <ButtonGroupSplitDemo />
              </div>
              <CodeBlock className="mt-4">{`"use client"

import { ChevronDown } from "lucide-react"
import { Button } from "@/components/ui/button"
import { ButtonGroup } from "@/components/ui/button-group"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"

export function SaveActions({
  onSave,
  onSaveDraft,
  onSaveCopy,
}: {
  onSave: () => void
  onSaveDraft: () => void
  onSaveCopy: () => void
}) {
  return (
    <DropdownMenu>
      <ButtonGroup aria-label="Save actions">
        <Button type="button" onClick={onSave}>Save changes</Button>
        <DropdownMenuTrigger asChild>
          <Button
            type="button"
            aria-label="More save options"
            className="border-s border-current/20 px-2!"
          >
            <ChevronDown aria-hidden="true" />
          </Button>
        </DropdownMenuTrigger>
      </ButtonGroup>
      <DropdownMenuContent align="end">
        <DropdownMenuItem onSelect={onSaveDraft}>Save as draft</DropdownMenuItem>
        <DropdownMenuItem onSelect={onSaveCopy}>Save a copy</DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}`}</CodeBlock>
            </div>
          </div>
        </div>

        <DocsPropsTable
          props={[
            {
              name: "orientation",
              type: '"horizontal" | "vertical"',
              default: '"horizontal"',
              description: t.pOrientation,
            },
            {
              name: "children",
              type: "React.ReactNode",
              description: t.pChildren,
            },
            { name: "className", type: "string", description: t.pClassName },
          ]}
        />
      </div>
    </DocsPage>
  )
}
