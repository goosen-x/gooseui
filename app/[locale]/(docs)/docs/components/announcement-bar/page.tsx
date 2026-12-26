import { setRequestLocale } from "next-intl/server"
import { BrowserSupport } from "@/components/docs/browser-support"
import { CodeBlock } from "@/components/docs/code-block"
import { DocsPage } from "@/components/docs/docs-page"
import { DocsPageNav } from "@/components/docs/docs-page-nav"
import { CodeInstall, UsageCode } from "@/components/docs/usage-code"
import type { Dict } from "@/i18n/dict"
import type { Locale } from "@/i18n/routing"
import { pageMetadata } from "@/lib/seo/page-metadata"
import {
  AnnouncementBarHeaderDemo,
  AnnouncementBarLinkDemo,
  AnnouncementBarNoticeDemo,
  AnnouncementBarSaleDemo,
  AnnouncementBarTonesDemo,
} from "./announcement-bar-demo"

type Props = { params: Promise<{ locale: string }> }

const en = {
  description:
    "A strip at the very top of the page for news, sales and service notes",
  intro:
    "A strip at the very top of the page, above any header. It holds one short line and, when you need them, a badge, a countdown, a button and a close button. The bar arrives in the server HTML, so nothing jumps while the page loads. People who closed it do not see it again.",
  browserSupport: "Browser Support",
  supportCollapse:
    "Closes the height smoothly. Without it the bar closes at once.",
  supportContrast:
    "Picks white or black text for the accent color. Without it the text takes --primary-foreground.",
  supportMix:
    "Mixes the darker accent of the light theme and the hover states from tokens.",
  preview: "Preview",
  previewHint:
    "Close the bar, then bring it back with the button. In a narrow window the countdown and the button take the second line.",
  installation: "Installation",
  usage: "Usage",
  usageText:
    "Put the bar first inside body, before the header. It is a server component, only the close button and the countdown run on the client.",
  examples: "Examples",
  linkTitle: "Message with a link",
  linkText:
    "href turns the whole bar into one link with an arrow. Without storageKey there is no close button.",
  noticeTitle: "Quiet notice",
  noticeText:
    'tone="muted" suits service notes. A link inside the text is underlined, it can also be the Link of your framework.',
  headerTitle: "Above a header",
  headerText:
    "Scroll the page inside the frame. When both the bar and the header should stay in place, wrap them in one sticky element: after closing, the header moves up by itself. If only the bar should stay, use sticky.",
  tonesTitle: "Tones and your own color",
  tonesText:
    "accentColor replaces the primary color of the theme. The text turns white or black, whichever is easier to read. In the muted and inverted tones it colors the badge.",
  storageTitle: "How closing is remembered",
  storageText:
    "The choice is saved in localStorage under storageKey. Take a new key for each new announcement, then people who closed the old one will see it. A short script inside the bar runs before the first paint and hides a closed or expired bar, so it never flashes. With a strict CSP allow this script by its hash, the text is always the same.",
  props: "Props",
  propsHeaders: {
    prop: "Prop",
    type: "Type",
    default: "Default",
    description: "Description",
  },
  propDescs: {
    children: "One short line of text, links inside are fine",
    href: "Turns the whole message into a link",
    badge: "Short highlight before the message, such as a discount",
    endsAt:
      "Shows a countdown and hides the bar when time is up. Write the date with a time zone",
    action: "One link or button after the message, the bar styles it",
    dismissible:
      "Shows the close button. Set by itself when storageKey is given",
    storageKey: "localStorage key that remembers the closed bar",
    tone: "Look of the bar",
    accentColor: "Any CSS color instead of the primary color of the theme",
    sticky: "Keeps the bar at the top while the page scrolls",
    labels:
      "Texts: region, close, timeLeft and the short units days, hours, minutes, seconds",
    className: "Additional CSS classes",
  },
  features: "Features",
  featureList: [
    [
      "No jumps",
      "the bar takes its place in the server HTML, a closed one is hidden before the first paint",
    ],
    [
      "Compact on phones",
      "two lines at most: the message is cut with an ellipsis when a countdown or a button follows it",
    ],
    [
      "Calm countdown",
      "digits have a fixed width, screen readers get the time in words and hear no ticking",
    ],
    ["In step", "closing the bar in one tab closes it in the others"],
    [
      "Accessible",
      "a named region, a real link and buttons, visible focus, no motion when the visitor asks for less of it",
    ],
  ],
}

