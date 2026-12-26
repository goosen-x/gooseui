import { setRequestLocale } from "next-intl/server"
import { BrowserSupport } from "@/components/docs/browser-support"
import { CodeBlock } from "@/components/docs/code-block"
import { DocsPage } from "@/components/docs/docs-page"
import { DocsPageNav } from "@/components/docs/docs-page-nav"
import { DocsPropsTable } from "@/components/docs/docs-props-table"
import { CodeInstall, UsageCode } from "@/components/docs/usage-code"
import type { Dict } from "@/i18n/dict"
import type { Locale } from "@/i18n/routing"
import { pageMetadata } from "@/lib/seo/page-metadata"
import {
  GoodWhenDemo,
  LinkDemo,
  StatesDemo,
  StatPreview,
} from "./stat-card-demo"

type Props = { params: Promise<{ locale: string }> }

const h2 = "scroll-m-20 border-b pb-2 text-2xl font-semibold tracking-tight"
const stage = "rounded-lg bg-muted/30 px-4 py-8 sm:px-8"

const en = {
  title: "Stat Card",
  description: "One number of a dashboard, its change and a small chart",
  intro:
    "A card for one number: what it is, how much, how it changed and a small chart if you like. The sign and the arrow always show the direction, color only adds whether it is good. Loading, a missing number and zero look different. Server component, no JavaScript.",
  browserSupport: "Browser Support",
  supportMix: "Tints a linked card under the mouse.",
  supportContainer: "Makes a long number smaller in a narrow card.",
  preview: "Preview",
  installation: "Installation",
  usage: "Usage",
  usageText:
    "A number in value is written for the locale. Anything else is shown as is, so money, time and units come from your own Intl.NumberFormat. A long number stays on one line and gets smaller in a narrow card.",
  examples: "Examples",
  goodTitle: "Which way is good",
  goodText:
    'For orders it is up, for refunds it is down: goodWhen="down". Changes under 10% stay grey, quiet moves this limit. goodWhen="none" never adds color. A ready text shows its direction by the first character.',
  statesTitle: "Loading, no data and zero",
  statesText:
    "While the number loads, pass change, description and chart as usual: the card keeps its height and nothing jumps. If the change is not known yet, pass any number, it only holds the place. A card without a value says so, and description explains why. Zero is a number like any other. Press the button to see the first card load.",
  linkTitle: "Card as a link",
  linkText:
    "With href or asChild the whole card leads to the place the number comes from, and nothing else in it can be clicked. Only a chart that takes focus, such as Sparkline, keeps its own taps and arrow keys: a click on the line shows a number, a click anywhere else opens the page.",
  props: "Props",
  pLabel: "What the number is",
  pValue: "The number. Without it the card shows that there is no data",
  pChange: "Percent, or a ready text such as +3 orders",
  pGoodWhen: "Which way is good. none keeps the change grey",
  pQuiet: "Changes under this many percent stay grey",
  pDescription: "What the change is compared with, or why there is no number",
  pChart: "Place for a small chart",
  pHref: "Makes the whole card a link",
  pAsChild: "The child is your own link with the label inside",
  pState: "Without a value the card becomes missing by itself",
  pLocale: "Locale for the number and the percent",
  pLabels: "Texts: loading for screen readers and missing",
  pClassName: "Additional CSS classes",
}

