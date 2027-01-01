import { setRequestLocale } from "next-intl/server"
import { CodeBlock } from "@/components/docs/code-block"
import { DocsPage } from "@/components/docs/docs-page"
import { DocsPageNav } from "@/components/docs/docs-page-nav"
import { DocsSection } from "@/components/docs/docs-section"
import { Link } from "@/i18n/navigation"
import { pageMetadata } from "@/lib/seo/page-metadata"

type Props = { params: Promise<{ locale: string }> }
const description = (locale: string) =>
  locale === "ru"
    ? "Проверьте сайт в Chromium на двух размерах экрана и повторяйте те же проверки в CI."
    : "Check your site in Chromium at two viewport sizes and repeat the same checks in CI."
export async function generateMetadata({ params }: Props) {
  const { locale } = await params
  return pageMetadata({
    locale,
    path: "/docs/checks",
    title: "Checks",
    description: description(locale),
  })
}

export default async function Page({ params }: Props) {
  const { locale } = await params
  setRequestLocale(locale)
  const ru = locale === "ru"
  const toc = [
    {
      id: "routes",
      title: ru ? "Выберите страницы" : "Select pages",
      level: 2,
    },
    {
      id: "checks",
      title: ru ? "Запустите проверки" : "Run the checks",
      level: 2,
    },
    {
      id: "dialog",
      title: ru ? "Проверьте диалог" : "Test a dialog",
      level: 2,
    },
  ]
  return (
    <DocsPage toc={toc}>
      <div className="space-y-8">
        <DocsPageNav title="Checks" />
        <p className="text-lg text-muted-foreground">{description(locale)}</p>
        <DocsSection id="routes" title={toc[0].title}>
          <p className="leading-7">
            {ru
              ? "По умолчанию тест открывает главную. В секции gooseui файла package.json добавьте нужные пути в pages. Сохраните поля core и integrity."
              : "The default test opens the homepage. Add pages to the existing gooseui object in package.json. Preserve core and integrity."}
          </p>
          <CodeBlock language="json">
            {
              '"pages": ["/", "/catalog"],\n"checks": { "minTextSize": 12, "maxLoadMs": 15000 }'
            }
          </CodeBlock>
        </DocsSection>
        <DocsSection id="checks" title={toc[1].title}>
          <p className="leading-7">
            {ru
              ? "Проверяем ширину страницы, прокрутку, фокус, указатель, состояния кнопок, пересечение соседних кнопок и размер основного текста. Для SEO смотрим title и description. Время до события load измеряем локально."
              : "Check page width, overscroll, focus, cursors, button states, adjacent button overlap and body text size. SEO checks cover title and description. The load event gives a local timing measurement."}
          </p>
          <CodeBlock language="bash">
            {"gooseui doctor\ngooseui check"}
          </CodeBlock>
        </DocsSection>
        <DocsSection id="dialog" title={toc[2].title}>
          <p className="leading-7">
            {ru
              ? "В своём тесте Playwright укажите кнопку, которая открывает окно. Проверяем доступное имя, переходы по Tab, закрытие по Escape и возврат фокуса."
              : "In your Playwright test, select the button that opens the dialog. Check its accessible name, Tab navigation, Escape and focus restoration."}
          </p>
          <CodeBlock language="ts">
            {
              'import { checkDialog } from "@gooseui/core/playwright"\n\nawait checkDialog(page, page.getByRole("button", { name: "Menu" }))'
            }
          </CodeBlock>
        </DocsSection>
        <nav
          className="flex flex-wrap gap-4"
          aria-label={ru ? "Разделы GooseUI" : "GooseUI guides"}
        >
          <Link
            className="cursor-pointer underline underline-offset-4"
            href="/docs/starter"
          >
            Starter
          </Link>
          <Link
            className="cursor-pointer underline underline-offset-4"
            href="/docs/core"
          >
            Core
          </Link>
          <Link
            className="cursor-pointer underline underline-offset-4"
            href="/docs/cli"
          >
            CLI
          </Link>
          <Link
            className="cursor-pointer underline underline-offset-4"
            href="/docs/ai-skills"
          >
            AI Skills
          </Link>
          <Link
            className="cursor-pointer underline underline-offset-4"
            href="/docs/components"
          >
            Components
          </Link>
        </nav>
      </div>
    </DocsPage>
  )
}
