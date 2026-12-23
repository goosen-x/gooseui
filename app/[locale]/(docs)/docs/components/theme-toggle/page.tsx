import { setRequestLocale } from "next-intl/server"
import { BrowserSupport } from "@/components/docs/browser-support"
import { CodeBlock } from "@/components/docs/code-block"
import { DocsPage } from "@/components/docs/docs-page"
import { DocsPageNav } from "@/components/docs/docs-page-nav"
import { DocsPropsTable } from "@/components/docs/docs-props-table"
import { DocsSection } from "@/components/docs/docs-section"
import { CodeInstall, UsageCode } from "@/components/docs/usage-code"
import { pick } from "@/i18n/dict"
import { pageMetadata } from "@/lib/seo/page-metadata"
import { ThemeToggleDemo, ThemeToggleTransitionDemo } from "./theme-toggle-demo"

type Props = { params: Promise<{ locale: string }> }
const description = {
  en: "Theme Toggle is a button that switches between light and dark themes with a sun and moon animation. The component knows nothing about a theme provider: it takes the current theme in theme and reports a change through onThemeChange. That lets you wire it to next-themes or any store of your own. It is built on Button, the icon size comes from the size prop, and the animation turns off under prefers-reduced-motion. The transition prop adds a page-wide View Transitions API animation of the theme change: fade, scale, slide, circle, wipe, blur or diamond.",
  ru: "Theme Toggle - кнопка переключения светлой и тёмной темы с анимацией солнца и луны. Компонент ничего не знает о провайдере тем: текущую тему он получает в theme, а смену отдаёт в onThemeChange. Поэтому его можно подключить к next-themes или к любому своему хранилищу. Кнопка построена на Button, размер иконки задаётся пропом size, анимация отключается при prefers-reduced-motion. Проп transition добавляет анимацию смены темы на всей странице через View Transitions API: fade, scale, slide, circle, wipe, blur или diamond.",
}

export async function generateMetadata({ params }: Props) {
  const { locale } = await params
  return pageMetadata({
    locale,
    path: "/docs/components/theme-toggle",
    title: "Theme Toggle",
    description: pick(description, locale),
  })
}

