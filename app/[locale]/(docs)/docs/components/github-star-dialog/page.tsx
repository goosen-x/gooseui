import { setRequestLocale } from "next-intl/server"
import { BrowserSupport } from "@/components/docs/browser-support"
import { CodeBlock } from "@/components/docs/code-block"
import { DocsPage } from "@/components/docs/docs-page"
import { DocsPageNav } from "@/components/docs/docs-page-nav"
import { DocsPreview } from "@/components/docs/docs-preview"
import { DocsPropsTable } from "@/components/docs/docs-props-table"
import { DocsSection } from "@/components/docs/docs-section"
import { CodeInstall, UsageCode } from "@/components/docs/usage-code"
import type { Dict } from "@/i18n/dict"
import type { Locale } from "@/i18n/routing"
import { pageMetadata } from "@/lib/seo/page-metadata"
import {
  GitHubStarDialogDemo,
  GitHubStarDialogGoalDemo,
  GitHubStarDialogLiveDemo,
} from "./github-star-dialog-demo"

const en = {
  browserSupport: "Browser Support",
  featDialog: "Displays the modal dialog",
  featStartingStyle: "Animates the entry",
  featTransitionBehavior: "Animates closing",
  featHas: "Locks page scrolling while open",
  featBackdrop: "Dims and blurs the page behind",
  featMasks: "Cuts the aurora into a dot grid",
  featBlend: "Blends the film grain",
  featColorMix: "Tints the counter glow with the theme color",
  featTextWrap: "Improves text wrapping",
  description:
    "Modal asking to star the repository: aurora dot background, a counter that ticks up and a star burst on click",
  intro:
    "Modal asking to star your open source project. A big counter ticks up to the current star count over an aurora of glowing dots, the title offers the next place (“Be the 34th”), and the GitHub button bursts into stars. It is a native <dialog>: the browser handles the focus trap, Escape and the top layer. The aurora is pure CSS (blurred blobs under a dot-grid mask plus film grain), inspired by Aurora Dots and Film Grain from Glint UI. JavaScript fetches the star count, ticks the counter, opens the dialog on a trigger or a timer and remembers the choice in localStorage.",
  preview: "Preview",
  previewHint: "Click the button to open the dialog.",
  installation: "Installation",
  usage: "Usage",
  examples: "Examples",
  props: "Props",
  features: "Features",
  goal: "Goal",
  goalText:
    "Pass goal to show a slim progress bar under the counter. Its label is goalText.",
  translation: "Translation",
  translationText:
    "Every text is a prop. Titles, the badge and the description accept functions that get the number and its formatted form, so you can handle plurals and ordinals in any language. locale formats the numbers.",
  autoOpen: "Auto-open",
  autoOpenText:
    "The dialog opens once, 20 seconds after the page loads. If the user dismisses it or clicks the GitHub button, it will not open on its own again.",
  liveStarCount: "Live star count",
  liveStarCountText:
    "Without initialStars the count is fetched from the GitHub API. Unauthenticated requests are limited to 60 per hour per IP, so in production pass a cached value from the server.",
  controlledMode: "Controlled mode",
  pOwner: "Repository owner on GitHub",
  pRepo: "Repository name on GitHub",
  pGoal: "Star goal. When set, a progress bar toward it appears",
  pInitialStars: "Star count to use instead of a GitHub request",
  pLocale: "Locale for number formatting",
  pTitle:
    "Dialog title. A function gets the next number and its formatted form",
  pDescription:
    "Text below the title. A function gets the next number and its formatted form",
  pBadge:
    "Pill under the counter. A function gets the star count and its formatted form. null hides it",
  pThanks: "Title after the GitHub button is clicked",
  pGoalText:
    "Label next to the progress bar. Gets the stars left and the formatted goal",
  pProgressLabel: "Accessible name of the progress bar",
  pCloseLabel: "Accessible name of the close button",
  pDismiss: "Secondary button text",
  pCta: "Primary button text",
  pTrigger: "Element that opens the dialog. It receives an onClick handler",
  pOpen: "Controlled open state",
  pOnOpenChange: "Open state change handler",
  pDefaultOpen: "Open automatically on mount",
  pDelay: "Delay before auto-open, ms",
  pStorageKey: "localStorage key. After dismissal or a star, auto-open stops",
  pOnStar: "Called when the GitHub button is clicked",
  pClassName: "Additional classes for the dialog",
  f1: "Aurora of glowing dots and film grain in pure CSS, no WebGL",
  f2: "Counter ticks up to the live star count from the GitHub API",
  f3: "“Be the Nth” title with correct ordinals, star burst on click",
  f4: "Every text is a prop, with functions for plurals and ordinals",
  f5: "Auto-open with a delay and dismissal remembered via localStorage",
  f6: "Native <dialog>: focus trap, close on Escape and backdrop click",
  f7: "Respects prefers-reduced-motion: the aurora and the counter stand still",
}

