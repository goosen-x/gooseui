import { setRequestLocale } from "next-intl/server"
import { CodeBlock } from "@/components/docs/code-block"
import { DocsPage } from "@/components/docs/docs-page"
import { DocsPageNav } from "@/components/docs/docs-page-nav"
import { DocsSection } from "@/components/docs/docs-section"
import type { Dict } from "@/i18n/dict"
import { Link } from "@/i18n/navigation"
import type { Locale } from "@/i18n/routing"
import { pageMetadata } from "@/lib/seo/page-metadata"

type Props = { params: Promise<{ locale: string }> }

const linkClass = "cursor-pointer font-medium underline underline-offset-4"

const CREATE = `npm create vite@latest my-site -- --template vanilla
cd my-site
npm install`

const TOKENS = "curl -o src/tokens.css https://gooseui.pro/tokens.css"

const page = (theme: string, main: string) => `<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <link rel="icon" type="image/svg+xml" href="/favicon.svg" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>My site</title>${theme}
    <link rel="stylesheet" href="/src/style.css" />
  </head>
  <body>
    <main>
${main}
    </main>
    <script type="module" src="/src/main.js"></script>
  </body>
</html>`

const THEME_HEAD = `
    <script>
      const saved = localStorage.getItem("theme")
      const system = matchMedia("(prefers-color-scheme: dark)").matches
      document.documentElement.classList.toggle("dark", saved ? saved === "dark" : system)
    </script>`

const INDEX = page("", "      <!-- components go here -->")

const INDEX_DARK = page(
  THEME_HEAD,
  `      <button id="theme" type="button">Switch theme</button>
      <!-- components go here -->`,
)

const BODY_CSS = `body {
  margin: 0;
  background: var(--background);
  color: var(--foreground);
  font-family: system-ui, sans-serif;
  line-height: 1.5;
}

main {
  display: grid;
  gap: 2rem;
  justify-items: start;
  max-width: 40rem;
  margin-inline: auto;
  padding: 2rem 1rem;
}`

const STYLE = `@import "./tokens.css";

${BODY_CSS}`

const STYLE_SWITCH = `@import "./components/switch.css";
@import "./tokens.css";`

const STYLE_TOGGLE = `@import "./components/switch.css";
@import "./components/toggle.css";
@import "./tokens.css";`

const MAIN_TOGGLE = `import "./components/toggle.js"`

const MAIN_DARK = `import "./components/toggle.js"

document.querySelector("#theme")?.addEventListener("click", () => {
  const dark = document.documentElement.classList.toggle("dark")
  localStorage.setItem("theme", dark ? "dark" : "light")
})`

const TREE = `my-site/
├── index.html
└── src/
    ├── main.js
    ├── style.css
    ├── tokens.css
    └── components/
        ├── switch.css
        ├── toggle.css
        └── toggle.js`

const BUILD = `npm run build
npm run preview`

