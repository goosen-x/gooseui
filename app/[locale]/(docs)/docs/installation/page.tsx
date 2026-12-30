import { setRequestLocale } from "next-intl/server"
import { AgentPrompt } from "@/components/docs/agent-prompt"
import { CodeBlock } from "@/components/docs/code-block"
import { DocsPage } from "@/components/docs/docs-page"
import { DocsPageNav } from "@/components/docs/docs-page-nav"
import { DocsSection } from "@/components/docs/docs-section"
import { HTML_SNIPPETS } from "@/components/docs/html-snippets.generated"
import { InstallCommand } from "@/components/docs/install-command"
import type { Dict } from "@/i18n/dict"
import { Link } from "@/i18n/navigation"
import type { Locale } from "@/i18n/routing"
import {
  docsNavigation,
  filterDraftItems,
  navTitle,
} from "@/lib/config/docs-navigation"
import { pageMetadata } from "@/lib/seo/page-metadata"

type Props = { params: Promise<{ locale: string }> }

const linkClass = "cursor-pointer font-medium underline underline-offset-4"

/**
 * Компоненты и эффекты с HTML-версией: components/docs/html-snippets.generated.ts
 * (pnpm html:build из scripts/html-plain). Черновики на проде скрыты, как в навигации.
 */
function htmlReady(locale: string) {
  return filterDraftItems(docsNavigation)
    .flatMap((section) => section.items)
    .filter((item) => HTML_SNIPPETS[item.slug]?.docs === item.href)
    .map((item) => ({
      href: item.href,
      title: navTitle(item, locale),
      js: Boolean(HTML_SNIPPETS[item.slug].js),
    }))
}

/** npm-зависимости из registry.json (поле dependencies). Остальным нужны только react и cn. */
const NPM_DEPS = [
  {
    pkg: "class-variance-authority",
    items: [
      ["button", "Button"],
      ["toggle", "Toggle"],
      ["toggle-group", "Toggle Group"],
      ["typography", "Typography"],
    ],
  },
  {
    pkg: "lucide-react",
    items: [
      ["dialog", "Dialog"],
      ["details-accordion", "Details Accordion"],
      ["breadcrumb", "Breadcrumb"],
    ],
  },
  {
    pkg: "next-themes",
    items: [
      ["theme-customizer", "Theme Customizer"],
      ["theme-transition", "Theme Transition"],
    ],
  },
] as const

const DEP_HREF: Record<string, string> = {
  "theme-transition": "/docs/effects/theme-transition",
}

