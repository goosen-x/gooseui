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
    ? "Соберите сайт на Next.js с готовыми стилями, компонентами и проверками на телефоне и компьютере."
    : "Create a Next.js site with shared styles, components and browser checks for phones and desktops."
export async function generateMetadata({ params }: Props) {
  const { locale } = await params
  return pageMetadata({
    locale,
    path: "/docs/starter",
    title: "Starter",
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
      title: ru ? "Установите CLI" : "Install the CLI",
      level: 2,
    },
    { id: "create", title: ru ? "Создайте сайт" : "Create a site", level: 2 },
    {
      id: "test",
      title: ru ? "Проверьте результат" : "Check the result",
      level: 2,
    },
  ]
  return (
    <DocsPage toc={toc}>
      <div className="space-y-8">
        <DocsPageNav title="Starter" />
        <p className="text-lg text-muted-foreground">{description(locale)}</p>
        <DocsSection id="install" title={toc[0].title}>
          <p className="leading-7">
            {ru
              ? "Понадобятся Node.js 22.21 или новее и pnpm 9. Установите CLI 0.3.0 из релиза на GitHub."
              : "Use Node.js 22.21 or later and pnpm 9. Install CLI 0.3.0 from the GitHub release."}
          </p>
          <CodeBlock language="bash">
            {
              "npm install --global https://github.com/gooselabs-x/gooseui/releases/download/cli-v0.3.0/goose-labs-gooseui-0.3.0.tgz"
            }
          </CodeBlock>
          <a
            className="inline-block cursor-pointer underline underline-offset-4"
            href="https://github.com/gooselabs-x/gooseui/releases/download/cli-v0.3.0/gooseui-starter-0.3.0.zip"
          >
            {ru ? "Скачать стартер в ZIP" : "Download starter ZIP"}
          </a>
        </DocsSection>
        <DocsSection id="create" title={toc[1].title}>
          <p className="leading-7">
            {ru
              ? "Выберите пустую папку. Внутри появится обычное приложение Next.js с примером сайта клиники. Замените данные в gooseui.project.json и проверьте ссылки."
              : "Choose an empty directory. The starter creates a Next.js app with a sample clinic. Replace the sample data in gooseui.project.json and check the links."}
          </p>
          <CodeBlock language="bash">
            {"gooseui create my-site --app --install\ncd my-site\npnpm dev"}
          </CodeBlock>
        </DocsSection>
        <DocsSection id="test" title={toc[2].title}>
          <p className="leading-7">
            {ru
              ? "Остановите сервер разработки и запустите проверки из папки сайта. Если Chrome уже установлен на Mac, первую команду можно пропустить."
              : "Stop the dev server and run the checks inside the new site. Skip the first command on Macs with Chrome installed."}
          </p>
          <CodeBlock language="bash">
            {"pnpm exec playwright install chromium\ngooseui check"}
          </CodeBlock>
        </DocsSection>
        <nav
          className="flex flex-wrap gap-4"
          aria-label={ru ? "Разделы GooseUI" : "GooseUI guides"}
        >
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
