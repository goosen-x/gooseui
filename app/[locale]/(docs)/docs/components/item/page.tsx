import { ChevronRight, FileText, Folder, ShieldCheck } from "lucide-react"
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
import {
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemGroup,
  ItemMedia,
  ItemTitle,
} from "@/registry/gooseui/ui/item"

type Props = { params: Promise<{ locale: string }> }

const h2 = "scroll-m-20 border-b pb-2 text-2xl font-semibold tracking-tight"

const en = {
  title: "Item",
  description: "List row with media, title, description and actions",
  intro:
    "A flexible row for lists, settings and menus: media or an icon, a title, a description and actions. Variants default, outline and muted. With href the whole row is a link. Server component, no JavaScript.",
  preview: "Preview",
  installation: "Installation",
  usage: "Usage",
  examples: "Examples",
  securityTitle: "Two-factor authentication",
  securityText: "Protect the account with a code from an app.",
  enable: "Enable",
  variantsTitle: "Variants",
  variantsText:
    "default has no border, outline has a border, muted has a soft fill.",
  linkTitle: "Link",
  linkText:
    "With href the whole row becomes an <a> with hover and focus styles. Do not put buttons inside such an Item.",
  groupTitle: "Group",
  groupText:
    'ItemGroup is a column of rows with role="list"; rows inside get role="listitem" from you.',
  docs: "Documents",
  docsText: "12 files, updated yesterday",
  projects: "Projects",
  projectsText: "3 active, 1 archived",
  report: "Report.pdf",
  reportText: "2.4 MB",
  notes: "Notes.md",
  notesText: "18 KB",
  open: "Open",
  props: "Props",
  pVariant: "Visual style",
  pSize: "Row padding",
  pHref: "Makes the row a link",
  pTarget: "Passed to the link when href is set",
  pMediaVariant:
    "ItemMedia: default, icon (bordered square) or image (cropped picture)",
  pClassName: "Additional CSS classes",
}

const content: Dict<typeof en> = {
  en,
  ru: {
    title: "Item",
    description: "Строка списка с медиа, заголовком, описанием и действиями",
    intro:
      "Гибкая строка для списков, настроек и меню: медиа или иконка, заголовок, описание и действия. Варианты default, outline и muted. С href вся строка становится ссылкой. Серверный компонент, без JavaScript.",
    preview: "Превью",
    installation: "Установка",
    usage: "Использование",
    examples: "Примеры",
    securityTitle: "Двухфакторная аутентификация",
    securityText: "Защитите аккаунт кодом из приложения.",
    enable: "Включить",
    variantsTitle: "Варианты",
    variantsText:
      "default без рамки, outline с рамкой, muted с мягкой заливкой.",
    linkTitle: "Ссылка",
    linkText:
      "С href вся строка становится <a> со стилями наведения и фокуса. Не кладите кнопки внутрь такого Item.",
    groupTitle: "Группа",
    groupText:
      'ItemGroup — столбец строк с role="list"; role="listitem" у строк внутри задаёте вы.',
    docs: "Документы",
    docsText: "12 файлов, обновлено вчера",
    projects: "Проекты",
    projectsText: "3 активных, 1 в архиве",
    report: "Report.pdf",
    reportText: "2,4 МБ",
    notes: "Notes.md",
    notesText: "18 КБ",
    open: "Открыть",
    props: "Пропсы",
    pVariant: "Вариант оформления",
    pSize: "Отступы строки",
    pHref: "Делает строку ссылкой",
    pTarget: "Передаётся ссылке, если задан href",
    pMediaVariant:
      "ItemMedia: default, icon (квадрат с рамкой) или image (обрезанная картинка)",
    pClassName: "Дополнительные CSS-классы",
  },
}

export async function generateMetadata({ params }: Props) {
  const { locale } = await params
  const t = content[locale as Locale]
  return pageMetadata({
    locale,
    path: "/docs/components/item",
    title: t.title,
    description: t.description,
  })
}

