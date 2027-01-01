import { setRequestLocale } from "next-intl/server"
import { CodeBlock } from "@/components/docs/code-block"
import { DocsPage } from "@/components/docs/docs-page"
import { DocsPageNav } from "@/components/docs/docs-page-nav"
import { DocsSection } from "@/components/docs/docs-section"
import { InstallCommand } from "@/components/docs/install-command"
import type { Dict } from "@/i18n/dict"
import { Link } from "@/i18n/navigation"
import type { Locale } from "@/i18n/routing"
import { getAvailableComponents } from "@/lib/config/docs-navigation"
import { getInstallPackageName } from "@/lib/config/registry"
import { pageMetadata } from "@/lib/seo/page-metadata"
import { Badge } from "@/registry/gooseui/ui/badge"
import registry from "@/registry.json"

// Только то, что реально лежит в опубликованном реестре (public/r): черновики из
// registry.drafts.json через @gooseui/<slug> не ставятся.
const published = new Set(registry.items.map((item) => item.name))
const availableComponents = getAvailableComponents().filter((item) =>
  published.has(item.slug),
)

type Props = { params: Promise<{ locale: string }> }

const pm = (args: string) => ({
  npm: `npx shadcn@latest ${args}`,
  pnpm: `pnpm dlx shadcn@latest ${args}`,
  yarn: `yarn dlx shadcn@latest ${args}`,
  bun: `bunx --bun shadcn@latest ${args}`,
})

const many = ["button", "tabs", "details-accordion"]
  .map(getInstallPackageName)
  .join(" ")

const en = {
  description:
    "GooseUI CLI creates and checks sites. It uses shadcn to install components.",
  addOne: "Add a component",
  addOneText:
    "The add command copies the component into your project and installs what it depends on:",
  addMany: "Add several components",
  addManyText: "List several names in one command:",
  preview: "Look before installing",
  previewText:
    "view prints the registry item with its files and dependencies. add --dry-run shows what would be written, without touching the project.",
  search: "Search the registry",
  searchText: "List GooseUI items or filter them by name:",
  update: "Update a component",
  updateText:
    "The code is copied, so it doesn't update by itself. To see how your copy differs from the current version, run add with --diff. To replace it, run add with --overwrite.",
  available: "Available components",
  availableText: "Everything in the registry right now:",
  new: "New",
}

const content: Dict<typeof en> = {
  en,
  ru: {
    description:
      "GooseUI CLI создаёт и проверяет сайты. Для установки компонентов он вызывает shadcn.",
    addOne: "Добавить компонент",
    addOneText:
      "Команда add копирует компонент в проект и ставит то, от чего он зависит:",
    addMany: "Добавить несколько компонентов",
    addManyText: "Перечислите несколько имён в одной команде:",
    preview: "Посмотреть до установки",
    previewText:
      "view выводит элемент реестра с файлами и зависимостями. add --dry-run показывает, что будет записано, и ничего не меняет в проекте.",
    search: "Поиск по реестру",
    searchText: "Список элементов GooseUI или поиск по имени:",
    update: "Обновить компонент",
    updateText:
      "Код скопирован в проект, поэтому сам он не обновляется. Чтобы увидеть, чем ваша копия отличается от текущей версии, запустите add с --diff. Чтобы заменить её, запустите add с --overwrite.",
    available: "Доступные компоненты",
    availableText: "Всё, что сейчас есть в реестре:",
    new: "Новое",
  },
}

export async function generateMetadata({ params }: Props) {
  const { locale } = await params
  const t = content[locale as Locale]
  return pageMetadata({
    locale,
    path: "/docs/cli",
    title: "CLI",
    description: t.description,
  })
}

export default async function CLIPage({ params }: Props) {
  const { locale } = await params
  setRequestLocale(locale)
  const t = content[locale as Locale]
  const button = getInstallPackageName("button")
  const toc = [
    {
      id: "project",
      title: locale === "ru" ? "Команды проекта" : "Project commands",
      level: 2,
    },
    { id: "adding-a-component", title: t.addOne, level: 2 },
    { id: "adding-multiple-components", title: t.addMany, level: 2 },
    { id: "preview", title: t.preview, level: 2 },
    { id: "search", title: t.search, level: 2 },
    { id: "update", title: t.update, level: 2 },
    { id: "available-components", title: t.available, level: 2 },
  ]

  return (
    <DocsPage toc={toc}>
      <div className="space-y-8">
        <DocsPageNav title="CLI" />
        <p className="text-lg text-muted-foreground">{t.description}</p>

        <DocsSection id="project" title={toc[0].title}>
          <Link
            className="cursor-pointer underline underline-offset-4"
            href="/docs/starter"
          >
            {locale === "ru" ? "Установка GooseUI CLI" : "Install GooseUI CLI"}
          </Link>
          <CodeBlock language="bash">
            {
              "gooseui create my-site --app --install\ncd my-site\ngooseui add badge --dry-run\ngooseui doctor\ngooseui check"
            }
          </CodeBlock>
          <Link
            className="cursor-pointer underline underline-offset-4"
            href="/docs/core"
          >
            {locale === "ru"
              ? "Подключить существующий сайт"
              : "Connect an existing site"}
          </Link>
        </DocsSection>
        <DocsSection id="adding-a-component" title={t.addOne}>
          <p className="leading-7">{t.addOneText}</p>
          <InstallCommand packageName={button} />
        </DocsSection>

        <DocsSection id="adding-multiple-components" title={t.addMany}>
          <p className="leading-7">{t.addManyText}</p>
          <InstallCommand packageName="" commands={pm(`add ${many}`)} />
        </DocsSection>

        <DocsSection id="preview" title={t.preview}>
          <p className="leading-7">{t.previewText}</p>
          <CodeBlock>{`npx shadcn@latest view ${button}
npx shadcn@latest add ${button} --dry-run`}</CodeBlock>
        </DocsSection>

        <DocsSection id="search" title={t.search}>
          <p className="leading-7">{t.searchText}</p>
          <CodeBlock>{`npx shadcn@latest search @gooseui
npx shadcn@latest search @gooseui -q timer`}</CodeBlock>
        </DocsSection>

        <DocsSection id="update" title={t.update}>
          <p className="leading-7">{t.updateText}</p>
          <CodeBlock>{`npx shadcn@latest add ${button} --diff
npx shadcn@latest add ${button} --overwrite`}</CodeBlock>
        </DocsSection>

        <DocsSection id="available-components" title={t.available}>
          <p className="leading-7">{t.availableText}</p>
          <div className="grid gap-2">
            {availableComponents.map((component) => (
              <Link
                key={component.slug}
                href={component.href}
                className="flex cursor-pointer flex-col gap-2 rounded-lg border p-3 transition-colors hover:border-foreground/20 hover:bg-muted/50 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="flex items-center gap-2">
                  <span className="font-mono text-sm">{component.slug}</span>
                  {component.isNew && !component.isDraft && (
                    <Badge className="h-5 bg-primary px-1.5 text-[10px] text-white">
                      {t.new}
                    </Badge>
                  )}
                </div>
                <code className="w-fit rounded bg-muted px-2 py-1 text-xs break-all">
                  {getInstallPackageName(component.slug)}
                </code>
              </Link>
            ))}
          </div>
        </DocsSection>
      </div>
    </DocsPage>
  )
}
