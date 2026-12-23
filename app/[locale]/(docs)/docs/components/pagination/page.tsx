import { setRequestLocale } from "next-intl/server"
import { CodeBlock } from "@/components/docs/code-block"
import { DocsPage } from "@/components/docs/docs-page"
import { DocsPageNav } from "@/components/docs/docs-page-nav"
import { DocsPropsTable } from "@/components/docs/docs-props-table"
import { CodeInstall, UsageCode } from "@/components/docs/usage-code"
import type { Dict } from "@/i18n/dict"
import type { Locale } from "@/i18n/routing"
import { pageMetadata } from "@/lib/seo/page-metadata"
import { Pagination } from "@/registry/gooseui/ui/pagination"

type Props = { params: Promise<{ locale: string }> }

const h2 = "scroll-m-20 border-b pb-2 text-2xl font-semibold tracking-tight"

const en = {
  title: "Pagination",
  description: "Page links with ellipsis and previous/next",
  intro:
    'Page navigation made of real links. The current page gets aria-current="page", long ranges collapse into an ellipsis, Previous and Next are disabled at the ends. Server component, no JavaScript: it works without hydration and every page opens in a new tab.',
  preview: "Preview",
  installation: "Installation",
  usage: "Usage",
  examples: "Examples",
  templateTitle: "URL template",
  templateText:
    "href accepts a string with {page} or a function (page) => string. In this demo the links only change the hash.",
  iconTitle: "Icon only and few pages",
  iconText:
    "iconOnly keeps the chevrons; with a small pageCount there is no ellipsis.",
  texts: "Custom texts",
  textsText: "Texts are English by default; pass your own for any language.",
  previous: "Previous",
  next: "Next",
  props: "Props",
  pPage: "Current page, 1-based",
  pPageCount: "Total number of pages",
  pHref:
    "URL template with {page}, or a function that returns the URL of a page",
  pSiblings: "Pages shown on each side of the current one",
  pBoundary: "Pages always shown at both ends",
  pPrev: "Text of the previous link",
  pNext: "Text of the next link",
  pLabel: "Accessible name of the nav landmark",
  pPageLabel: "Builds the accessible name of a page link",
  pIconOnly: "Hide the Previous/Next text and keep only the chevrons",
}

const content: Dict<typeof en> = {
  en,
  ru: {
    title: "Pagination",
    description: "Ссылки на страницы с многоточием и кнопками назад/вперёд",
    intro:
      'Постраничная навигация из настоящих ссылок. У текущей страницы aria-current="page", длинный диапазон сворачивается в многоточие, «Назад» и «Вперёд» отключаются на краях. Серверный компонент, без JavaScript: работает без гидратации, каждая страница открывается в новой вкладке.',
    preview: "Превью",
    installation: "Установка",
    usage: "Использование",
    examples: "Примеры",
    templateTitle: "Шаблон URL",
    templateText:
      "href принимает строку с {page} или функцию (page) => string. В этом демо ссылки меняют только хеш.",
    iconTitle: "Только иконки и мало страниц",
    iconText:
      "iconOnly оставляет только стрелки; при малом pageCount многоточия нет.",
    texts: "Свои подписи",
    textsText:
      "По умолчанию тексты английские; передайте свои для любого языка.",
    previous: "Назад",
    next: "Вперёд",
    props: "Пропсы",
    pPage: "Текущая страница, с единицы",
    pPageCount: "Общее число страниц",
    pHref: "Шаблон URL с {page} или функция, возвращающая URL страницы",
    pSiblings: "Сколько страниц показывать по обе стороны от текущей",
    pBoundary: "Сколько страниц всегда показывать по краям",
    pPrev: "Текст ссылки «назад»",
    pNext: "Текст ссылки «вперёд»",
    pLabel: "Доступное имя навигации",
    pPageLabel: "Собирает доступное имя ссылки на страницу",
    pIconOnly: "Скрыть текст «назад/вперёд», оставить только стрелки",
  },
}

export async function generateMetadata({ params }: Props) {
  const { locale } = await params
  const t = content[locale as Locale]
  return pageMetadata({
    locale,
    path: "/docs/components/pagination",
    title: t.title,
    description: t.description,
  })
}

