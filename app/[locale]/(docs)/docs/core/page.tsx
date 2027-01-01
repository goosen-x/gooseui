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
    ? "Общие правила для проектов на Next.js App Router. Внешний вид и содержимое каждого сайта остаются в приложении."
    : "Shared defaults for Next.js App Router projects. Each site keeps its own theme and content."
export async function generateMetadata({ params }: Props) {
  const { locale } = await params
  return pageMetadata({
    locale,
    path: "/docs/core",
    title: "Core",
    description: description(locale),
  })
}

export default async function Page({ params }: Props) {
  const { locale } = await params
  setRequestLocale(locale)
  const ru = locale === "ru"
  const toc = [
    {
      id: "connect",
      title: ru ? "Подключите существующий сайт" : "Connect an existing site",
      level: 2,
    },
    { id: "styles", title: ru ? "Базовые стили" : "Base styles", level: 2 },
    {
      id: "update",
      title: ru ? "Обновляйте пакет" : "Update the package",
      level: 2,
    },
  ]
  return (
    <DocsPage toc={toc}>
      <div className="space-y-8">
        <DocsPageNav title="Core" />
        <p className="text-lg text-muted-foreground">{description(locale)}</p>
        <DocsSection id="connect" title={toc[0].title}>
          <p className="leading-7">
            {ru
              ? "В корне сайта с pnpm или npm сначала посмотрите список изменений. CLI добавит локальную копию пакета, импорт CSS, реестр компонентов и тесты."
              : "Preview changes at the root of your pnpm or npm site. The CLI adds a local package, a CSS import, the component registry and tests."}
          </p>
          <CodeBlock language="bash">
            {"gooseui init --dry-run\ngooseui init --install\ngooseui doctor"}
          </CodeBlock>
        </DocsSection>
        <DocsSection id="styles" title={toc[1].title}>
          <p className="leading-7">
            {ru
              ? "Core отключает прокрутку за границы страницы, добавляет указатель и рамку клавиатурного фокуса. Импорт идёт после Tailwind. Цвет рамки задаёт переменная --ring."
              : "Core disables overscroll and adds pointer cursors and keyboard focus outlines. Import after Tailwind. Set --ring to customize the outline."}
          </p>
          <CodeBlock language="css">
            {'@import "@gooseui/core/base.css";'}
          </CodeBlock>
        </DocsSection>
        <DocsSection id="update" title={toc[2].title}>
          <p className="leading-7">
            {ru
              ? "Храните vendor/gooseui-core в Git вместе с package.json и файлом блокировки. В Docker копируйте папку до установки зависимостей. Установите новую версию CLI и проверьте план. Обновление остановится, если файлы пакета меняли вручную."
              : "Commit vendor/gooseui-core with your manifest and lockfile. Copy it before installing dependencies in Docker. Install the new CLI and preview its changes. Hand edits to managed files stop the upgrade."}
          </p>
          <CodeBlock language="bash">
            {
              "gooseui update --dry-run\ngooseui update --install\ngooseui check"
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
            href="/docs/cli"
          >
            CLI
          </Link>
          <Link
            className="cursor-pointer underline underline-offset-4"
            href="/docs/checks"
          >
            Checks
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
