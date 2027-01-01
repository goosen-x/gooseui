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
    ? "Подключите инструкции GooseUI к Codex, чтобы агент находил готовые компоненты и проверял результат."
    : "Give Codex the GooseUI instructions for finding existing components and testing the result."
export async function generateMetadata({ params }: Props) {
  const { locale } = await params
  return pageMetadata({
    locale,
    path: "/docs/ai-skills",
    title: "AI Skills",
    description: description(locale),
  })
}

export default async function Page({ params }: Props) {
  const { locale } = await params
  setRequestLocale(locale)
  const ru = locale === "ru"
  const toc = [
    {
      id: "install",
      title: ru ? "Установите навык" : "Install the skill",
      level: 2,
    },
    {
      id: "brief",
      title: ru ? "Опишите задачу" : "Describe the task",
      level: 2,
    },
    {
      id: "review",
      title: ru ? "Проверьте результат" : "Review the changes",
      level: 2,
    },
  ]
  return (
    <DocsPage toc={toc}>
      <div className="space-y-8">
        <DocsPageNav title="AI Skills" />
        <p className="text-lg text-muted-foreground">{description(locale)}</p>
        <DocsSection id="install" title={toc[0].title}>
          <p className="leading-7">
            {ru
              ? "Просмотрите содержимое навыка в репозитории и установите его в нужном проекте."
              : "Review the skill in the repository and install it in the target project."}
          </p>
          <CodeBlock language="bash">
            {"npx skills add gooselabs-x/gooseui --skill gooseui -a codex"}
          </CodeBlock>
          <a
            className="inline-block cursor-pointer underline underline-offset-4"
            href="https://github.com/gooselabs-x/gooseui/blob/dev/skills/gooseui/SKILL.md"
          >
            SKILL.md
          </a>
        </DocsSection>
        <DocsSection id="brief" title={toc[1].title}>
          <p className="leading-7">
            {ru
              ? "Укажите цель, страницу и ожидаемое поведение. Например, попросите добавить меню каталога с клавиатурной навигацией, сохранением темы и проверкой на телефоне."
              : "Include the goal, page and expected behavior. For example, ask for a catalog menu that supports keyboard navigation, preserves the theme and works on phones."}
          </p>
        </DocsSection>
        <DocsSection id="review" title={toc[2].title}>
          <p className="leading-7">
            {ru
              ? "Для сайта с Core агент должен проверить подключение и выполнить браузерные тесты. Настройки продукта храните в AGENTS.md проекта."
              : "On a site with Core, the agent should check the installation and run the browser tests. Keep product-specific instructions in the project AGENTS.md."}
          </p>
          <CodeBlock language="bash">
            {"gooseui doctor\ngooseui check"}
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
            href="/docs/checks"
          >
            Checks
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