const en = {
  title: "HTML + Vite",
  metaTitle: "GooseUI in plain HTML with Vite",
  description:
    "Add GooseUI components to a plain HTML site built with Vite. No React, no Tailwind",
  checked:
    "Every step was run on a new project with Vite 8.4 and Node.js 24. With another version, check the file names: the Vite template changes from time to time.",
  create: "Create a project",
  createText:
    "Skip this step if you already have a site. Otherwise take the Vite template without a framework:",
  clean:
    "The template comes with a demo page. Delete src/counter.js and src/assets, and empty src/main.js. The next step replaces index.html and src/style.css completely. The old style.css has to go: it defines its own --accent and --border, and GooseUI components would pick up those colors.",
  colors: "Connect the colors",
  colorsText:
    "All components read their colors from the same variables. They are collected in one file with a light and a dark theme. Download it into src:",
  colorsLink: "Or open the file and save it yourself:",
  colorsPage: "Now the page and its styles:",
  first: "Add a component without a script",
  firstText: [
    "Open the page of the ",
    " component. In the Installation section switch Code to HTML and copy two pieces:",
  ],
  firstHtml: "HTML goes into index.html, inside <main>.",
  firstCss: "CSS goes into a new file, src/components/switch.css.",
  firstImport: "Import that file at the top of src/style.css:",
  order:
    "Keep tokens.css last. The CSS of each component starts with a copy of the colors it uses, so that it works on its own. The last import wins, and your colors from tokens.css apply everywhere.",
  run: "Start the site with npm run dev and open the address from the terminal. The switch already works: it is an ordinary checkbox.",
  second: "Add a component with a script",
  secondText: [
    "Some components need a little JavaScript. ",
    " is one of them: there is a third block, JS, next to its HTML and CSS. Save it as src/components/toggle.js and the CSS as src/components/toggle.css. The HTML goes into index.html as before.",
  ],
  secondStyle: "src/style.css now starts like this:",
  secondMain: "And src/main.js loads the script:",
  secondNote:
    "One import per page is enough, even if the page has ten toggles: the script finds all of them. If you add markup later from your own code, attach the handlers to it yourself.",
  tree: "The project now looks like this:",
  brand: "Set your own colors",
  brandText:
    "Change the values in src/tokens.css. The main color is --primary, the focus ring is --ring. Each has two values: one in :root for the light theme and one in .dark for the dark theme.",
  dark: "Dark theme",
  darkText:
    "The dark theme turns on with the dark class on <html>. The short script in <head> sets it before the page is drawn, so there is no white flash. It takes the visitor's choice, and if there is none, the system setting. Update index.html and keep the components you have already pasted:",
  darkMain:
    "The button in src/main.js switches the theme and remembers the choice:",
  build: "Build the site",
  buildText:
    "The first command puts the finished site into dist, the second one opens it locally. Upload the contents of dist to any static hosting.",
  noVite: "Without Vite",
  noViteText:
    "Nothing here depends on Vite. The same index.html and src work on any static server as they are, only move the files from public next to index.html. Opening index.html by double click will not work: browsers block module scripts and absolute paths for local files.",
  notes: "Good to know",
  noteIds:
    "If you paste the same component twice, change id, for and name in the second copy. Otherwise a label will switch the wrong field.",
  noteTs:
    "The vanilla-ts template works the same way. Its entry file is src/main.ts, the component script stays a .js file.",
  noteAi:
    "Copy everything on the component page puts HTML, CSS and JS on the clipboard as one text. It is handy to give to an AI assistant together with a link to this page.",
  all: "List of all components with an HTML version",
}

