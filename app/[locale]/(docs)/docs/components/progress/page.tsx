import { setRequestLocale } from "next-intl/server"
import { CodeBlock } from "@/components/docs/code-block"
import { DocsPage } from "@/components/docs/docs-page"
import { DocsPageNav } from "@/components/docs/docs-page-nav"
import { DocsPropsTable } from "@/components/docs/docs-props-table"
import { CodeInstall, UsageCode } from "@/components/docs/usage-code"
import type { Dict } from "@/i18n/dict"
import type { Locale } from "@/i18n/routing"
import { pageMetadata } from "@/lib/seo/page-metadata"
import { Progress } from "@/registry/gooseui/ui/progress"
import { ProgressUploadDemo } from "./progress-demo"

type Props = { params: Promise<{ locale: string }> }

const h2 = "scroll-m-20 border-b pb-2 text-2xl font-semibold tracking-tight"

const en = {
  title: "Progress",
  description: "Linear progress bar with value, max and an indeterminate state",
  intro:
    'Shows how far a task has gone. A server component with role="progressbar" and aria-valuenow, aria-valuemin and aria-valuemax, so screen readers announce the value, and the track and the bar stay fully styleable with tokens. Without a value the bar is indeterminate: aria-valuenow is left out and a stripe slides across the track.',
  preview: "Preview",
  upload: "Uploading photos",
  restart: "Restart",
  done: "Done",
  installation: "Installation",
  usage: "Usage",
  examples: "Examples",
  indeterminateTitle: "Indeterminate",
  indeterminateText:
    "Leave value out (or pass null) while the amount of work is unknown. With reduced motion the stripe is replaced by a slow pulse.",
  indeterminateLabel: "Connecting to the server",
  maxTitle: "Custom max and value text",
  maxText:
    "max sets what complete means, here 5 steps. aria-valuetext gives screen readers a readable value instead of a number.",
  stepLabel: "Profile setup",
  stepText: "Step 3 of 5",
  styleTitle: "Size and color",
  styleText:
    "className styles the track, indicatorClassName the filled part. Use tokens such as bg-destructive.",
  storage: "Storage",
  storageFull: "Storage almost full",
  overTitle: "Above the limit",
  overText:
    'A value above max is not hidden: the bar is full and red, data-state is "over" and screen readers announce the real numbers, here 11 / 10. Show the numbers next to the bar too, so that color is not the only sign. Your own aria-valuetext replaces the default one.',
  seats: "Team seats",
  seatsText: "11 of 10",
  props: "Props",
  pValue:
    "Current value. Above max the bar is full and red. null or omitted makes it indeterminate",
  pMax: "Value that means complete",
  pIndicatorClassName:
    "Classes for the filled part. They also win over the red of a value above max",
  pClassName: "Classes for the track: height, color, radius",
  pAria:
    'Give the bar a name with aria-label or aria-labelledby. aria-valuetext sets a readable value, outside 0…max it is "11 / 10" by default',
  features: "Features",
  featureList: [
    "Server component, no client JavaScript. Value changes animate with a CSS transition.",
    'data-state is "indeterminate", "loading", "complete" or "over"; data-value and data-max are set for styling.',
    "Outside 0…max the bar stays full or empty and aria-valuenow keeps to the range. The real number is in data-value and aria-valuetext.",
  ],
}

