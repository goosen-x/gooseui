import { setRequestLocale } from "next-intl/server"
import { CodeBlock } from "@/components/docs/code-block"
import { DocsPage } from "@/components/docs/docs-page"
import { DocsPageNav } from "@/components/docs/docs-page-nav"
import { DocsSection } from "@/components/docs/docs-section"
import { InstallCommand } from "@/components/docs/install-command"
import type { Dict } from "@/i18n/dict"
import { Link } from "@/i18n/navigation"
import type { Locale } from "@/i18n/routing"
import { pageMetadata } from "@/lib/seo/page-metadata"
import { Button } from "@/registry/gooseui/ui/button"

type Props = { params: Promise<{ locale: string }> }

const en = {
  metaTitle: "Documentation",
  description:
    "shadcn-compatible components that send as little JavaScript to the browser as possible.",
  navTitle: "Introduction",
  whatIs: "What is GooseUI?",
  whatIsText:
    "GooseUI is a shadcn registry. The shadcn CLI copies a component's source into your project, and from then on the code is yours: no package to update, nothing hidden. Components use the shadcn/ui color tokens, so they live next to shadcn/ui in one project and follow its theme.",
  whatIsText2:
    "The difference is how much JavaScript reaches the browser. Open and closed state lives in native HTML: <details>, <dialog>, the popover attribute, radio inputs read with :has(). Motion is CSS: transitions, @starting-style, scroll-driven animations, View Transitions. A component turns into a client component only when the browser can't do the job without a script.",
  principles: "Principles",
  principleList: [
    "Server components by default. About 40% of the registry ships no JavaScript at all.",
    "No Radix and no Motion. Most components need only React and the cn helper; the few exceptions are listed on the installation page.",
    "Core behaviour relies on Baseline features. Newer CSS is an enhancement with a fallback.",
    "Tailwind CSS v4 and shadcn color tokens, dark theme included.",
    "Keyboard support, visible focus, ARIA states and prefers-reduced-motion in animated components.",
    "Some components also come as plain HTML and CSS, without React.",
  ],
  anatomy: "How a component is built",
  anatomyText:
    "When a component does need JavaScript, it is split in two. The main file stays a server component and renders the whole markup. Next to it sits a small island, a *.client.tsx file, that adds only the behaviour CSS can't handle.",
  anatomyExample:
    "Animated Timer is a good example. The server file renders the clock with all its digits, and the digit roll is a CSS transition. The island is 46 lines: once a second it writes the current time into data attributes and renders nothing itself.",
  noJs: "Without JavaScript",
  noJsText:
    "Since the markup comes from the server, the page is readable before any script loads. Where native HTML holds the state, the component keeps working with JavaScript turned off: the accordion on <details>, the switch on a checkbox, the marquee on CSS animation. Islands only add to what is already on the page.",
  noJsText2:
    "Some things can't be done without a script: a live clock, copying to the clipboard, a signature pad. There the component renders a sensible static state and comes to life when the island loads.",
  speed: "Speed",
  speedText:
    "Less client code means less to download, parse and hydrate, which is what Total Blocking Time and INP in PageSpeed measure. Every item's client JS weight is measured by scripts/measure-js.mjs in the repository.",
  quickStart: "Quick start",
  quickStartText: "Install a component with the shadcn CLI:",
  installation: "Installation",
  components: "Components",
}