const content: Dict<typeof en> = {
  en,
  ru: {
    browserSupport: "Поддержка браузеров",
    featDialog: "Показывает модальное окно",
    featStartingStyle: "Анимирует появление",
    featTransitionBehavior: "Анимирует закрытие",
    featHas: "Блокирует прокрутку страницы при открытии",
    featBackdrop: "Затемняет и размывает страницу позади",
    featMasks: "Нарезает сияние на сетку точек",
    featBlend: "Смешивает зерно плёнки с фоном",
    featColorMix: "Красит свечение счётчика в цвет темы",
    featTextWrap: "Улучшает перенос текста",
    description:
      "Модальное окно с просьбой поставить звезду репозиторию: фон из светящихся точек, дотикивающий счётчик и звёздный салют по клику",
    intro:
      "Модальное окно с просьбой поставить звезду вашему проекту с открытым кодом. Крупный счётчик дотикивает до текущего числа звёзд поверх сияния из светящихся точек, заголовок предлагает следующее место («Станьте 34-м»), а кнопка GitHub рассыпается звёздами. Это нативный <dialog>: ловушку фокуса, Escape и верхний слой даёт браузер. Сияние сделано на чистом CSS (размытые пятна под маской-сеткой точек и зерно плёнки), по мотивам Aurora Dots и Film Grain из Glint UI. JavaScript загружает число звёзд, ведёт счётчик, открывает окно по триггеру или таймеру и запоминает выбор в localStorage.",
    preview: "Превью",
    previewHint: "Нажмите на кнопку, чтобы открыть диалог.",
    installation: "Установка",
    usage: "Использование",
    examples: "Примеры",
    props: "Пропсы",
    features: "Возможности",
    goal: "Цель",
    goalText:
      "Передайте goal, и под счётчиком появится тонкий прогресс-бар. Подпись к нему задаёт goalText.",
    translation: "Перевод",
    translationText:
      "Каждый текст задаётся пропсом. Заголовок, плашка и описание принимают функции, которые получают число и его отформатированный вид, так что склонения и порядковые числа решаются на любом языке. locale форматирует числа.",
    autoOpen: "Автооткрытие",
    autoOpenText:
      "Диалог открывается один раз, через 20 секунд после загрузки страницы. Если пользователь закрыл его или нажал кнопку GitHub, сам он больше не откроется.",
    liveStarCount: "Актуальное число звёзд",
    liveStarCountText:
      "Без initialStars число берётся из GitHub API. Запросы без авторизации ограничены 60 в час на IP, поэтому в продакшене передавайте кешированное значение с сервера.",
    controlledMode: "Управляемый режим",
    pOwner: "Владелец репозитория на GitHub",
    pRepo: "Название репозитория на GitHub",
    pGoal: "Цель по звёздам. Если задана, появляется прогресс-бар",
    pInitialStars: "Число звёзд вместо запроса к GitHub",
    pLocale: "Локаль для форматирования чисел",
    pTitle:
      "Заголовок. Функция получает следующий номер и его отформатированный вид",
    pDescription:
      "Текст под заголовком. Функция получает следующий номер и его отформатированный вид",
    pBadge:
      "Плашка под счётчиком. Функция получает число звёзд и его отформатированный вид. null скрывает",
    pThanks: "Заголовок после нажатия кнопки GitHub",
    pGoalText:
      "Подпись у прогресс-бара. Получает остаток до цели и отформатированную цель",
    pProgressLabel: "Доступное имя прогресс-бара",
    pCloseLabel: "Доступное имя кнопки закрытия",
    pDismiss: "Текст второстепенной кнопки",
    pCta: "Текст основной кнопки",
    pTrigger:
      "Элемент, который открывает диалог. Ему добавляется обработчик onClick",
    pOpen: "Управляемое состояние открытия",
    pOnOpenChange: "Обработчик изменения состояния открытия",
    pDefaultOpen: "Открыть автоматически при монтировании",
    pDelay: "Задержка перед автооткрытием, мс",
    pStorageKey:
      "Ключ localStorage. После закрытия или звезды автооткрытие прекращается",
    pOnStar: "Вызывается при клике на кнопку GitHub",
    pClassName: "Дополнительные классы для диалога",
    f1: "Сияние из светящихся точек и зерно плёнки на чистом CSS, без WebGL",
    f2: "Счётчик дотикивает до актуального числа звёзд из GitHub API",
    f3: "Заголовок «Станьте N-м» и звёздный салют по клику",
    f4: "Все тексты задаются пропсами, с функциями для склонений и порядковых",
    f5: "Автооткрытие с задержкой и запоминанием закрытия через localStorage",
    f6: "Нативный <dialog>: ловушка фокуса, закрытие по Escape и клику по фону",
    f7: "Учитывает prefers-reduced-motion: сияние и счётчик стоят на месте",
  },
}