const content: Dict<typeof en> = {
  en,
  ru: {
    title: "Stat Card",
    description: "Одно число пульта, его изменение и маленький график",
    intro:
      "Карточка для одного числа: что это, сколько, как изменилось и, если нужно, маленький график. Знак и стрелка всегда показывают направление, а цвет подсказывает, хорошо ли это. Загрузка, пропавшее число и ноль выглядят по-разному. Серверный компонент, без JavaScript.",
    browserSupport: "Поддержка браузеров",
    supportMix: "Подсвечивает карточку-ссылку при наведении.",
    supportContainer: "Уменьшает длинное число в узкой карточке.",
    preview: "Превью",
    installation: "Установка",
    usage: "Использование",
    usageText:
      "Число в value форматируется под locale. Всё остальное выводится как есть, поэтому деньги, время и единицы берите из своего Intl.NumberFormat. Длинное число остаётся в одной строке и уменьшается в узкой карточке.",
    examples: "Примеры",
    goodTitle: "Что считать хорошим",
    goodText:
      'Заказам хорошо расти, а возвратам падать: goodWhen="down". Изменения меньше 10% остаются серыми, этот порог двигает quiet. С goodWhen="none" цвета нет никогда. Готовая строка показывает направление по первому знаку.',
    statesTitle: "Загрузка, нет данных и ноль",
    statesText:
      "Пока число загружается, передавайте change, description и chart как обычно: карточка сохранит высоту, и ничего не прыгнет. Если изменение ещё неизвестно, передайте любое число, оно только держит место. Без value карточка так и скажет, что данных нет, а description объяснит почему. Ноль выводится как любое число. Нажмите кнопку, чтобы увидеть загрузку первой карточки.",
    linkTitle: "Карточка-ссылка",
    linkText:
      "С href или asChild вся карточка ведёт туда, откуда взялось число, и нажать в ней на что-то ещё нельзя. Свои касания и стрелки остаются только у графика, который принимает фокус, например у Sparkline: нажатие на линию показывает число, а нажатие в любом другом месте открывает страницу.",
    props: "Пропсы",
    pLabel: "Что это за число",
    pValue: "Само число. Без него карточка покажет, что данных нет",
    pChange: "Проценты или готовая строка, например +3 заказа",
    pGoodWhen: "Куда меняться хорошо. С none изменение всегда серое",
    pQuiet: "Изменения меньше этого числа процентов остаются серыми",
    pDescription: "С чем сравниваем или почему числа нет",
    pChart: "Место для маленького графика",
    pHref: "Превращает всю карточку в ссылку",
    pAsChild: "Внутри лежит ваша ссылка с названием числа",
    pState: "Без value карточка сама становится missing",
    pLocale: "Локаль для числа и процентов",
    pLabels: "Тексты: loading для скринридера и missing",
    pClassName: "Дополнительные CSS-классы",
  },
}

export async function generateMetadata({ params }: Props) {
  const { locale } = await params
  const t = content[locale as Locale]
  return pageMetadata({
    locale,
    path: "/docs/components/stat-card",
    title: t.title,
    description: t.description,
  })
}