const en = {
  title: "Installation",
  description: "How to add GooseUI components to a project",
  buildSite: "Build a site from one prompt",
  brief:
    "Paste this into your coding agent and replace the bakery with your own brief. The agent needs web access to read the guide. No MCP setup is required for this prompt.",
  example:
    "Follow https://gooseui.pro/gooseui.md and build a site for a neighborhood bakery with a seasonal menu and a pickup basket. Use a warm print-inspired design. Test the order flow on mobile and desktop.",
  guide: "Read the GooseUI skill",
  connect:
    "For repeated use, install the skill and connect the public MCP server in Codex. Start a new session and describe the site after $gooseui.",
  agent: "Set up with an AI agent",
  agentText:
    "Paste this line to Claude Code, Cursor, Codex or any other coding agent. It reads the instructions, checks your project (React, Tailwind v4, the @/ alias), runs the CLI and verifies the build. If something doesn't fit, for example Tailwind v3, it stops and asks you.",
  agentLink: "Read the instructions the agent follows",
  requirements: "Requirements",
  reqReact: "React 19",
  reqFramework: "Next.js 15+ (App Router) or Vite",
  reqTailwind: "Tailwind CSS v4",
  reqTs: "TypeScript and the @/ import alias",
  requirementsNote:
    "React 19 matters: components put their styles in <style href precedence>, which React 19 moves into <head> and dedupes, and take ref as a regular prop. React 18 supports neither. Server components need a framework with React Server Components, such as the Next.js App Router. In Vite they render as ordinary components and work the same.",
  add: "Add a component",
  addText:
    "GooseUI is listed in the official shadcn registry index, so the CLI knows the @gooseui namespace without any setup:",
  addNote:
    "The CLI copies the files into components/ui and installs whatever the component depends on, including other GooseUI components.",
  namespace: "Register the namespace",
  namespaceText:
    "If the CLI says the @gooseui registry is unknown (an old CLI version or no access to the index), add it to components.json yourself:",
  directUrl: "Install by URL",
  directUrlText:
    "Any component can also be installed straight from its JSON in the registry, no namespace needed:",
  deps: "Dependencies",
  depsText:
    "There is no runtime package. No Radix, no Motion, no animation libraries. Most components import only react and the cn helper from @/lib/utils, which shadcn init creates together with clsx and tailwind-merge.",
  depsListText:
    "A few components still list an npm dependency, and the CLI installs it for you:",
  structure: "Project structure",
  structureText:
    "After installation the files sit in your project. A component that needs JavaScript comes as two files: a server part and a small *.client.tsx island.",
  html: "Without React: HTML and CSS",
  htmlText:
    'All 135 components also come as standalone HTML and CSS: no React, no Tailwind, no build step. The catalog has 145 standalone HTML examples: 135 components, 8 effects, Label and Textarea. On the component page, in the Installation section, switch Code to HTML. The markup uses readable goose- classes; the CSS is hand-written and already includes the GooseUI color tokens it needs and the dark theme (class="dark" on <html>). A short vanilla script is added only where the browser cannot do the job alone. Copy everything puts HTML, CSS and JS on the clipboard as one Markdown text, ready to paste or to give to an AI; Open in CodePen opens the same code in a new pen.',
  htmlFormats:
    "All 135 components ship in three formats: React + Tailwind (shadcn CLI, the default), React + CSS Modules (@gooseui/<name>-css) and standalone HTML + CSS.",
  htmlGuide: "Step by step: a plain HTML site with Vite",
  htmlListText: "These components and effects have an HTML version:",
  htmlNoJs: "no script",
  htmlWithJs: "with a short script",
  htmlMd: "The same code is in the Markdown version of the page, for example",
  htmlModule:
    "Every component also has a React version on CSS Modules, without Tailwind. For example, Switch:",
  browsers: "Browser support",
  browsersText:
    "Core behaviour relies on features with Baseline status, widely or newly available in Chrome, Edge, Firefox and Safari. Newer CSS, such as anchor positioning, interestfor or scroll-driven animations, sits behind @supports. In a browser without it the component still works, just plainer: tabs switch without the sliding indicator, the theme changes without the View Transitions animation.",
  browsersText2:
    "Pages of components that use modern APIs have a Browser support section: the Baseline status of every feature the component uses and a live check of your current browser.",
}

