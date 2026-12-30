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
  AttentionLimitDemo,
  AttentionLinkDemo,
  AttentionNarrowDemo,
  AttentionPreview,
} from "./attention-list-demo"

type Props = { params: Promise<{ locale: string }> }

const h2 = "scroll-m-20 border-b pb-2 text-2xl font-semibold tracking-tight"
const stage = "rounded-lg bg-muted/30 px-2 py-8 sm:px-8"

const en = {
  title: "Attention List",
  description: "What needs attention on a dashboard, one row per case",
  intro:
    "A list of cases that wait for a person. Each row says what happened, what it leads to and where to go. The whole row is one link, and screen readers name it by the tone and the title. A row can have a button in place of the link. Three tones, each with its own icon and word. A list without rows draws nothing. Server component, no JavaScript.",
  browserSupport: "Browser Support",
  supportContainer:
    "Hides the word before the arrow when the list is narrow. The list looks at its own width.",
  supportDetails: "Folds the rest of a long list without JavaScript.",
  preview: "Preview",
  installation: "Installation",
  usage: "Usage",
  examples: "Examples",
  linkTitle: "Link, button or only text",
  linkText:
    "href makes the whole row a link. For the Link of your framework use asChild and put the title inside it. The link covers the row, so nothing else in it can be clicked. A row that needs a button takes action and no link. Without a link there is no arrow, and the row does not change under the mouse.",
  limitTitle: "Long list",
  limitText:
    "limit keeps the first rows in sight and folds the rest, so put the most serious first. A row that draws nothing is counted too, so leave out what is fine before you pass the rows. moreLabel and lessLabel change the text of the button.",
  narrowTitle: "Narrow column",
  narrowText:
    "Titles wrap and stay whole. The word before the arrow leaves, the arrow stays. A button moves under the text.",
  props: "Props",
  pLimit: "How many rows are in sight, the rest opens with a click",
  pMore: "Text of the button that opens the rest",
  pLess: "Text of the same button when the rest is open",
  pTone: "Icon, color and word of the row",
  pTitle: "What happened",
  pDescription: "What it leads to or what to do",
  pHref: "Makes the whole row a link",
  pAsChild: "The child is your own link with the title inside",
  pLinkLabel: "Where the link goes, a word before the arrow",
  pAction: "A button for a row without a link",
  pToneLabel:
    "Word for screen readers before the title. By default Urgent, Warning or Question, an empty string turns it off",
}

const content: Dict<typeof en> = {
  en,
  ru: {
    title: "Attention List",
    description: "Что требует внимания на пульте, по строке на дело",
    intro:
      "Список дел, которые ждут человека. В каждой строке видно, что случилось, чем это грозит и куда идти. Вся строка работает как одна ссылка, и скринридер называет её по тону и заголовку. Вместо ссылки в строке может быть кнопка. Три тона, у каждого свой значок и слово. Пустой список ничего не рисует. Серверный компонент, без JavaScript.",
    browserSupport: "Поддержка браузеров",
    supportContainer:
      "Прячет слово перед стрелкой, когда список узкий. Список смотрит на свою ширину.",
    supportDetails: "Сворачивает остаток длинного списка без JavaScript.",
    preview: "Превью",
    installation: "Установка",
    usage: "Использование",
    examples: "Примеры",
    linkTitle: "Ссылка, кнопка или просто текст",
    linkText:
      "href превращает всю строку в ссылку. Для Link вашего фреймворка возьмите asChild и положите заголовок внутрь ссылки. Ссылка накрывает строку целиком, поэтому нажать в ней на что-то ещё нельзя. Если нужна кнопка, передайте её в action и обойдитесь без ссылки. У строки без ссылки нет стрелки, и при наведении она не меняется.",
    limitTitle: "Длинный список",
    limitText:
      "limit оставляет на виду первые строки и сворачивает остальные, поэтому самое срочное ставьте сверху. Строка, которая ничего не нарисовала, тоже попадает в счёт, так что всё исправное уберите из данных заранее. moreLabel и lessLabel меняют подпись кнопки.",
    narrowTitle: "Узкая колонка",
    narrowText:
      "Заголовки переносятся и видны целиком. Слово перед стрелкой пропадает, стрелка остаётся. Кнопка уходит под текст.",
    props: "Пропсы",
    pLimit: "Сколько строк на виду, остальные открываются по нажатию",
    pMore: "Подпись кнопки, которая открывает остальные строки",
    pLess: "Подпись той же кнопки, когда всё открыто",
    pTone: "Значок, цвет и слово строки",
    pTitle: "Что случилось",
    pDescription: "Чем это грозит или что сделать",
    pHref: "Превращает всю строку в ссылку",
    pAsChild: "Внутри лежит ваша ссылка с заголовком",
    pLinkLabel: "Куда ведёт ссылка, слово перед стрелкой",
    pAction: "Кнопка для строки без ссылки",
    pToneLabel:
      "Слово для скринридера перед заголовком. По умолчанию Urgent, Warning или Question, пустая строка его убирает",
  },
}

