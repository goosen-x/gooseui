import { setRequestLocale } from "next-intl/server"
import { BrowserSupport } from "@/components/docs/browser-support"
import { DocsPage } from "@/components/docs/docs-page"
import { DocsPageNav } from "@/components/docs/docs-page-nav"
import { DocsPropsTable } from "@/components/docs/docs-props-table"
import { CodeInstall, UsageCode } from "@/components/docs/usage-code"
import type { Dict } from "@/i18n/dict"
import type { Locale } from "@/i18n/routing"
import { pageMetadata } from "@/lib/seo/page-metadata"
import { QuestionnaireDemo } from "./questionnaire-demo"

type Props = { params: Promise<{ locale: string }> }
const en = {
  description:
    "A step-by-step questionnaire with choices, freeform answers and async submission.",
  intro:
    "Define stable question names, renderable prompts, optional descriptions and choices. Single-choice uses native radio buttons, multiple-choice uses checkboxes, and freeform adds a textarea. A required question needs a selected choice or nonblank text. Back preserves answers; Skip clears the current optional answer.",
  example:
    "Choose an option or type an answer, move back and forward, and skip optional questions. Enable simulated failure to test pending controls, the focused error message and retrying with your answers intact. A confirmation replaces the form after a successful submission.",
  contract:
    "Answer values are { choices: string[], text: string }. defaultAnswers initializes local state; answers with onAnswersChange provides controlled state. Names and choice values must be unique and stable. Submit validates all required questions, filters unknown choices, trims text, limits single-choice selections to one and omits empty optional answers. The last optional question can be left blank and submitted. onSubmit may return a Promise; rejection preserves every answer and exposes its Error message, so use user-facing error text. Keep items stable while a submission is pending. A client component owns callbacks; no backend is included.",
  p0: "Questions with name, prompt, description, required, multiple, choices ({value, label, description}) and freeform. Enable freeform for a textarea; it may coexist with choices.",
  p1: "Controlled values or initial local values keyed by question name. Each answer has choices: string[] and text: string. onAnswersChange receives the complete next map.",
  p2: "Called with normalized nonempty answers only after all required questions pass validation. A returned Promise disables navigation and editing until it settles. A rejection focuses an alert without resetting answers.",
  p3: "Localize back, next, skip, submit, pending, required, text, validation, error and progress. Prompt/description/choice labels accept ReactNode.",
  p4: "Native form props, except onSubmit/onChange. The component owns submission, focus, progress, fieldset and alert semantics. An empty item list renders nothing.",
  title: "Questionnaire",
  browserSupport: "Browser Support",
  browserHas:
    "Highlights selected and focused answer cards and draws the checkbox tick. Without it, the native inputs still accept selections, but those visual cues are missing.",
  browserFieldSizing:
    "Grows the freeform answer field as you type. Without it, the textarea keeps its default height and scrolls when the text exceeds it.",
  browserAppearance:
    "Hides the browser’s default radio indicator so the custom indicator can take its place.",
  preview: "Preview",
  installation: "Installation",
  usage: "Usage",
  examples: "Behavior and API",
  props: "Props",
}
const content: Dict<typeof en> = {
  en,
  ru: {
    description:
      "Пошаговая анкета с выбором вариантов, свободным вводом и асинхронной отправкой.",
    intro:
      "Опишите стабильные имена вопросов, заголовки, необязательные пояснения и варианты. Одиночный выбор использует нативные радиокнопки, множественный — чекбоксы, freeform добавляет textarea. Обязательному вопросу нужен выбранный вариант или непустой текст. Назад сохраняет ответы, Пропустить очищает текущий необязательный ответ.",
    example:
      "Выберите вариант или введите ответ, перейдите назад и вперёд, пропустите необязательный вопрос. Включите имитацию ошибки, чтобы проверить блокировку на время отправки, фокус на ошибке и повторную отправку с сохранёнными ответами. После успешной отправки форма сменится подтверждением.",
    contract:
      "Значение ответа — { choices: string[], text: string }. defaultAnswers задаёт начальное локальное состояние; answers с onAnswersChange позволяет управлять им извне. Имена вопросов и значения вариантов должны быть уникальными и стабильными. Отправка проверяет все обязательные вопросы, удаляет неизвестные варианты, обрезает пробелы, оставляет один вариант при одиночном выборе и исключает пустые необязательные ответы. Последний необязательный вопрос можно оставить пустым и отправить. onSubmit может вернуть Promise; ошибка сохраняет ответы и показывает Error.message, поэтому передавайте понятный пользователю текст. Не меняйте items во время отправки. Обработчики задаются в клиентском компоненте; бэкенд не входит в компонент.",
    p0: "Вопросы с name, prompt, description, required, multiple, choices ({value, label, description}) и freeform. freeform добавляет textarea и может сочетаться с вариантами.",
    p1: "Управляемые или начальные локальные значения по имени вопроса. Каждый ответ содержит choices: string[] и text: string. onAnswersChange получает всю следующую карту ответов.",
    p2: "Вызывается с нормализованными непустыми ответами после проверки всех обязательных вопросов. Promise блокирует навигацию и редактирование до завершения. Ошибка фокусирует alert и сохраняет ответы.",
    p3: "Локализуйте back, next, skip, submit, pending, required, text, validation, error и progress. Заголовки, пояснения и подписи вариантов принимают ReactNode.",
    p4: "Нативные пропсы form, кроме onSubmit/onChange. Компонент управляет отправкой, фокусом, прогрессом, fieldset и alert. Пустой список вопросов ничего не отображает.",
    title: "Questionnaire",
    browserSupport: "Поддержка браузеров",
    browserHas:
      "Подсвечивает выбранные карточки и карточки в фокусе, рисует галочку в чекбоксе. Без поддержки выбор работает, но эти визуальные подсказки пропадают.",
    browserFieldSizing:
      "Увеличивает поле свободного ответа по мере ввода. Без поддержки высота поля остаётся стандартной, а длинный текст прокручивается внутри.",
    browserAppearance:
      "Скрывает стандартный индикатор радиокнопки, чтобы его можно было заменить своим.",
    preview: "Превью",
    installation: "Установка",
    usage: "Использование",
    examples: "Поведение и API",
    props: "Пропсы",
  },
}
export async function generateMetadata({ params }: Props) {
  const { locale } = await params
  const t = content[locale as Locale]
  return pageMetadata({
    locale,
    path: "/docs/components/questionnaire",
    title: t.title,
    description: t.description,
  })
}
export default async function Page({ params }: Props) {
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
  ]
  const heading =
    "scroll-m-20 border-b pb-2 text-2xl font-semibold tracking-tight"
  return (
    <DocsPage toc={toc}>
      <div className="space-y-8">
        <DocsPageNav title={t.title} />
        <p className="text-muted-foreground">{t.intro}</p>
        <BrowserSupport
          title={t.browserSupport}
          features={[
            { featureId: "has", description: t.browserHas },
            { featureId: "field-sizing", description: t.browserFieldSizing },
            { featureId: "appearance", description: t.browserAppearance },
          ]}
        />
        <section className="space-y-4">
          <h2 id="preview" className={heading}>
            {t.preview}
          </h2>
          <div className="flex justify-center rounded-lg bg-muted/30 p-6">
            <QuestionnaireDemo locale={locale} />
          </div>
        </section>
        <section className="space-y-4">
          <h2 id="installation" className={heading}>
            {t.installation}
          </h2>
          <CodeInstall slug="questionnaire" />
        </section>
        <section className="space-y-4">
          <h2 id="usage" className={heading}>
            {t.usage}
          </h2>
          <UsageCode
            slug="questionnaire"
            react={
              '"use client"\nimport { Questionnaire } from "@/components/ui/questionnaire"\n\nexport function Brief() {\n  return (\n    <Questionnaire\n      items={[\n        { name: "goal", prompt: "What is your goal?", required: true,\n          choices: [{ value: "build", label: "Build a product" },\n                    { value: "learn", label: "Learn something new" }] },\n        { name: "notes", prompt: "Anything else?", freeform: true },\n      ]}\n      onSubmit={async (answers) => {\n        const response = await fetch("/api/brief", {\n          method: "POST",\n          headers: { "Content-Type": "application/json" },\n          body: JSON.stringify(answers),\n        })\n        if (!response.ok) throw new Error("Please try submitting again.")\n      }}\n    />\n  )\n}'
            }
          />
        </section>
        <section className="space-y-4">
          <h2 id="examples" className={heading}>
            {t.examples}
          </h2>
          <p className="text-sm text-muted-foreground">{t.example}</p>
          <p className="text-sm text-muted-foreground">{t.contract}</p>
        </section>
        <DocsPropsTable
          props={[
            {
              name: "items",
              type: "readonly QuestionnaireItem[]",
              default: "required",
              description: t.p0,
            },
            {
              name: "answers / defaultAnswers / onAnswersChange",
              type: "QuestionnaireAnswers / callback",
              default: "{}",
              description: t.p1,
            },
            {
              name: "onSubmit",
              type: "(answers) => void | Promise<void>",
              default: "required",
              description: t.p2,
            },
            {
              name: "labels",
              type: "Partial<Record<Label, string>>",
              default: "English",
              description: t.p3,
            },
            {
              name: "form props",
              type: 'React.ComponentProps<"form">',
              default: "\u2014",
              description: t.p4,
            },
          ]}
        />
      </div>
    </DocsPage>
  )
}
