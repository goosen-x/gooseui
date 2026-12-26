import { CalendarOff } from "lucide-react"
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
import { StatusHeadline } from "@/registry/gooseui/ui/status-headline"
import {
  FirstScreenDemo,
  HeadlinePreview,
  LongDemo,
  TonesDemo,
} from "./status-headline-demo"

type Props = { params: Promise<{ locale: string }> }

const h2 = "scroll-m-20 border-b pb-2 text-2xl font-semibold tracking-tight"

const en = {
  title: "Status Headline",
  description: "The answer of a dashboard in one phrase, before any numbers",
  intro:
    "One phrase at the top of a dashboard: all is well, what is wrong, or why it is too early to say. Five tones, each with its own icon and a word for screen readers, so the meaning is clear without color. There is a place for an explanation and one button. Server component, no JavaScript.",
  browserSupport: "Browser Support",
  supportBalance: "Makes the lines of a long title even.",
  supportPretty: "Leaves no single word on the last line of the explanation.",
  preview: "Preview",
  installation: "Installation",
  usage: "Usage",
  examples: "Examples",
  props: "Props",
  screenTitle: "First screen of a dashboard",
  screenText:
    "The headline gives the answer. Attention List shows what is waiting for a person, the most serious first. Three Stat Cards with Sparklines show how the week went.",
  tonesTitle: "Tones",
  tonesText:
    "question asks a person for a decision. pending means that it is too early to say: there is little data yet or a check is still running.",
  longTitle: "Long title and a button",
  longText:
    "The title wraps and the icon stays with its first line. When there is no room beside the text, the button moves under it. The headline looks at its own width, so it works in a narrow column too.",
  ownTitle: "Your own icon, word and level",
  ownText:
    "as sets the level of the heading: h1 for the main phrase of a page, h2 for a section. toneLabel changes the word that screen readers say before the title, an empty string turns it off.",
  own: "The studio is closed on Sunday",
  ownLabel: "Schedule",
  liveTitle: "When the answer changes on an open page",
  liveText:
    'Pass role="status", and screen readers will read the new phrase. Without the role they stay silent.',
  pTone: "Icon, color and word",
  pTitle: "The answer in one phrase",
  pDescription: "Explanation under the title",
  pAs: "Level of the heading",
  pAction: "One button or link, beside the text or under it",
  pIcon: "Your icon instead of the icon of the tone",
  pToneLabel:
    "Word for screen readers before the title. By default Good, Warning, Problem, Question or Waiting",
  pClassName: "Additional CSS classes",
}

const content: Dict<typeof en> = {
  en,
  ru: {
    title: "Status Headline",
    description: "Ответ пульта одной фразой, раньше любых чисел",
    intro:
      "Одна фраза в самом верху пульта: всё хорошо, что не так или почему судить пока рано. Пять тонов, у каждого свой значок и слово для скринридера, поэтому смысл понятен и без цвета. Есть место для пояснения и одной кнопки. Серверный компонент, без JavaScript.",
    browserSupport: "Поддержка браузеров",
    supportBalance: "Делает строки длинного заголовка ровными.",
    supportPretty: "Не оставляет одно слово на последней строке пояснения.",
    preview: "Превью",
    installation: "Установка",
    usage: "Использование",
    examples: "Примеры",
    props: "Пропсы",
    screenTitle: "Первый экран пульта",
    screenText:
      "Заголовок даёт ответ. Attention List показывает, что ждёт человека, самое срочное сверху. Три карточки Stat Card с линиями Sparkline рассказывают, как прошла неделя.",
    tonesTitle: "Тона",
    tonesText:
      "question просит решения у человека. pending говорит, что судить рано: данных мало или проверка ещё идёт.",
    longTitle: "Длинный заголовок и кнопка",
    longText:
      "Заголовок переносится, а значок остаётся у первой строки. Если рядом с текстом нет места, кнопка уходит под него. Компонент смотрит на свою ширину, поэтому работает и в узкой колонке.",
    ownTitle: "Свой значок, слово и уровень",
    ownText:
      "as задаёт уровень заголовка: h1 для главной фразы страницы, h2 для раздела. toneLabel меняет слово, которое скринридер говорит перед заголовком, а пустая строка его убирает.",
    own: "В воскресенье студия закрыта",
    ownLabel: "Расписание",
    liveTitle: "Если ответ меняется на открытой странице",
    liveText:
      'Передайте role="status", и скринридер прочитает новую фразу. Без этой роли он промолчит.',
    pTone: "Значок, цвет и слово",
    pTitle: "Ответ одной фразой",
    pDescription: "Пояснение под заголовком",
    pAs: "Уровень заголовка",
    pAction: "Одна кнопка или ссылка, рядом с текстом или под ним",
    pIcon: "Свой значок вместо значка тона",
    pToneLabel:
      "Слово для скринридера перед заголовком. По умолчанию Good, Warning, Problem, Question или Waiting",
    pClassName: "Дополнительные CSS-классы",
  },
}

export async function generateMetadata({ params }: Props) {
  const { locale } = await params
  const t = content[locale as Locale]
  return pageMetadata({
    locale,
    path: "/docs/components/status-headline",
    title: t.title,
    description: t.description,
  })
}