export default async function ItemPage({ params }: Props) {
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
            <Item variant="outline" className="w-full max-w-md bg-background">
              <ItemMedia variant="icon">
                <ShieldCheck />
              </ItemMedia>
              <ItemContent>
                <ItemTitle>{t.securityTitle}</ItemTitle>
                <ItemDescription>{t.securityText}</ItemDescription>
              </ItemContent>
              <ItemActions>
                <Button size="sm" variant="outline">
                  {t.enable}
                </Button>
              </ItemActions>
            </Item>
          </div>
        </div>

        <div className="space-y-4">
          <h2 id="installation" className={h2}>
            {t.installation}
          </h2>
          <CodeInstall slug="item" />
        </div>

        <div className="space-y-4">
          <h2 id="usage" className={h2}>
            {t.usage}
          </h2>
          <UsageCode
            slug="item"
            react={`import { ShieldCheck } from "lucide-react"
import { Button } from "@/components/ui/button"
import {
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemMedia,
  ItemTitle,
} from "@/components/ui/item"

export default function Example() {
  return (
    <Item variant="outline">
      <ItemMedia variant="icon">
        <ShieldCheck />
      </ItemMedia>
      <ItemContent>
        <ItemTitle>Two-factor authentication</ItemTitle>
        <ItemDescription>Protect the account with a code from an app.</ItemDescription>
      </ItemContent>
      <ItemActions>
        <Button size="sm" variant="outline">Enable</Button>
      </ItemActions>
    </Item>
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
              <h3 className="mb-3 text-lg font-medium">{t.variantsTitle}</h3>
              <p className="mb-4 text-sm text-muted-foreground">
                {t.variantsText}
              </p>
              <div className="mx-auto flex max-w-md flex-col gap-3 rounded-lg bg-muted/30 px-4 py-8">
                {(["default", "outline", "muted"] as const).map((v) => (
                  <Item key={v} variant={v}>
                    <ItemMedia variant="icon">
                      <FileText />
                    </ItemMedia>
                    <ItemContent>
                      <ItemTitle>{v}</ItemTitle>
                      <ItemDescription>{t.reportText}</ItemDescription>
                    </ItemContent>
                  </Item>
                ))}
              </div>
              <CodeBlock className="mt-4">{`<Item variant="outline">…</Item>
<Item variant="muted">…</Item>`}</CodeBlock>
            </div>

            <div>
              <h3 className="mb-3 text-lg font-medium">{t.linkTitle}</h3>
              <p className="mb-4 text-sm text-muted-foreground">{t.linkText}</p>
              <div className="flex justify-center rounded-lg bg-muted/30 px-4 py-8">
                <Item
                  variant="outline"
                  href="#examples"
                  className="w-full max-w-md bg-background"
                >
                  <ItemMedia variant="icon">
                    <Folder />
                  </ItemMedia>
                  <ItemContent>
                    <ItemTitle>{t.projects}</ItemTitle>
                    <ItemDescription>{t.projectsText}</ItemDescription>
                  </ItemContent>
                  <ChevronRight
                    className="size-4 text-muted-foreground"
                    aria-hidden="true"
                  />
                </Item>
              </div>
              <CodeBlock className="mt-4">{`<Item variant="outline" href="/projects">
  <ItemMedia variant="icon"><Folder /></ItemMedia>
  <ItemContent>
    <ItemTitle>Projects</ItemTitle>
    <ItemDescription>3 active, 1 archived</ItemDescription>
  </ItemContent>
  <ChevronRight className="size-4" />
</Item>`}</CodeBlock>
            </div>

            <div>
              <h3 className="mb-3 text-lg font-medium">{t.groupTitle}</h3>
              <p className="mb-4 text-sm text-muted-foreground">
                {t.groupText}
              </p>
              <div className="mx-auto max-w-md rounded-lg bg-muted/30 px-4 py-8">
                <ItemGroup aria-label={t.docs} className="gap-2">
                  <Item
                    role="listitem"
                    variant="outline"
                    size="sm"
                    className="bg-background"
                  >
                    <ItemMedia variant="icon">
                      <FileText />
                    </ItemMedia>
                    <ItemContent>
                      <ItemTitle>{t.report}</ItemTitle>
                      <ItemDescription>{t.reportText}</ItemDescription>
                    </ItemContent>
                    <ItemActions>
                      <Button size="sm" variant="ghost">
                        {t.open}
                      </Button>
                    </ItemActions>
                  </Item>
                  <Item
                    role="listitem"
                    variant="outline"
                    size="sm"
                    className="bg-background"
                  >
                    <ItemMedia variant="icon">
                      <FileText />
                    </ItemMedia>
                    <ItemContent>
                      <ItemTitle>{t.notes}</ItemTitle>
                      <ItemDescription>{t.notesText}</ItemDescription>
                    </ItemContent>
                    <ItemActions>
                      <Button size="sm" variant="ghost">
                        {t.open}
                      </Button>
                    </ItemActions>
                  </Item>
                </ItemGroup>
              </div>
              <CodeBlock className="mt-4">{`<ItemGroup aria-label="Documents" className="gap-2">
  <Item role="listitem" variant="outline" size="sm">…</Item>
  <Item role="listitem" variant="outline" size="sm">…</Item>
</ItemGroup>`}</CodeBlock>
            </div>
          </div>
        </div>

        <DocsPropsTable
          props={[
            {
              name: "variant",
              type: '"default" | "outline" | "muted"',
              default: '"default"',
              description: t.pVariant,
            },
            {
              name: "size",
              type: '"default" | "sm"',
              default: '"default"',
              description: t.pSize,
            },
            { name: "href", type: "string", description: t.pHref },
            { name: "target / rel", type: "string", description: t.pTarget },
            {
              name: "ItemMedia variant",
              type: '"default" | "icon" | "image"',
              default: '"default"',
              description: t.pMediaVariant,
            },
            { name: "className", type: "string", description: t.pClassName },
          ]}
        />
      </div>
    </DocsPage>
  )
}