export default async function StatCardPage({ params }: Props) {
  const { locale } = await params
  setRequestLocale(locale)
  const loc = locale as Locale
  const t = content[loc]

  const toc = [
    { id: "browser-support", title: t.browserSupport, level: 2 },
    { id: "preview", title: t.preview, level: 2 },
    { id: "installation", title: t.installation, level: 2 },
    { id: "usage", title: t.usage, level: 2 },
    { id: "examples", title: t.examples, level: 2 },
    { id: "props", title: t.props, level: 2 },
  ]

  return (
    <DocsPage toc={toc}>
      <div className="space-y-8">
        <DocsPageNav title={t.title} />

        <p className="text-muted-foreground">{t.intro}</p>

        <BrowserSupport
          title={t.browserSupport}
          features={[
            { featureId: "color-mix", description: t.supportMix },
            { featureId: "container-queries", description: t.supportContainer },
          ]}
        />

        <div className="space-y-4">
          <h2 id="preview" className={h2}>
            {t.preview}
          </h2>
          <div className="flex justify-center rounded-lg bg-muted/30 px-4 py-12">
            <StatPreview locale={loc} />
          </div>
        </div>

        <div className="space-y-4">
          <h2 id="installation" className={h2}>
            {t.installation}
          </h2>
          <CodeInstall slug="stat-card" />
        </div>

        <div className="space-y-4">
          <h2 id="usage" className={h2}>
            {t.usage}
          </h2>
          <p className="text-sm text-muted-foreground">{t.usageText}</p>
          <UsageCode
            slug="stat-card"
            react={`import { StatCard } from "@/components/ui/stat-card"

const money = new Intl.NumberFormat("en", { style: "currency", currency: "USD" })

export default function Example() {
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <StatCard label="Orders this week" value={1284} change={12} description="vs last week" />
      <StatCard label="Average order" value={money.format(48.5)} change={-2} description="vs last week" />
    </div>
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
              <h3 className="mb-3 text-lg font-medium">{t.goodTitle}</h3>
              <p className="mb-4 text-sm text-muted-foreground">{t.goodText}</p>
              <div className={stage}>
                <GoodWhenDemo locale={loc} />
              </div>
              <CodeBlock className="mt-4">{`<StatCard label="Orders this week" value={1284} change={12} description="vs last week" />
<StatCard label="Refunds" value={9} change={50} goodWhen="down" description="vs last week" />
<StatCard label="Visits" value={8420} change={-3.4} description="vs last week" />
<StatCard label="Seats taken" value="31 of 40" change="+4 seats" description="since Monday" />`}</CodeBlock>
            </div>

            <div>
              <h3 className="mb-3 text-lg font-medium">{t.statesTitle}</h3>
              <p className="mb-4 text-sm text-muted-foreground">
                {t.statesText}
              </p>
              <div className={stage}>
                <StatesDemo locale={loc} />
              </div>
              <CodeBlock className="mt-4">{`<StatCard
  state={data ? "ready" : "loading"}
  label="Orders this week"
  value={data?.orders}
  change={data ? data.change : 10}
  description="vs last week"
/>
<StatCard label="Bank payments" value={null} description="The report comes at 18:00" />
<StatCard label="Refunds today" value={0} description="there were 2 yesterday" />`}</CodeBlock>
            </div>

            <div>
              <h3 className="mb-3 text-lg font-medium">{t.linkTitle}</h3>
              <p className="mb-4 text-sm text-muted-foreground">{t.linkText}</p>
              <div className={stage}>
                <LinkDemo locale={loc} />
              </div>
              <CodeBlock className="mt-4">{`<StatCard
  label="Orders this week"
  value={1284}
  change={12}
  description="vs last week"
  href="/orders"
  chart={<Sparkline label="Orders this week" points={days} />}
/>

<StatCard value="31 of 40" change="+4 seats" description="since Monday" asChild>
  <Link href="/seats">Seats taken</Link>
</StatCard>`}</CodeBlock>
            </div>
          </div>
        </div>

        <DocsPropsTable
          props={[
            { name: "label", type: "ReactNode", description: t.pLabel },
            { name: "value", type: "ReactNode", description: t.pValue },
            {
              name: "change",
              type: "number | string",
              description: t.pChange,
            },
            {
              name: "goodWhen",
              type: '"up" | "down" | "none"',
              default: '"up"',
              description: t.pGoodWhen,
            },
            {
              name: "quiet",
              type: "number",
              default: "10",
              description: t.pQuiet,
            },
            {
              name: "description",
              type: "ReactNode",
              description: t.pDescription,
            },
            { name: "chart", type: "ReactNode", description: t.pChart },
            { name: "href", type: "string", description: t.pHref },
            {
              name: "asChild",
              type: "boolean",
              default: "false",
              description: t.pAsChild,
            },
            {
              name: "state",
              type: '"ready" | "loading" | "missing"',
              default: '"ready"',
              description: t.pState,
            },
            {
              name: "locale",
              type: "string",
              default: '"en"',
              description: t.pLocale,
            },
            {
              name: "labels",
              type: "Partial<StatCardLabels>",
              default: '{ loading: "Loading", missing: "No data" }',
              description: t.pLabels,
            },
            { name: "className", type: "string", description: t.pClassName },
          ]}
        />
      </div>
    </DocsPage>
  )
}