const content: Dict<typeof en> = {
  en,
  ru: {
    title: "Установка",
    description: "Как добавить компоненты GooseUI в проект",
    buildSite: "Сайт по одному промпту",
    brief:
      "Вставьте пример в чат с агентом и замените описание пекарни своей задачей. Агенту нужен доступ к инструкции по ссылке. Подключать MCP для этого примера необязательно.",
    example:
      "Следуй инструкции https://gooseui.pro/gooseui.md и сделай сайт районной пекарни с сезонным меню и корзиной для самовывоза. Оформи его в стиле бумажного меню. Проверь заказ на телефоне и компьютере.",
    guide: "Прочитать скилл GooseUI",
    connect:
      "Для постоянной работы установите скилл и подключите публичный MCP-сервер в Codex. В новой сессии напишите $gooseui и опишите сайт.",
    agent: "Установка через ИИ-агента",
    agentText:
      "Вставьте эту строку в Claude Code, Cursor, Codex или другого кодингового агента. Он прочитает инструкцию, посмотрит проект (React, Tailwind v4, алиас @/), запустит CLI и проверит сборку. Если что-то не подходит, например Tailwind v3, агент остановится и спросит вас.",
    agentLink: "Инструкция, по которой работает агент",
    requirements: "Требования",
    reqReact: "React 19",
    reqFramework: "Next.js 15+ (App Router) или Vite",
    reqTailwind: "Tailwind CSS v4",
    reqTs: "TypeScript и алиас импорта @/",
    requirementsNote:
      "Нужен именно React 19: компоненты кладут стили в <style href precedence>, который React 19 переносит в <head> без дублей, и принимают ref обычным пропом. React 18 не умеет ни того, ни другого. Серверным компонентам нужен фреймворк с React Server Components, например App Router в Next.js. В Vite они рендерятся как обычные компоненты и работают так же.",
    add: "Добавить компонент",
    addText:
      "GooseUI есть в официальном индексе реестров shadcn, поэтому CLI знает namespace @gooseui без настройки:",
    addNote:
      "CLI скопирует файлы в components/ui и поставит всё, от чего зависит компонент, включая другие компоненты GooseUI.",
    namespace: "Подключить namespace вручную",
    namespaceText:
      "Если CLI отвечает, что реестр @gooseui ему неизвестен (старая версия CLI или нет доступа к индексу), добавьте его в components.json сами:",
    directUrl: "Установка по URL",
    directUrlText:
      "Любой компонент можно поставить прямо из его JSON в реестре, без namespace:",
    deps: "Зависимости",
    depsText:
      "Рантайм-пакета нет. Нет Radix, нет Motion, нет библиотек анимации. Большинство компонентов импортирует только react и хелпер cn из @/lib/utils, который создаёт shadcn init вместе с clsx и tailwind-merge.",
    depsListText:
      "У нескольких компонентов ещё есть npm-зависимость, CLI поставит её сам:",
    structure: "Структура проекта",
    structureText:
      "После установки файлы лежат в вашем проекте. Компонент, которому нужен JavaScript, приходит двумя файлами: серверная часть и маленький остров *.client.tsx.",
    html: "Без React: HTML и CSS",
    htmlText:
      'Все 135 компонентов есть в виде самостоятельных HTML и CSS: без React, Tailwind и сборки. В каталоге 145 независимых HTML-примеров: 135 компонентов, 8 эффектов, Label и Textarea. На странице компонента в разделе «Установка» переключите «Код» на HTML. В разметке понятные классы goose-, CSS написан руками и уже содержит нужные токены цветов GooseUI и тёмную тему (class="dark" на <html>). Короткий скрипт на чистом JS добавлен, только где браузер не справится сам. «Скопировать всё» кладёт HTML, CSS и JS в буфер одним Markdown-текстом: можно вставить в страницу или отдать ИИ. «Открыть в CodePen» открывает тот же код в новом пене.',
    htmlFormats:
      "Все 135 компонентов доступны в трёх форматах: React + Tailwind (shadcn CLI, по умолчанию), React + CSS-модули (@gooseui/<name>-css) и самостоятельные HTML + CSS.",
    htmlGuide: "По шагам: сайт на обычном HTML с Vite",
    htmlListText: "HTML-версия есть у этих компонентов и эффектов:",
    htmlNoJs: "без скрипта",
    htmlWithJs: "с коротким скриптом",
    htmlMd: "Тот же код лежит в Markdown-версии страницы, например",
    htmlModule:
      "У каждого компонента есть и версия на React и CSS-модулях, без Tailwind. Например, Switch:",
    browsers: "Поддержка браузеров",
    browsersText:
      "Основное поведение держится на фичах со статусом Baseline: widely или newly available в Chrome, Edge, Firefox и Safari. Новый CSS вроде anchor positioning, interestfor или scroll-driven animations спрятан за @supports. В браузере без него компонент работает, только проще: вкладки переключаются без бегущего индикатора, тема меняется без анимации View Transitions.",
    browsersText2:
      "На страницах компонентов, которые используют новые API, есть раздел «Поддержка браузеров»: статус Baseline для каждой фичи компонента и проверка вашего текущего браузера.",
  },
}

export async function generateMetadata({ params }: Props) {
  const { locale } = await params
  const t = content[locale as Locale]
  return pageMetadata({
    locale,
    path: "/docs/installation",
    title: t.title,
    description: t.description,
  })
}