const content: Dict<typeof en> = {
  en,
  ru: {
    title: "Progress",
    description:
      "Линейный индикатор прогресса с value, max и неопределённым состоянием",
    intro:
      'Показывает, какая часть задачи выполнена. Серверный компонент с role="progressbar" и aria-valuenow, aria-valuemin, aria-valuemax, поэтому скринридеры зачитывают значение, а дорожку и полосу можно полностью оформить токенами. Без value индикатор неопределённый: aria-valuenow не ставится, по дорожке бежит полоска.',
    preview: "Превью",
    upload: "Загрузка фотографий",
    restart: "Заново",
    done: "Готово",
    installation: "Установка",
    usage: "Использование",
    examples: "Примеры",
    indeterminateTitle: "Неопределённое состояние",
    indeterminateText:
      "Не передавайте value (или передайте null), пока объём работы неизвестен. При reduced motion бегущая полоска заменяется медленной пульсацией.",
    indeterminateLabel: "Подключение к серверу",
    maxTitle: "Свой max и текст значения",
    maxText:
      "max задаёт, что считать завершением, здесь 5 шагов. aria-valuetext даёт скринридерам понятное значение вместо числа.",
    stepLabel: "Настройка профиля",
    stepText: "Шаг 3 из 5",
    styleTitle: "Размер и цвет",
    styleText:
      "className оформляет дорожку, indicatorClassName — заполненную часть. Используйте токены, например bg-destructive.",
    storage: "Хранилище",
    storageFull: "Хранилище почти заполнено",
    overTitle: "Больше лимита",
    overText:
      'Значение больше max не прячется: полоса заполнена и красная, data-state равен "over", а скринридер читает настоящие числа, здесь 11 / 10. Покажите эти числа и рядом с полосой, чтобы о превышении говорил не только цвет. Свой aria-valuetext заменит текст по умолчанию.',
    seats: "Места в команде",
    seatsText: "11 из 10",
    props: "Пропсы",
    pValue:
      "Текущее значение. Если оно больше max, полоса заполнена и красная. Без значения или с null состояние неопределённое",
    pMax: "Значение, которое означает завершение",
    pIndicatorClassName:
      "Классы заполненной части. Они важнее красного цвета при превышении max",
    pClassName: "Классы дорожки: высота, цвет, скругление",
    pAria:
      'Назовите индикатор через aria-label или aria-labelledby. aria-valuetext задаёт понятный текст значения, вне диапазона 0…max по умолчанию подставляется "11 / 10"',
    features: "Возможности",
    featureList: [
      "Серверный компонент, без клиентского JavaScript. Изменение значения анимируется CSS-переходом.",
      'data-state принимает значения "indeterminate", "loading", "complete" или "over"; для стилей есть data-value и data-max.',
      "Вне диапазона 0…max полоса остаётся полной или пустой, а aria-valuenow не выходит за границы. Настоящее число лежит в data-value и aria-valuetext.",
    ],
  },
}

export async function generateMetadata({ params }: Props) {
  const { locale } = await params
  const t = content[locale as Locale]
  return pageMetadata({
    locale,
    path: "/docs/components/progress",
    title: t.title,
    description: t.description,
  })
}