const content: Dict<typeof en> = {
  en,
  ru: {
    description:
      "Полоса в самом верху страницы для новостей, скидок и служебных сообщений",
    intro:
      "Полоса в самом верху страницы, над любым хедером. В ней одна короткая строка, а при необходимости ещё метка, обратный отсчёт, кнопка и крестик. Полоса приходит в HTML с сервера, поэтому при загрузке ничего не прыгает. Кто закрыл её, больше её не увидит.",
    browserSupport: "Поддержка браузеров",
    supportCollapse:
      "Плавно убирает высоту при закрытии. Без этого полоса исчезает сразу.",
    supportContrast:
      "Подбирает белый или чёрный текст к акцентному цвету. Без этого текст берёт --primary-foreground.",
    supportMix:
      "Смешивает из токенов более тёмный акцент светлой темы и цвета при наведении.",
    preview: "Превью",
    previewHint:
      "Закройте полосу, а потом верните её кнопкой. В узком окне отсчёт и кнопка переходят на вторую строку.",
    installation: "Установка",
    usage: "Использование",
    usageText:
      "Поставьте полосу первой внутри body, перед хедером. Это серверный компонент, в браузере работают только крестик и отсчёт.",
    examples: "Примеры",
    linkTitle: "Сообщение со ссылкой",
    linkText:
      "href превращает всю полосу в одну ссылку со стрелкой. Без storageKey крестика нет.",
    noticeTitle: "Спокойное уведомление",
    noticeText:
      'tone="muted" подходит для служебных сообщений. Ссылка внутри текста подчёркнута, это может быть и Link вашего фреймворка.',
    headerTitle: "Над хедером",
    headerText:
      "Прокрутите страницу внутри рамки. Если на месте должны оставаться и полоса, и хедер, оберните их в один sticky-элемент: после закрытия хедер сам поднимется вверх. Если остаться должна только полоса, хватит sticky.",
    tonesTitle: "Тона и свой цвет",
    tonesText:
      "accentColor заменяет основной цвет темы. Текст становится белым или чёрным, смотря что легче читать. В тонах muted и inverted этот цвет получает метка.",
    storageTitle: "Как запоминается закрытие",
    storageText:
      "Выбор хранится в localStorage под ключом storageKey. Для нового объявления берите новый ключ, тогда его увидят и те, кто закрыл прошлое. Короткий скрипт внутри полосы выполняется до первой отрисовки и прячет закрытую или просроченную полосу, поэтому она не мигает. При строгой CSP разрешите этот скрипт по хешу, его текст всегда одинаковый.",
    props: "Пропсы",
    propsHeaders: {
      prop: "Проп",
      type: "Тип",
      default: "По умолчанию",
      description: "Описание",
    },
    propDescs: {
      children: "Одна короткая строка текста, внутри могут быть ссылки",
      href: "Превращает всё сообщение в ссылку",
      badge: "Короткая метка перед сообщением, например размер скидки",
      endsAt:
        "Показывает обратный отсчёт и прячет полосу, когда время вышло. Пишите дату с часовым поясом",
      action: "Одна ссылка или кнопка после сообщения, оформит её сама полоса",
      dismissible:
        "Показывает крестик. Включается сам, если передан storageKey",
      storageKey: "Ключ в localStorage, под которым запоминается закрытие",
      tone: "Вид полосы",
      accentColor: "Любой CSS-цвет вместо основного цвета темы",
      sticky: "Держит полосу наверху при прокрутке",
      labels:
        "Тексты: region, close, timeLeft и короткие единицы days, hours, minutes, seconds",
      className: "Дополнительные CSS-классы",
    },
    features: "Возможности",
    featureList: [
      [
        "Без прыжков",
        "место под полосу есть уже в HTML с сервера, закрытая прячется до первой отрисовки",
      ],
      [
        "Компактно на телефоне",
        "не больше двух строк: если за сообщением идёт отсчёт или кнопка, длинный текст обрезается многоточием",
      ],
      [
        "Спокойный отсчёт",
        "цифры одной ширины, программы чтения с экрана получают время словами и не слышат каждую секунду",
      ],
      ["Все вкладки сразу", "закрыли полосу в одной, закроется и в остальных"],
      [
        "Доступность",
        "именованная область, настоящие ссылка и кнопки, видимый фокус, без движения, если посетитель просит его убрать",
      ],
    ],
  },
}