export default async function Page({ params }: Props) {
  const { locale } = await params
  setRequestLocale(locale)
  const ru = locale === "ru"
  const labels = {
    light: ru ? "Светлая" : "Light",
    dark: ru ? "Тёмная" : "Dark",
  }
  const sections = [
    ["browser-support", ru ? "Поддержка браузеров" : "Browser Support"],
    ["preview", ru ? "Превью" : "Preview"],
    ["installation", ru ? "Установка" : "Installation"],
    ["usage", ru ? "Использование" : "Usage"],
    ["examples", ru ? "Примеры" : "Examples"],
    ["props", ru ? "Пропсы" : "Props"],
  ]
  const transitionTexts = {
    support: ru
      ? "Анимирует смену темы, когда задан проп transition. Без API или при prefers-reduced-motion тема меняется сразу, без ошибок."
      : "Animates the theme change when the transition prop is set. Without the API or with prefers-reduced-motion the theme changes instantly, with no errors.",
    hint: ru
      ? "Выберите переход и нажмите на кнопку: она переключает настоящую тему сайта."
      : "Pick a transition and press the button: it switches the real site theme.",
    group: ru ? "Переход" : "Transition",
    title: ru ? "Переход при смене темы" : "Theme transition",
    text: ru
      ? 'По умолчанию transition равен "none" и тема меняется мгновенно. Остальные значения запускают View Transition: fade, scale, slide, circle, wipe, blur и diamond. Круг и ромб растут из точки клика, при нажатии с клавиатуры берётся центр кнопки.'
      : 'By default transition is "none" and the theme changes instantly. The other values run a View Transition: fade, scale, slide, circle, wipe, blur and diamond. The circle and the diamond grow from the click point, or from the button center on a keyboard press.',
  }
  return (
    <DocsPage toc={sections.map(([id, title]) => ({ id, title, level: 2 }))}>
      <div className="space-y-8">
        <DocsPageNav title="Theme Toggle" />
        <p className="text-lg text-muted-foreground">
          {pick(description, locale)}
        </p>
        <BrowserSupport
          title={sections[0][1]}
          features={[
            {
              featureId: "view-transitions",
              description: transitionTexts.support,
            },
          ]}
        />
        <DocsSection id="preview" title={sections[1][1]}>
          <p className="text-sm text-muted-foreground">
            {transitionTexts.hint}
          </p>
          <div className="flex justify-center rounded-lg bg-muted/30 px-4 py-12">
            <ThemeToggleTransitionDemo groupLabel={transitionTexts.group} />
          </div>
        </DocsSection>
        <DocsSection id="installation" title={sections[2][1]}>
          <CodeInstall slug="theme-toggle" />
        </DocsSection>
        <DocsSection id="usage" title={sections[3][1]}>
          <UsageCode
            slug="theme-toggle"
            react={`import { useTheme } from "next-themes"
import { ThemeToggle } from "@/components/ui/theme-toggle"

const { resolvedTheme, setTheme } = useTheme()

<ThemeToggle
  theme={resolvedTheme === "dark" ? "dark" : "light"}
  onThemeChange={setTheme}
  transition="circle"
/>`}
          />
        </DocsSection>
        <DocsSection id="examples" title={sections[4][1]}>
          <div className="space-y-6">
            <h3 className="font-medium">{ru ? "Базовый" : "Basic"}</h3>
            <div className="flex justify-center rounded-lg bg-muted/30 px-4 py-12">
              <ThemeToggleDemo />
            </div>
            <CodeBlock>{`const { resolvedTheme, setTheme } = useTheme()
const theme = resolvedTheme === "dark" ? "dark" : "light"

<ThemeToggle theme={theme} onThemeChange={setTheme} />`}</CodeBlock>
            <h3 className="font-medium">{transitionTexts.title}</h3>
            <p className="text-sm text-muted-foreground">
              {transitionTexts.text}
            </p>
            <div className="flex justify-center rounded-lg bg-muted/30 px-4 py-12">
              <ThemeToggleDemo transition="diamond" />
            </div>
            <CodeBlock>{`<ThemeToggle
  theme={theme}
  onThemeChange={setTheme}
  transition="diamond"
  duration={700}
  easing="cubic-bezier(.7,0,.3,1)"
/>`}</CodeBlock>
            <h3 className="font-medium">
              {ru ? "С подписью" : "With a label"}
            </h3>
            <div className="flex justify-center rounded-lg bg-muted/30 px-4 py-12">
              <ThemeToggleDemo withLabel labels={labels} />
            </div>
            <CodeBlock>{`<div className="flex items-center gap-2">
  <ThemeToggle theme={theme} onThemeChange={setTheme} />
  <span className="text-sm">{theme === "dark" ? "Dark" : "Light"}</span>
</div>`}</CodeBlock>
          </div>
        </DocsSection>
        <DocsPropsTable
          props={[
            {
              name: "theme",
              type: '"light" | "dark" | undefined',
              description: ru
                ? "Текущая тема. Можно не передавать до монтирования: тогда иконка берётся из класса .dark на предке, без анимации."
                : "Current theme. You can omit it before mount: the icon then follows the .dark class on an ancestor, with no animation.",
            },
            {
              name: "onThemeChange",
              type: '(theme: "light" | "dark") => void',
              description: ru
                ? "Вызывается по клику с темой, на которую нужно переключиться. Обязательный проп."
                : "Called on click with the theme to switch to. Required.",
            },
            {
              name: "size",
              type: "number",
              default: "24",
              description: ru
                ? "Размер иконки в пикселях."
                : "Icon size in pixels.",
            },
            {
              name: "transition",
              type: '"none" | "fade" | "scale" | "slide" | "circle" | "wipe" | "blur" | "diamond"',
              default: '"none"',
              description: ru
                ? "Как сменяется тема. none переключает мгновенно, остальные значения идут через View Transitions API. Без API или при prefers-reduced-motion тема меняется сразу."
                : "How the theme changes. none switches instantly, the other values use the View Transitions API. Without the API or with prefers-reduced-motion the theme changes instantly.",
            },
            {
              name: "duration",
              type: "number",
              default: "500",
              description: ru
                ? "Длительность перехода в мс. Работает, если transition не none."
                : "Transition duration in ms. Used when transition is not none.",
            },
            {
              name: "easing",
              type: "string",
              default: '"ease-in-out"',
              description: ru
                ? "CSS-функция плавности перехода. Работает, если transition не none."
                : "CSS easing function of the transition. Used when transition is not none.",
            },
            {
              name: "className",
              type: "string",
              description: ru
                ? "Дополнительные CSS-классы. Остальные пропсы Button передаются кнопке."
                : "Additional CSS classes. Other Button props are passed to the button.",
            },
          ]}
        />
      </div>
    </DocsPage>
  )
}