export default async function ProgressPage({ params }: Props) {
  const { locale } = await params
  setRequestLocale(locale)
  const t = content[locale as Locale]

  const toc = [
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
        <DocsPageNav title={t.title} />

        <p className="text-muted-foreground">{t.intro}</p>

        <div className="space-y-4">
          <h2 id="preview" className={h2}>
            {t.preview}
          </h2>
          <div className="flex justify-center rounded-lg bg-muted/30 px-4 py-12">
            <ProgressUploadDemo
              label={t.upload}
              restart={t.restart}
              done={t.done}
            />
          </div>
        </div>

        <div className="space-y-4">
          <h2 id="installation" className={h2}>
            {t.installation}
          </h2>
          <CodeInstall slug="progress" />
        </div>

        <div className="space-y-4">
          <h2 id="usage" className={h2}>
            {t.usage}
          </h2>
          <UsageCode
            slug="progress"
            react={`import { Progress } from "@/components/ui/progress"

export default function Example() {
  return <Progress value={33} aria-label="Uploading photos" />
}`}
          />
        </div>

        <div className="space-y-4">
          <h2 id="examples" className={h2}>
            {t.examples}
          </h2>

          <div className="space-y-8">
            <div>
              <h3 className="mb-3 text-lg font-medium">
                {t.indeterminateTitle}
              </h3>
              <p className="mb-4 text-sm text-muted-foreground">
                {t.indeterminateText}
              </p>
              <div className="flex justify-center rounded-lg bg-muted/30 px-4 py-8">
                <div className="grid w-full max-w-sm gap-2">
                  <span className="text-sm">{t.indeterminateLabel}</span>
                  <Progress aria-label={t.indeterminateLabel} />
                </div>
              </div>
              <CodeBlock className="mt-4">{`<Progress aria-label="Connecting to the server" />`}</CodeBlock>
            </div>

            <div>
              <h3 className="mb-3 text-lg font-medium">{t.maxTitle}</h3>
              <p className="mb-4 text-sm text-muted-foreground">{t.maxText}</p>
              <div className="flex justify-center rounded-lg bg-muted/30 px-4 py-8">
                <div className="grid w-full max-w-sm gap-2">
                  <div className="flex justify-between text-sm">
                    <span>{t.stepLabel}</span>
                    <span className="text-muted-foreground">{t.stepText}</span>
                  </div>
                  <Progress
                    value={3}
                    max={5}
                    aria-label={t.stepLabel}
                    aria-valuetext={t.stepText}
                  />
                </div>
              </div>
              <CodeBlock className="mt-4">{`<Progress value={3} max={5} aria-label="Profile setup" aria-valuetext="Step 3 of 5" />`}</CodeBlock>
            </div>

            <div>
              <h3 className="mb-3 text-lg font-medium">{t.styleTitle}</h3>
              <p className="mb-4 text-sm text-muted-foreground">
                {t.styleText}
              </p>
              <div className="flex justify-center rounded-lg bg-muted/30 px-4 py-8">
                <div className="grid w-full max-w-sm gap-4">
                  <Progress value={45} className="h-1" aria-label={t.storage} />
                  <Progress
                    value={92}
                    className="h-3 bg-destructive/20"
                    indicatorClassName="bg-destructive"
                    aria-label={t.storageFull}
                  />
                </div>
              </div>
              <CodeBlock className="mt-4">{`<Progress value={45} className="h-1" />
<Progress
  value={92}
  className="h-3 bg-destructive/20"
  indicatorClassName="bg-destructive"
/>`}</CodeBlock>
            </div>

            <div>
              <h3 className="mb-3 text-lg font-medium">{t.overTitle}</h3>
              <p className="mb-4 text-sm text-muted-foreground">{t.overText}</p>
              <div className="flex justify-center rounded-lg bg-muted/30 px-4 py-8">
                <div className="grid w-full max-w-sm gap-2">
                  <div className="flex justify-between text-sm">
                    <span>{t.seats}</span>
                    <span className="font-medium">{t.seatsText}</span>
                  </div>
                  <Progress value={11} max={10} aria-label={t.seats} />
                </div>
              </div>
              <CodeBlock className="mt-4">{`<div className="flex justify-between text-sm">
  <span>Team seats</span>
  <span className="font-medium">11 of 10</span>
</div>
<Progress value={11} max={10} aria-label="Team seats" />`}</CodeBlock>
            </div>
          </div>
        </div>

        <DocsPropsTable
          props={[
            {
              name: "value",
              type: "number | null",
              default: "-",
              description: t.pValue,
            },
            {
              name: "max",
              type: "number",
              default: "100",
              description: t.pMax,
            },
            {
              name: "indicatorClassName",
              type: "string",
              description: t.pIndicatorClassName,
            },
            { name: "className", type: "string", description: t.pClassName },
            {
              name: "aria-label / aria-valuetext",
              type: "string",
              description: t.pAria,
            },
          ]}
        />

        <div className="space-y-4">
          <h2 id="features" className={h2}>
            {t.features}
          </h2>
          <ul className="list-disc space-y-2 pl-6 text-sm text-muted-foreground">
            {t.featureList.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </div>
      </div>
    </DocsPage>
  )
}