export default async function InstallationPage({ params }: Props) {
  const { locale } = await params
  setRequestLocale(locale)
  const t = content[locale as Locale]
  const toc = [
    { id: "build-site", title: t.buildSite, level: 2 },
    { id: "ai-agent", title: t.agent, level: 2 },
    { id: "requirements", title: t.requirements, level: 2 },
    { id: "add-a-component", title: t.add, level: 2 },
    { id: "namespace", title: t.namespace, level: 2 },
    { id: "direct-url", title: t.directUrl, level: 2 },
    { id: "dependencies", title: t.deps, level: 2 },
    { id: "project-structure", title: t.structure, level: 2 },
    { id: "html-css", title: t.html, level: 2 },
    { id: "browser-support", title: t.browsers, level: 2 },
  ]

  return (
    <DocsPage toc={toc}>
      <div className="space-y-8">
        <DocsPageNav title={t.title} />
        <p className="text-lg text-muted-foreground">{t.description}</p>

        <DocsSection id="build-site" title={t.buildSite}>
          <p className="leading-7">{t.brief}</p>
          <AgentPrompt prompt={t.example} />
          <a href="/gooseui.md" className={linkClass}>
            {t.guide}
          </a>
          <p className="leading-7">{t.connect}</p>
          <CodeBlock
            enableHighlight={false}
          >{`npx skills add gooselabs-x/gooseui --skill gooseui -a codex
codex mcp add gooselabs --url https://gooseui.pro/api/mcp`}</CodeBlock>
        </DocsSection>

        <DocsSection id="ai-agent" title={t.agent}>
          <p className="leading-7">{t.agentText}</p>
          <AgentPrompt />
          <p className="text-sm">
            <a href="/setup.md" className={linkClass}>
              {t.agentLink}
            </a>
          </p>
        </DocsSection>

        <DocsSection id="requirements" title={t.requirements}>
          <ul className="ml-6 list-disc [&>li]:mt-2">
            <li>{t.reqReact}</li>
            <li>{t.reqFramework}</li>
            <li>{t.reqTailwind}</li>
            <li>{t.reqTs}</li>
          </ul>
          <p className="text-sm text-muted-foreground">{t.requirementsNote}</p>
        </DocsSection>

        <DocsSection id="add-a-component" title={t.add}>
          <p className="leading-7">{t.addText}</p>
          <InstallCommand packageName="@gooseui/button" />
          <p className="text-sm text-muted-foreground">{t.addNote}</p>
        </DocsSection>

        <DocsSection id="namespace" title={t.namespace}>
          <p className="leading-7">{t.namespaceText}</p>
          <CodeBlock>{`{
  "registries": {
    "@gooseui": "https://gooseui.pro/r/{name}.json"
  }
}`}</CodeBlock>
        </DocsSection>

        <DocsSection id="direct-url" title={t.directUrl}>
          <p className="leading-7">{t.directUrlText}</p>
          <InstallCommand packageName="https://gooseui.pro/r/button.json" />
        </DocsSection>

        <DocsSection id="dependencies" title={t.deps}>
          <p className="leading-7">{t.depsText}</p>
          <p className="leading-7">{t.depsListText}</p>
          <ul className="ml-6 list-disc [&>li]:mt-2">
            {NPM_DEPS.map(({ pkg, items }) => (
              <li key={pkg}>
                <code className="rounded bg-muted px-1.5 py-0.5 text-sm">
                  {pkg}
                </code>
                {": "}
                {items.map(([slug, title], i) => (
                  <span key={slug}>
                    {i > 0 && ", "}
                    <Link
                      href={DEP_HREF[slug] ?? `/docs/components/${slug}`}
                      className={linkClass}
                    >
                      {title}
                    </Link>
                  </span>
                ))}
              </li>
            ))}
          </ul>
        </DocsSection>

        <DocsSection id="project-structure" title={t.structure}>
          <p className="leading-7">{t.structureText}</p>
          <CodeBlock enableHighlight={false}>{`your-project/
├── components/
│   └── ui/
│       ├── button.tsx
│       ├── animated-timer.tsx
│       └── animated-timer.client.tsx
├── lib/
│   └── utils.ts
└── ...`}</CodeBlock>
        </DocsSection>

        <DocsSection id="html-css" title={t.html}>
          <p className="leading-7">{t.htmlText}</p>
          <p className="leading-7">
            <Link href="/docs/frameworks/html-vite" className={linkClass}>
              {t.htmlGuide}
            </Link>
          </p>
          <p className="leading-7">{t.htmlFormats}</p>
          <p className="leading-7">{t.htmlListText}</p>
          <ul className="ml-6 list-disc gap-x-8 sm:columns-2 [&>li]:mt-2 [&>li]:break-inside-avoid">
            {htmlReady(locale).map((item) => (
              <li key={item.href}>
                <Link href={item.href} className={linkClass}>
                  {item.title}
                </Link>
                <span className="text-muted-foreground">
                  {": "}
                  {item.js ? t.htmlWithJs : t.htmlNoJs}
                </span>
              </li>
            ))}
          </ul>
          <p className="leading-7">
            {t.htmlMd}{" "}
            <a href="/docs/components/switch.md" className={linkClass}>
              /docs/components/switch.md
            </a>
            .
          </p>
          <p className="leading-7">{t.htmlModule}</p>
          <InstallCommand packageName="@gooseui/switch-css" />
        </DocsSection>

        <DocsSection id="browser-support" title={t.browsers}>
          <p className="leading-7">{t.browsersText}</p>
          <p className="leading-7">{t.browsersText2}</p>
        </DocsSection>
      </div>
    </DocsPage>
  )
}