const content: Dict<typeof en> = {
  en,
  ru: {
    metaTitle: "Документация",
    description:
      "Компоненты, совместимые с shadcn, которые отправляют в браузер как можно меньше JavaScript.",
    navTitle: "Введение",
    whatIs: "Что такое GooseUI?",
    whatIsText:
      "GooseUI — реестр для shadcn. CLI копирует исходник компонента в ваш проект, и дальше код ваш: нет пакета, который надо обновлять, ничего не спрятано. Компоненты берут цвета из токенов shadcn/ui, поэтому уживаются с ним в одном проекте и подхватывают его тему.",
    whatIsText2:
      "Отличие в том, сколько JavaScript уходит в браузер. Открыто или закрыто, решает нативный HTML: <details>, <dialog>, атрибут popover, радиокнопки и :has(). Анимации на CSS: переходы, @starting-style, scroll-driven animations, View Transitions. Клиентским компонент становится, только когда браузер не справится без скрипта.",
    principles: "Принципы",
    principleList: [
      "По умолчанию серверные компоненты. Около 40% реестра не отправляет в браузер ни строчки JavaScript.",
      "Без Radix и Motion. Большинству компонентов нужны только React и хелпер cn, немногие исключения перечислены на странице установки.",
      "Основное поведение держится на фичах из Baseline. Новый CSS добавляется как улучшение, с запасным вариантом.",
      "Tailwind CSS v4 и цветовые токены shadcn, тёмная тема уже есть.",
      "Клавиатура, видимый фокус, ARIA-состояния и prefers-reduced-motion в анимированных компонентах.",
      "Часть компонентов есть в виде чистых HTML и CSS, без React.",
    ],
    anatomy: "Как устроен компонент",
    anatomyText:
      "Если без JavaScript не обойтись, компонент делится на две части. Основной файл остаётся серверным и рендерит всю разметку. Рядом лежит маленький остров, файл *.client.tsx, и добавляет только то поведение, с которым CSS не справится.",
    anatomyExample:
      "Пример: Animated Timer. Серверный файл рендерит часы со всеми цифрами, прокрутка цифр сделана CSS-переходом. Остров занимает 46 строк: раз в секунду записывает текущее время в data-атрибуты и сам ничего не рендерит.",
    noJs: "Без JavaScript",
    noJsText:
      "Разметка приходит с сервера, поэтому страницу можно читать ещё до загрузки скриптов. Где состояние держит нативный HTML, компонент работает и с выключенным JavaScript: аккордеон на <details>, переключатель на чекбоксе, бегущая строка на CSS-анимации. Острова только добавляют к тому, что уже есть на странице.",
    noJsText2:
      "Кое-что без скрипта не сделать: живые часы, копирование в буфер, поле для подписи. Тогда компонент показывает осмысленное статичное состояние и оживает, когда загрузится остров.",
    speed: "Скорость",
    speedText:
      "Чем меньше клиентского кода, тем меньше браузеру скачивать, разбирать и гидрировать. Именно это PageSpeed меряет в Total Blocking Time и INP. Вес клиентского JS каждого элемента считает скрипт scripts/measure-js.mjs в репозитории.",
    quickStart: "Быстрый старт",
    quickStartText: "Установите компонент через shadcn CLI:",
    installation: "Установка",
    components: "Компоненты",
  },
}

export async function generateMetadata({ params }: Props) {
  const { locale } = await params
  const t = content[locale as Locale]
  return pageMetadata({
    locale,
    path: "/docs",
    title: t.metaTitle,
    description: t.description,
  })
}

export default async function IntroductionPage({ params }: Props) {
  const { locale } = await params
  setRequestLocale(locale)
  const t = content[locale as Locale]
  const toc = [
    { id: "what-is-gooseui", title: t.whatIs, level: 2 },
    { id: "principles", title: t.principles, level: 2 },
    { id: "component-anatomy", title: t.anatomy, level: 2 },
    { id: "without-javascript", title: t.noJs, level: 2 },
    { id: "speed", title: t.speed, level: 2 },
    { id: "quick-start", title: t.quickStart, level: 2 },
  ]

  return (
    <DocsPage toc={toc}>
      <div className="space-y-8">
        <DocsPageNav title={t.navTitle} />
        <p className="text-lg text-muted-foreground">{t.description}</p>

        <DocsSection id="what-is-gooseui" title={t.whatIs}>
          <p className="leading-7">{t.whatIsText}</p>
          <p className="leading-7">{t.whatIsText2}</p>
        </DocsSection>

        <DocsSection id="principles" title={t.principles}>
          <ul className="ml-6 list-disc [&>li]:mt-2">
            {t.principleList.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </DocsSection>

        <DocsSection id="component-anatomy" title={t.anatomy}>
          <p className="leading-7">{t.anatomyText}</p>
          <p className="leading-7">{t.anatomyExample}</p>
          <CodeBlock enableHighlight={false}>{`components/ui/
├── animated-timer.tsx         # server: markup, styles, digit roll
└── animated-timer.client.tsx  # "use client": writes the time once a second`}</CodeBlock>
        </DocsSection>

        <DocsSection id="without-javascript" title={t.noJs}>
          <p className="leading-7">{t.noJsText}</p>
          <p className="leading-7">{t.noJsText2}</p>
        </DocsSection>

        <DocsSection id="speed" title={t.speed}>
          <p className="leading-7">{t.speedText}</p>
        </DocsSection>

        <DocsSection id="quick-start" title={t.quickStart}>
          <p className="leading-7">{t.quickStartText}</p>
          <InstallCommand packageName="@gooseui/button" />
        </DocsSection>

        <div className="flex gap-4">
          <Button asChild>
            <Link href="/docs/installation">{t.installation}</Link>
          </Button>
          <Button variant="outline" asChild>
            <Link href="/docs/components">{t.components}</Link>
          </Button>
        </div>
      </div>
    </DocsPage>
  )
}