export async function generateMetadata({ params }: Props) {
  const { locale } = await params
  const t = content[locale as Locale]
  return pageMetadata({
    locale,
    path: "/docs/components/attention-list",
    title: t.title,
    description: t.description,
  })
}

export default async function AttentionListPage({ params }: Props) {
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
            { featureId: "container-queries", description: t.supportContainer },
            { featureId: "details", description: t.supportDetails },
          ]}
        />

        <div className="space-y-4">
          <h2 id="preview" className={h2}>
            {t.preview}
          </h2>
          <div className={stage}>
            <AttentionPreview locale={loc} />
          </div>
        </div>

        <div className="space-y-4">
          <h2 id="installation" className={h2}>
            {t.installation}
          </h2>
          <CodeInstall slug="attention-list" />
        </div>

        <div className="space-y-4">
          <h2 id="usage" className={h2}>
            {t.usage}
          </h2>
          <UsageCode
            slug="attention-list"
            react={`import { AttentionItem, AttentionList } from "@/components/ui/attention-list"

export default function Example() {
  return (
    <AttentionList>
      <AttentionItem
        tone="danger"
        title="The newsletter did not go out"
        description="1,200 readers have been waiting since 10:00"
        linkLabel="Newsletter"
        href="/newsletter"
      />
      <AttentionItem
        tone="warning"
        title="The ceramics workshop is running out of clay"
        description="What is left will do for two lessons"
        linkLabel="Supplies"
        href="/supplies"
      />
    </AttentionList>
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
              <h3 className="mb-3 text-lg font-medium">{t.linkTitle}</h3>
              <p className="mb-4 text-sm text-muted-foreground">{t.linkText}</p>
              <div className={stage}>
                <AttentionLinkDemo locale={loc} />
              </div>
              <CodeBlock className="mt-4">{`<AttentionList>
  <AttentionItem
    tone="warning"
    description="What is left will do for two lessons"
    linkLabel="Supplies"
    asChild
  >
    <Link href="/supplies">The ceramics workshop is running out of clay</Link>
  </AttentionItem>
  <AttentionItem
    tone="warning"
    title="The export of orders stopped halfway"
    description="The connection broke at 14:20"
    action={<Button size="sm" variant="outline">Try again</Button>}
  />
  <AttentionItem
    tone="warning"
    title="Payments are closed for an update until 15:00"
    description="They will open by themselves"
  />
</AttentionList>`}</CodeBlock>
            </div>

            <div>
              <h3 className="mb-3 text-lg font-medium">{t.limitTitle}</h3>
              <p className="mb-4 text-sm text-muted-foreground">
                {t.limitText}
              </p>
              <div className={stage}>
                <AttentionLimitDemo locale={loc} />
              </div>
              <CodeBlock className="mt-4">{`<AttentionList
  limit={2}
  moreLabel={(count) => \`Show \${count} more\`}
  lessLabel="Show less"
>
  {cases.map((item) => (
    <AttentionItem key={item.id} {...item} />
  ))}
</AttentionList>`}</CodeBlock>
            </div>

            <div>
              <h3 className="mb-3 text-lg font-medium">{t.narrowTitle}</h3>
              <p className="mb-4 text-sm text-muted-foreground">
                {t.narrowText}
              </p>
              <div className={stage}>
                <AttentionNarrowDemo locale={loc} />
              </div>
            </div>
          </div>
        </div>

        <DocsPropsTable
          props={[
            {
              name: "AttentionList: limit",
              type: "number",
              description: t.pLimit,
            },
            {
              name: "AttentionList: moreLabel",
              type: "(count: number) => ReactNode",
              default: '"Show N more"',
              description: t.pMore,
            },
            {
              name: "AttentionList: lessLabel",
              type: "ReactNode",
              default: '"Show less"',
              description: t.pLess,
            },
            {
              name: "AttentionItem: tone",
              type: '"danger" | "warning" | "question"',
              default: '"warning"',
              description: t.pTone,
            },
            {
              name: "AttentionItem: title",
              type: "ReactNode",
              description: t.pTitle,
            },
            {
              name: "AttentionItem: description",
              type: "ReactNode",
              description: t.pDescription,
            },
            {
              name: "AttentionItem: href",
              type: "string",
              description: t.pHref,
            },
            {
              name: "AttentionItem: asChild",
              type: "boolean",
              default: "false",
              description: t.pAsChild,
            },
            {
              name: "AttentionItem: linkLabel",
              type: "ReactNode",
              description: t.pLinkLabel,
            },
            {
              name: "AttentionItem: action",
              type: "ReactNode",
              description: t.pAction,
            },
            {
              name: "AttentionItem: toneLabel",
              type: "string",
              description: t.pToneLabel,
            },
          ]}
        />
      </div>
    </DocsPage>
  )
}