type Props = { params: Promise<{ locale: string }> }

export async function generateMetadata({ params }: Props) {
  const { locale } = await params
  const t = content[locale as Locale]
  return pageMetadata({
    locale,
    path: "/docs/components/github-star-dialog",
    title: "GitHub Star Dialog",
    description: t.description,
  })
}

export default async function GitHubStarDialogPage({ params }: Props) {
  const { locale } = await params
  setRequestLocale(locale)
  const t = content[locale as Locale]
  const toc = [
    { id: "browser-support", title: t.browserSupport, level: 2 },
    { id: "preview", title: t.preview, level: 2 },
    { id: "installation", title: t.installation, level: 2 },
    { id: "usage", title: t.usage, level: 2 },
    { id: "examples", title: t.examples, level: 2 },
    { id: "props", title: t.props, level: 2 },
    { id: "features", title: t.features, level: 2 },
  ]

  return (
    <DocsPage toc={toc}>
      <div className="space-y-8">
        <DocsPageNav title="GitHub Star Dialog" />
        <p className="text-muted-foreground">{t.intro}</p>

        <BrowserSupport
          title={t.browserSupport}
          features={[
            { featureId: "dialog", description: t.featDialog },
            { featureId: "starting-style", description: t.featStartingStyle },
            {
              featureId: "transition-behavior",
              description: t.featTransitionBehavior,
            },
            { featureId: "has", description: t.featHas },
            { featureId: "backdrop", description: t.featBackdrop },
            { featureId: "masks", description: t.featMasks },
            { featureId: "mix-blend-mode", description: t.featBlend },
            { featureId: "color-mix", description: t.featColorMix },
            { featureId: "text-wrap-pretty", description: t.featTextWrap },
          ]}
        />

        <DocsPreview description={t.previewHint}>
          <GitHubStarDialogDemo />
        </DocsPreview>

        <DocsSection id="installation" title={t.installation}>
          <CodeInstall slug="github-star-dialog" />
        </DocsSection>

        <DocsSection id="usage" title={t.usage}>
          <UsageCode
            slug="github-star-dialog"
            react={`import { Button } from "@/components/ui/button"
import { GitHubStarDialog } from "@/components/ui/github-star-dialog"

export default function Page() {
  return (
    <GitHubStarDialog
      owner="gooselabs-x"
      repo="gooseui"
      trigger={<Button>Support us</Button>}
    />
  )
}`}
          />
        </DocsSection>

        <DocsSection id="examples" title={t.examples}>
          <div className="space-y-8">
            <div className="space-y-3">
              <h3 className="text-lg font-medium">{t.goal}</h3>
              <p className="text-sm text-muted-foreground">{t.goalText}</p>
              <div className="flex justify-center rounded-lg bg-muted/30 py-8">
                <GitHubStarDialogGoalDemo />
              </div>
              <CodeBlock>{`<GitHubStarDialog
  owner="gooselabs-x"
  repo="gooseui"
  goal={50}
  goalText={(remaining, goal) => remaining > 0 ? \`\${remaining} to \${goal}\` : "Goal reached!"}
/>`}</CodeBlock>
            </div>

            <div className="space-y-3">
              <h3 className="text-lg font-medium">{t.translation}</h3>
              <p className="text-sm text-muted-foreground">
                {t.translationText}
              </p>
              <CodeBlock>{`<GitHubStarDialog
  owner="gooselabs-x"
  repo="gooseui"
  locale="de-DE"
  title={(next, formatted) => \`Werde Nummer \${formatted}\`}
  badge={(stars, formatted) => \`\${formatted} Sterne bisher\`}
  description="Jeder Stern hilft anderen, das Projekt zu finden."
  thanksText="Danke!"
  closeLabel="Schließen"
  dismissText="Später"
  ctaText="Auf GitHub markieren"
/>`}</CodeBlock>
            </div>

            <div className="space-y-3">
              <h3 className="text-lg font-medium">{t.autoOpen}</h3>
              <p className="text-sm text-muted-foreground">{t.autoOpenText}</p>
              <CodeBlock>{`<GitHubStarDialog
  owner="gooselabs-x"
  repo="gooseui"
  defaultOpen
  delay={20000}
  storageKey="gooseui-star-dialog"
/>`}</CodeBlock>
            </div>

            <div className="space-y-3">
              <h3 className="text-lg font-medium">{t.liveStarCount}</h3>
              <p className="text-sm text-muted-foreground">
                {t.liveStarCountText}
              </p>
              <div className="flex justify-center rounded-lg bg-muted/30 py-8">
                <GitHubStarDialogLiveDemo />
              </div>
              <CodeBlock>{`// Server component
const res = await fetch("https://api.github.com/repos/gooselabs-x/gooseui", {
  next: { revalidate: 3600 },
})
const { stargazers_count } = await res.json()

<GitHubStarDialog owner="gooselabs-x" repo="gooseui" initialStars={stargazers_count} />`}</CodeBlock>
            </div>

            <div className="space-y-3">
              <h3 className="text-lg font-medium">{t.controlledMode}</h3>
              <CodeBlock>{`const [open, setOpen] = React.useState(false)

<GitHubStarDialog
  owner="gooselabs-x"
  repo="gooseui"
  open={open}
  onOpenChange={setOpen}
  onStar={() => track("star_click")}
/>`}</CodeBlock>
            </div>
          </div>
        </DocsSection>

        <DocsSection id="props" title={t.props}>
          <DocsPropsTable
            props={[
              { name: "owner", type: "string", description: t.pOwner },
              { name: "repo", type: "string", description: t.pRepo },
              { name: "goal", type: "number", description: t.pGoal },
              {
                name: "initialStars",
                type: "number",
                description: t.pInitialStars,
              },
              {
                name: "locale",
                type: "string",
                default: '"en-US"',
                description: t.pLocale,
              },
              {
                name: "title",
                type: "ReactNode | (next, formatted) => ReactNode",
                default: '"Be the {next}th"',
                description: t.pTitle,
              },
              {
                name: "description",
                type: "ReactNode | (next, formatted) => ReactNode",
                description: t.pDescription,
              },
              {
                name: "badge",
                type: "ReactNode | (stars, formatted) => ReactNode | null",
                default: '"{stars} people have already starred"',
                description: t.pBadge,
              },
              {
                name: "thanksText",
                type: "ReactNode",
                default: '"Thank you!"',
                description: t.pThanks,
              },
              {
                name: "goalText",
                type: "ReactNode | (remaining, goal) => ReactNode",
                default: '"{remaining} to go"',
                description: t.pGoalText,
              },
              {
                name: "progressLabel",
                type: "string",
                default: '"Stars progress"',
                description: t.pProgressLabel,
              },
              {
                name: "closeLabel",
                type: "string",
                default: '"Close"',
                description: t.pCloseLabel,
              },
              {
                name: "dismissText",
                type: "ReactNode",
                default: '"Maybe later"',
                description: t.pDismiss,
              },
              {
                name: "ctaText",
                type: "ReactNode",
                default: '"Star on GitHub"',
                description: t.pCta,
              },
              {
                name: "trigger",
                type: "ReactElement",
                description: t.pTrigger,
              },
              { name: "open", type: "boolean", description: t.pOpen },
              {
                name: "onOpenChange",
                type: "(open: boolean) => void",
                description: t.pOnOpenChange,
              },
              {
                name: "defaultOpen",
                type: "boolean",
                default: "false",
                description: t.pDefaultOpen,
              },
              {
                name: "delay",
                type: "number",
                default: "0",
                description: t.pDelay,
              },
              {
                name: "storageKey",
                type: "string",
                description: t.pStorageKey,
              },
              { name: "onStar", type: "() => void", description: t.pOnStar },
              { name: "className", type: "string", description: t.pClassName },
            ]}
          />
        </DocsSection>

        <DocsSection id="features" title={t.features}>
          <ul className="list-inside list-disc space-y-2 text-muted-foreground">
            <li>{t.f1}</li>
            <li>{t.f2}</li>
            <li>{t.f3}</li>
            <li>{t.f4}</li>
            <li>{t.f5}</li>
            <li>{t.f6}</li>
            <li>{t.f7}</li>
          </ul>
        </DocsSection>
      </div>
    </DocsPage>
  )
}