const content: Dict<typeof en> = {
  en,
  ru: {
    title: "HTML + Vite",
    metaTitle: "GooseUI в обычном HTML с Vite",
    description:
      "Как добавить компоненты GooseUI на сайт из обычного HTML, который собирает Vite. Без React и Tailwind",
    checked:
      "Все шаги пройдены на новом проекте с Vite 8.4 и Node.js 24. В другой версии сверяйте имена файлов: шаблон Vite время от времени меняется.",
    create: "Создать проект",
    createText:
      "Если сайт уже есть, пропустите этот шаг. Если нет, возьмите шаблон Vite без фреймворка:",
    clean:
      "В шаблоне лежит демо-страница. Удалите src/counter.js и папку src/assets, очистите src/main.js. Файлы index.html и src/style.css на следующем шаге заменим целиком. Старый style.css нужно убрать обязательно: в нём заданы свои --accent и --border, и компоненты GooseUI взяли бы эти цвета.",
    colors: "Подключить цвета",
    colorsText:
      "Все компоненты берут цвета из одних и тех же переменных. Они собраны в одном файле, там светлая и тёмная тема. Скачайте его в src:",
    colorsLink: "Или откройте файл и сохраните сами:",
    colorsPage: "Теперь страница и её стили:",
    first: "Добавить компонент без скрипта",
    firstText: [
      "Откройте страницу компонента ",
      ". В разделе «Установка» переключите «Код» на HTML и скопируйте две части:",
    ],
    firstHtml: "HTML вставьте в index.html, внутрь <main>.",
    firstCss: "CSS сохраните в новый файл src/components/switch.css.",
    firstImport: "Подключите этот файл в начале src/style.css:",
    order:
      "Файл tokens.css оставляйте последним. CSS каждого компонента начинается с копии нужных ему цветов, чтобы он работал и отдельно. Побеждает последний импорт, поэтому везде будут ваши цвета из tokens.css.",
    run: "Запустите сайт командой npm run dev и откройте адрес из терминала. Переключатель уже работает: это обычный чекбокс.",
    second: "Добавить компонент со скриптом",
    secondText: [
      "Некоторым компонентам нужно немного JavaScript. Например, ",
      ": рядом с HTML и CSS у него есть третий блок, JS. Сохраните его как src/components/toggle.js, а CSS как src/components/toggle.css. HTML снова вставьте в index.html.",
    ],
    secondStyle: "Начало src/style.css теперь такое:",
    secondMain: "А src/main.js загружает скрипт:",
    secondNote:
      "Одного импорта хватает на всю страницу, даже если кнопок на ней десять: скрипт найдёт все. Если разметку позже добавляет ваш код, обработчики на неё повесьте сами.",
    tree: "Проект теперь выглядит так:",
    brand: "Поставить свои цвета",
    brandText:
      "Поменяйте значения в src/tokens.css. Основной цвет называется --primary, рамка фокуса --ring. У каждого два значения: в :root для светлой темы и в .dark для тёмной.",
    dark: "Тёмная тема",
    darkText:
      "Тёмную тему включает класс dark на <html>. Короткий скрипт в <head> ставит его до отрисовки страницы, поэтому белой вспышки нет. Он берёт выбор посетителя, а если выбора ещё не было, настройку системы. Обновите index.html, вставленные компоненты оставьте на месте:",
    darkMain: "Кнопка в src/main.js переключает тему и запоминает выбор:",
    build: "Собрать сайт",
    buildText:
      "Первая команда складывает готовый сайт в папку dist, вторая открывает его у вас на компьютере. Содержимое dist можно загрузить на любой статический хостинг.",
    noVite: "Без Vite",
    noViteText:
      "От Vite здесь ничего не зависит. Те же index.html и src работают на любом статическом сервере без сборки, только файлы из папки public положите рядом с index.html. Открыть index.html двойным щелчком не получится: для локальных файлов браузер блокирует модули и абсолютные пути.",
    notes: "Полезно знать",
    noteIds:
      "Если вставляете один компонент дважды, поменяйте во второй копии id, for и name. Иначе подпись переключит чужое поле.",
    noteTs:
      "Шаблон vanilla-ts работает так же. Главный файл там src/main.ts, а скрипт компонента остаётся файлом .js.",
    noteAi:
      "Кнопка «Скопировать всё» на странице компонента кладёт в буфер HTML, CSS и JS одним текстом. Его удобно отдать ИИ-помощнику вместе со ссылкой на эту страницу.",
    all: "Список всех компонентов с HTML-версией",
  },
}

export async function generateMetadata({ params }: Props) {
  const { locale } = await params
  const t = content[locale as Locale]
  return pageMetadata({
    locale,
    path: "/docs/frameworks/html-vite",
    title: t.metaTitle,
    description: t.description,
  })
}