export async function generateMetadata({ params }: Props) {
  const { locale } = await params
  const t = content[locale as Locale]
  return pageMetadata({
    locale,
    path: "/docs/components/announcement-bar",
    title: "Announcement Bar",
    description: t.description,
  })
}

const h2 = "scroll-m-20 border-b pb-2 text-2xl font-semibold tracking-tight"
const stage = "rounded-lg bg-muted/30 px-1 py-8 sm:px-8"

export default async function AnnouncementBarPage({ params }: Props) {
  const { locale } = await params
  setRequestLocale(locale)
  const t = content[locale as Locale]
  const loc = locale as Locale

  const toc = [
    { id: "browser-support", title: t.browserSupport, level: 2 },
    { id: "preview", title: t.preview, level: 2 },
    { id: "installation", title: t.installation, level: 2 },
    { id: "usage", title: t.usage, level: 2 },
    { id: "examples", title: t.examples, level: 2 },
    { id: "props", title: t.props, level: 2 },
    { id: "features", title: t.features, level: 2 },
  ]

  const rows: [string, string, string, string][] = [
    ["children", "ReactNode", "-", t.propDescs.children],
    ["href", "string", "-", t.propDescs.href],
    ["badge", "ReactNode", "-", t.propDescs.badge],
    ["endsAt", "string | number | Date", "-", t.propDescs.endsAt],
    ["action", "ReactElement", "-", t.propDescs.action],
    ["storageKey", "string", "-", t.propDescs.storageKey],
    ["dismissible", "boolean", "false", t.propDescs.dismissible],
    ["tone", '"accent" | "muted" | "inverted"', '"accent"', t.propDescs.tone],
    ["accentColor", "string", "-", t.propDescs.accentColor],
    ["sticky", "boolean", "false", t.propDescs.sticky],
    ["labels", "Partial<AnnouncementBarLabels>", "-", t.propDescs.labels],
    ["className", "string", "-", t.propDescs.className],
  ]

  return (
    <DocsPage toc={toc}>
      <div className="space-y-8">
        <DocsPageNav title="Announcement Bar" />

        <p className="text-muted-foreground">{t.intro}</p>

        <BrowserSupport
          title={t.browserSupport}
          features={[
            { featureId: "grid-animation", description: t.supportCollapse },
            { featureId: "relative-color", description: t.supportContrast },
            { featureId: "color-mix", description: t.supportMix },
          ]}
        />

        <div className="space-y-4">
          <h2 id="preview" className={h2}>
            {t.preview}
          </h2>
          <p className="text-sm text-muted-foreground">{t.previewHint}</p>
          <div className={stage}>
            <AnnouncementBarSaleDemo locale={loc} />
          </div>
        </div>

        <div className="space-y-4">
          <h2 id="installation" className={h2}>
            {t.installation}
          </h2>
          <CodeInstall slug="announcement-bar" />
        </div>

        <div className="space-y-4">
          <h2 id="usage" className={h2}>
            {t.usage}
          </h2>
          <p className="text-sm text-muted-foreground">{t.usageText}</p>
          <UsageCode
            slug="announcement-bar"
            react={`import { AnnouncementBar } from "@/components/ui/announcement-bar"

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <AnnouncementBar
          badge="−30%"
          endsAt="2027-03-01T00:00:00Z"
          action={<a href="/courses">See courses</a>}
          storageKey="winter-sale"
        >
          Winter sale on all courses
        </AnnouncementBar>
        {children}
      </body>
    </html>
  )
}`}
          />
        </div>

        <div className="space-y-4">
          <h2 id="examples" className={h2}>
            {t.examples}
          </h2>

          <div className="space-y-8">
            <div>
              <h3 className="text-lg font-medium mb-3">{t.linkTitle}</h3>
              <p className="text-sm text-muted-foreground mb-4">{t.linkText}</p>
              <div className={stage}>
                <AnnouncementBarLinkDemo locale={loc} />
              </div>
              <CodeBlock className="mt-4">{`<AnnouncementBar href="/workshops">
  Spring workshops are open for booking
</AnnouncementBar>`}</CodeBlock>
            </div>

            <div>
              <h3 className="text-lg font-medium mb-3">{t.noticeTitle}</h3>
              <p className="text-sm text-muted-foreground mb-4">
                {t.noticeText}
              </p>
              <div className={stage}>
                <AnnouncementBarNoticeDemo locale={loc} />
              </div>
              <CodeBlock className="mt-4">{`<AnnouncementBar tone="muted" storageKey="new-year-hours">
  The studio is closed on New Year's Day. <a href="/schedule">See the schedule</a>
</AnnouncementBar>`}</CodeBlock>
            </div>

            <div>
              <h3 className="text-lg font-medium mb-3">{t.headerTitle}</h3>
              <p className="text-sm text-muted-foreground mb-4">
                {t.headerText}
              </p>
              <div className={stage}>
                <AnnouncementBarHeaderDemo locale={loc} />
              </div>
              <CodeBlock className="mt-4">{`<div className="sticky top-0 z-50">
  <AnnouncementBar
    tone="inverted"
    badge="New"
    href="/ceramics"
    storageKey="evening-ceramics"
  >
    New evening ceramics course starts in February
  </AnnouncementBar>
  <SiteHeader />
</div>`}</CodeBlock>
            </div>

            <div>
              <h3 className="text-lg font-medium mb-3">{t.tonesTitle}</h3>
              <p className="text-sm text-muted-foreground mb-4">
                {t.tonesText}
              </p>
              <div className={stage}>
                <AnnouncementBarTonesDemo locale={loc} />
              </div>
              <CodeBlock className="mt-4">{`<AnnouncementBar>Accent follows the primary color</AnnouncementBar>
<AnnouncementBar tone="muted">Muted is for quiet service notes</AnnouncementBar>
<AnnouncementBar tone="inverted">Inverted stands out from the page</AnnouncementBar>
<AnnouncementBar accentColor="var(--destructive)">Your own accent color</AnnouncementBar>`}</CodeBlock>
            </div>

            <div>
              <h3 className="text-lg font-medium mb-3">{t.storageTitle}</h3>
              <p className="text-sm text-muted-foreground">{t.storageText}</p>
            </div>
          </div>
        </div>

        <div className="space-y-4">
          <h2 id="props" className={h2}>
            {t.props}
          </h2>
          <div className="border rounded-lg overflow-x-auto">
            <table className="w-full text-sm min-w-[500px]">
              <thead className="bg-muted">
                <tr>
                  <th className="text-left p-3 font-medium">
                    {t.propsHeaders.prop}
                  </th>
                  <th className="text-left p-3 font-medium">
                    {t.propsHeaders.type}
                  </th>
                  <th className="text-left p-3 font-medium">
                    {t.propsHeaders.default}
                  </th>
                  <th className="text-left p-3 font-medium">
                    {t.propsHeaders.description}
                  </th>
                </tr>
              </thead>
              <tbody>
                {rows.map(([name, type, def, desc]) => (
                  <tr key={name} className="border-t">
                    <td className="p-3 font-mono text-xs">{name}</td>
                    <td className="p-3 font-mono text-xs">{type}</td>
                    <td className="p-3 font-mono text-xs">{def}</td>
                    <td className="p-3">{desc}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="space-y-4">
          <h2 id="features" className={h2}>
            {t.features}
          </h2>
          <ul className="list-disc list-inside space-y-2 text-muted-foreground">
            {t.featureList.map(([title, text]) => (
              <li key={title}>
                <strong className="text-foreground">{title}</strong>: {text}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </DocsPage>
  )
}