export default async function StatusHeadlinePage({ params }: Props) {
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
            { featureId: "text-wrap-balance", description: t.supportBalance },
            { featureId: "text-wrap-pretty", description: t.supportPretty },
          ]}
        />

        <div className="space-y-4">
          <h2 id="preview" className={h2}>
            {t.preview}
          </h2>
          <div className="flex justify-center rounded-lg bg-muted/30 px-4 py-12">
            <HeadlinePreview locale={loc} />
          </div>
        </div>

        <div className="space-y-4">
          <h2 id="installation" className={h2}>
            {t.installation}
          </h2>
          <CodeInstall slug="status-headline" />
        </div>

        <div className="space-y-4">
          <h2 id="usage" className={h2}>
            {t.usage}
          </h2>
          <UsageCode
            slug="status-headline"
            react={`import { StatusHeadline } from "@/components/ui/status-headline"

export default function Example() {
  return (
    <StatusHeadline
      tone="success"
      title="All is well, you can close this page"
      description="The last order came five minutes ago."
    />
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
              <h3 className="mb-3 text-lg font-medium">{t.screenTitle}</h3>
              <p className="mb-4 text-sm text-muted-foreground">
                {t.screenText}
              </p>
              <div
                id="first-screen"
                className="rounded-lg bg-muted/30 p-1 sm:p-4"
              >
                <FirstScreenDemo locale={loc} />
              </div>
              <CodeBlock className="mt-4">{`<StatusHeadline
  tone="warning"
  title="The shop works, three things need you today"
  description="Orders are up this week. Everything was checked at 14:20."
  action={<Button size="sm" variant="outline">Check again</Button>}
/>

<AttentionList>
  <AttentionItem
    tone="danger"
    title="Card payments fail on the workbook page"
    description="Four buyers left without paying since 09:10"
    linkLabel="Payments"
    href="/payments"
  />
  …
</AttentionList>

<div className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,12rem),1fr))] gap-4">
  <StatCard
    label="Orders this week"
    value={1284}
    change={12}
    description="vs last week"
    href="/orders"
    chart={<Sparkline label="Orders this week" points={days} />}
  />
  …
</div>`}</CodeBlock>
            </div>

            <div>
              <h3 className="mb-3 text-lg font-medium">{t.tonesTitle}</h3>
              <p className="mb-4 text-sm text-muted-foreground">
                {t.tonesText}
              </p>
              <div className="rounded-lg bg-muted/30 px-4 py-8 sm:px-6">
                <TonesDemo locale={loc} />
              </div>
              <CodeBlock className="mt-4">{`<StatusHeadline tone="success" title="All is well, you can close this page" />
<StatusHeadline tone="warning" title="The certificate of the shop expires on Sunday" />
<StatusHeadline tone="danger" title="The shop has been closed since 14:05" />
<StatusHeadline tone="question" title="Which price goes on the winter course?" />
<StatusHeadline
  tone="pending"
  title="Too early to judge the new checkout"
  description="It needs 200 orders, 64 came so far."
/>`}</CodeBlock>
            </div>

            <div>
              <h3 className="mb-3 text-lg font-medium">{t.longTitle}</h3>
              <p className="mb-4 text-sm text-muted-foreground">{t.longText}</p>
              <div className="rounded-lg bg-muted/30 px-4 py-8 sm:px-6">
                <LongDemo locale={loc} />
              </div>
              <CodeBlock className="mt-4">{`<StatusHeadline
  tone="danger"
  title="Backups of the course videos have not run since Thursday, and the storage will be full in two days"
  description="Delete old recordings or add space, then the copies will start by themselves."
  action={<Button size="sm" variant="outline">Free up space</Button>}
/>`}</CodeBlock>
            </div>

            <div>
              <h3 className="mb-3 text-lg font-medium">{t.ownTitle}</h3>
              <p className="mb-4 text-sm text-muted-foreground">{t.ownText}</p>
              <div className="rounded-lg bg-muted/30 px-4 py-8 sm:px-6">
                <StatusHeadline
                  tone="pending"
                  as="h4"
                  title={t.own}
                  icon={<CalendarOff />}
                  toneLabel={t.ownLabel}
                />
              </div>
              <CodeBlock className="mt-4">{`<StatusHeadline
  as="h1"
  tone="pending"
  icon={<CalendarOff />}
  toneLabel="Schedule"
  title="The studio is closed on Sunday"
/>`}</CodeBlock>
            </div>

            <div>
              <h3 className="mb-3 text-lg font-medium">{t.liveTitle}</h3>
              <p className="mb-4 text-sm text-muted-foreground">{t.liveText}</p>
              <CodeBlock>{`<StatusHeadline role="status" tone={answer.tone} title={answer.title} />`}</CodeBlock>
            </div>
          </div>
        </div>

        <DocsPropsTable
          props={[
            {
              name: "tone",
              type: '"success" | "warning" | "danger" | "question" | "pending"',
              description: t.pTone,
            },
            { name: "title", type: "ReactNode", description: t.pTitle },
            {
              name: "description",
              type: "ReactNode",
              description: t.pDescription,
            },
            {
              name: "as",
              type: '"h1" | "h2" | "h3" | "h4" | "h5" | "h6"',
              default: '"h2"',
              description: t.pAs,
            },
            { name: "action", type: "ReactNode", description: t.pAction },
            { name: "icon", type: "ReactNode", description: t.pIcon },
            { name: "toneLabel", type: "string", description: t.pToneLabel },
            { name: "className", type: "string", description: t.pClassName },
          ]}
        />
      </div>
    </DocsPage>
  )
}