export default async function HtmlVitePage({ params }: Props) {
  const { locale } = await params
  setRequestLocale(locale)
  const t = content[locale as Locale]
  const toc = [
    { id: "create", title: t.create, level: 2 },
    { id: "colors", title: t.colors, level: 2 },
    { id: "without-script", title: t.first, level: 2 },
    { id: "with-script", title: t.second, level: 2 },
    { id: "own-colors", title: t.brand, level: 2 },
    { id: "dark-theme", title: t.dark, level: 2 },
    { id: "build", title: t.build, level: 2 },
    { id: "without-vite", title: t.noVite, level: 2 },
    { id: "notes", title: t.notes, level: 2 },
  ]

  return (
    <DocsPage toc={toc}>
      <div className="space-y-8">
        <DocsPageNav title={t.title} />
        <p className="text-lg text-muted-foreground">{t.description}.</p>
        <p className="text-sm text-muted-foreground">{t.checked}</p>

        <DocsSection id="create" title={t.create}>
          <p className="leading-7">{t.createText}</p>
          <CodeBlock language="bash">{CREATE}</CodeBlock>
          <p className="leading-7">{t.clean}</p>
        </DocsSection>

        <DocsSection id="colors" title={t.colors}>
          <p className="leading-7">{t.colorsText}</p>
          <CodeBlock language="bash">{TOKENS}</CodeBlock>
          <p className="leading-7">
            {t.colorsLink}{" "}
            <a href="/tokens.css" className={linkClass}>
              tokens.css
            </a>
            .
          </p>
          <p className="leading-7">{t.colorsPage}</p>
          <CodeBlock language="html" title="index.html">
            {INDEX}
          </CodeBlock>
          <CodeBlock language="css" title="src/style.css">
            {STYLE}
          </CodeBlock>
        </DocsSection>

        <DocsSection id="without-script" title={t.first}>
          <p className="leading-7">
            {t.firstText[0]}
            <Link href="/docs/components/switch" className={linkClass}>
              Switch
            </Link>
            {t.firstText[1]}
          </p>
          <ul className="ml-6 list-disc [&>li]:mt-2">
            <li>{t.firstHtml}</li>
            <li>{t.firstCss}</li>
          </ul>
          <p className="leading-7">{t.firstImport}</p>
          <CodeBlock language="css" title="src/style.css">
            {STYLE_SWITCH}
          </CodeBlock>
          <p className="leading-7">{t.order}</p>
          <p className="leading-7">{t.run}</p>
        </DocsSection>

        <DocsSection id="with-script" title={t.second}>
          <p className="leading-7">
            {t.secondText[0]}
            <Link href="/docs/components/toggle" className={linkClass}>
              Toggle
            </Link>
            {t.secondText[1]}
          </p>
          <p className="leading-7">{t.secondStyle}</p>
          <CodeBlock language="css" title="src/style.css">
            {STYLE_TOGGLE}
          </CodeBlock>
          <p className="leading-7">{t.secondMain}</p>
          <CodeBlock language="js" title="src/main.js">
            {MAIN_TOGGLE}
          </CodeBlock>
          <p className="leading-7">{t.secondNote}</p>
          <p className="leading-7">{t.tree}</p>
          <CodeBlock enableHighlight={false}>{TREE}</CodeBlock>
        </DocsSection>

        <DocsSection id="own-colors" title={t.brand}>
          <p className="leading-7">{t.brandText}</p>
        </DocsSection>

        <DocsSection id="dark-theme" title={t.dark}>
          <p className="leading-7">{t.darkText}</p>
          <CodeBlock language="html" title="index.html">
            {INDEX_DARK}
          </CodeBlock>
          <p className="leading-7">{t.darkMain}</p>
          <CodeBlock language="js" title="src/main.js">
            {MAIN_DARK}
          </CodeBlock>
        </DocsSection>

        <DocsSection id="build" title={t.build}>
          <CodeBlock language="bash">{BUILD}</CodeBlock>
          <p className="leading-7">{t.buildText}</p>
        </DocsSection>

        <DocsSection id="without-vite" title={t.noVite}>
          <p className="leading-7">{t.noViteText}</p>
        </DocsSection>

        <DocsSection id="notes" title={t.notes}>
          <ul className="ml-6 list-disc [&>li]:mt-2">
            <li>{t.noteIds}</li>
            <li>{t.noteTs}</li>
            <li>{t.noteAi}</li>
          </ul>
          <p className="leading-7">
            <Link href="/docs/installation#html-css" className={linkClass}>
              {t.all}
            </Link>
          </p>
        </DocsSection>
      </div>
    </DocsPage>
  )
}