export default async function PaginationPage({ params }: Props) {
  const { locale } = await params
  setRequestLocale(locale)
  const t = content[locale as Locale]
  const ru = locale === "ru"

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
          {/* Narrow screens get the compact form (arrows only, no siblings) so both
              arrows fit at 375px; the full row starts at sm. */}
          <div className="flex justify-center rounded-lg bg-muted/30 px-4 py-12">
            <Pagination
              className="sm:hidden"
              page={5}
              pageCount={20}
              siblings={0}
              iconOnly
              href="#page-{page}"
              previousLabel={t.previous}
              nextLabel={t.next}
              label={ru ? "Постраничная навигация" : "Pagination"}
              pageLabel={(n) => (ru ? `Страница ${n}` : `Page ${n}`)}
            />
            <Pagination
              className="hidden sm:flex"
              page={5}
              pageCount={20}
              href="#page-{page}"
              previousLabel={t.previous}
              nextLabel={t.next}
              label={ru ? "Постраничная навигация" : "Pagination"}
              pageLabel={(n) => (ru ? `Страница ${n}` : `Page ${n}`)}
            />
          </div>
        </div>

        <div className="space-y-4">
          <h2 id="installation" className={h2}>
            {t.installation}
          </h2>
          <CodeInstall slug="pagination" />
        </div>

        <div className="space-y-4">
          <h2 id="usage" className={h2}>
            {t.usage}
          </h2>
          <UsageCode
            slug="pagination"
            react={`import { Pagination } from "@/components/ui/pagination"

export default function Example() {
  return <Pagination page={5} pageCount={20} href="/blog?page={page}" />
}`}
          />
        </div>

        <div className="space-y-4">
          <h2 id="examples" className={h2}>
            {t.examples}
          </h2>

          <div className="space-y-8">
            <div>
              <h3 className="mb-3 text-lg font-medium">{t.templateTitle}</h3>
              <p className="mb-4 text-sm text-muted-foreground">
                {t.templateText}
              </p>
              <div className="flex justify-center rounded-lg bg-muted/30 px-4 py-8">
                <Pagination
                  page={1}
                  pageCount={12}
                  siblings={2}
                  href={(p) => `#items/${p}`}
                  previousLabel={t.previous}
                  nextLabel={t.next}
                  pageLabel={(n) => (ru ? `Страница ${n}` : `Page ${n}`)}
                />
              </div>
              <CodeBlock className="mt-4">{`<Pagination
  page={1}
  pageCount={12}
  siblings={2}
  href={(p) => \`/items/\${p}\`}
/>`}</CodeBlock>
            </div>

            <div>
              <h3 className="mb-3 text-lg font-medium">{t.iconTitle}</h3>
              <p className="mb-4 text-sm text-muted-foreground">{t.iconText}</p>
              <div className="flex justify-center rounded-lg bg-muted/30 px-4 py-8">
                <Pagination
                  page={3}
                  pageCount={5}
                  iconOnly
                  href="#p{page}"
                  previousLabel={t.previous}
                  nextLabel={t.next}
                  pageLabel={(n) => (ru ? `Страница ${n}` : `Page ${n}`)}
                />
              </div>
              <CodeBlock className="mt-4">{`<Pagination page={3} pageCount={5} iconOnly href="?page={page}" />`}</CodeBlock>
            </div>

            <div>
              <h3 className="mb-3 text-lg font-medium">{t.texts}</h3>
              <p className="mb-4 text-sm text-muted-foreground">
                {t.textsText}
              </p>
              <div className="flex justify-center rounded-lg bg-muted/30 px-4 py-8">
                <Pagination
                  page={20}
                  pageCount={20}
                  href="#last-{page}"
                  previousLabel={t.previous}
                  nextLabel={t.next}
                  pageLabel={(n) => (ru ? `Страница ${n}` : `Page ${n}`)}
                />
              </div>
              <CodeBlock className="mt-4">{`<Pagination
  page={20}
  pageCount={20}
  href="?page={page}"
  previousLabel="Back"
  nextLabel="Forward"
  label="Navigation"
  pageLabel={(n) => \`Page \${n}\`}
/>`}</CodeBlock>
            </div>
          </div>
        </div>

        <DocsPropsTable
          props={[
            { name: "page", type: "number", description: t.pPage },
            { name: "pageCount", type: "number", description: t.pPageCount },
            {
              name: "href",
              type: "string | ((page: number) => string)",
              description: t.pHref,
            },
            {
              name: "siblings",
              type: "number",
              default: "1",
              description: t.pSiblings,
            },
            {
              name: "boundary",
              type: "number",
              default: "1",
              description: t.pBoundary,
            },
            {
              name: "previousLabel",
              type: "string",
              default: '"Previous"',
              description: t.pPrev,
            },
            {
              name: "nextLabel",
              type: "string",
              default: '"Next"',
              description: t.pNext,
            },
            {
              name: "label",
              type: "string",
              default: '"Pagination"',
              description: t.pLabel,
            },
            {
              name: "pageLabel",
              type: "(page: number) => string",
              default: "(n) => `Page ${n}`",
              description: t.pPageLabel,
            },
            {
              name: "iconOnly",
              type: "boolean",
              default: "false",
              description: t.pIconOnly,
            },
          ]}
        />
      </div>
    </DocsPage>
  )
}
