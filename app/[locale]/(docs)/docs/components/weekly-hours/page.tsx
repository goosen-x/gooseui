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
import { WeeklyHoursDemo } from "./weekly-hours-demo"

type Props = { params: Promise<{ locale: string }> }
const en = {
  title: "Weekly Hours",
  description:
    "An editor for opening hours with day switches and themed time pickers.",
  intro:
    "Set opening and closing times for each day of the week. Type HH:mm or use the clock button to open themed hour and minute columns. Arrow keys move through options, Tab changes columns and Escape closes the picker. Closed days keep their hours for when they reopen. Native validation prevents empty or inverted ranges from being submitted. Hours describe same-day intervals in your business timezone; overnight shifts and multiple intervals per day are not supported.",
  browser: "Browser Support",
  browserText:
    "The themed time panel uses the Popover API and CSS anchor positioning, with a JavaScript positioning fallback. Opening transitions are skipped when unsupported or reduced motion is enabled.",
  preview: "Preview",
  installation: "Installation",
  usage: "Usage",
  examples: "Examples",
  exampleTitle: "Controlled state",
  exampleText:
    "Pass value and onValueChange to keep the schedule in your application. The name prop adds one JSON form field containing all seven days, including closed days. Reset is automatic in uncontrolled mode; reset controlled state in the parent form.",
  props: "Props",
  p0: "Controlled week. Each entry has day, enabled, start and end. Days use lowercase English identifiers, monday through sunday.",
  p1: "Initial hours; omitted days use the defaults. Times use HH:mm.",
  p2: "Receives a new seven-day array after an edit.",
  p3: "Name of the hidden JSON form field.",
  p4: "Legend, days, opening, closing, closed, invalidRange, chooseTime, hours, minutes and done strings.",
  p5: "Disables the fieldset and excludes it from submission.",
  p6: "Keeps values visible and serializable while preventing edits.",
  p7: "Additional classes for the fieldset.",
}
const content: Dict<typeof en> = {
  en,
  ru: {
    title: "Weekly Hours",
    description:
      "Редактор часов работы с переключателями дней и выбором времени в теме интерфейса.",
    intro:
      "Укажите начало и конец работы для каждого дня недели. Введите HH:mm или нажмите на часы, чтобы открыть колонки часов и минут в теме интерфейса. Стрелки перемещают выбор, Tab переключает колонки, Escape закрывает окно. Закрытые дни сохраняют часы на случай повторного включения. Нативная проверка не позволяет отправить пустой или перевёрнутый диапазон. Часы задаются в часовом поясе организации в пределах одного дня; ночные смены и несколько интервалов в день не поддерживаются.",
    browser: "Поддержка браузеров",
    browserText:
      "Панель времени использует Popover API и CSS anchor positioning с резервным позиционированием на JavaScript. Анимация пропускается без поддержки или при уменьшении движения.",
    preview: "Превью",
    installation: "Установка",
    usage: "Использование",
    examples: "Примеры",
    exampleTitle: "Управляемое состояние",
    exampleText:
      "Передайте value и onValueChange, чтобы хранить расписание в приложении. Проп name добавляет одно JSON-поле формы со всеми семью днями, включая закрытые. В неуправляемом режиме сброс формы работает автоматически; управляемое состояние сбрасывайте в родительской форме.",
    props: "Пропсы",
    p0: "Управляемая неделя. У каждого дня есть day, enabled, start и end. Идентификаторы дней: monday … sunday.",
    p1: "Начальное расписание. Пропущенные дни получают значения по умолчанию. Время в формате HH:mm.",
    p2: "Получает новый массив из семи дней после изменения.",
    p3: "Имя скрытого JSON-поля формы.",
    p4: "Строки legend, days, opening, closing, closed, invalidRange, chooseTime, hours, minutes и done для перевода интерфейса.",
    p5: "Выключает fieldset и исключает его данные из отправки.",
    p6: "Оставляет значения видимыми и доступными для отправки, запрещая изменения.",
    p7: "Дополнительные классы fieldset.",
  },
}
const h2 = "scroll-m-20 border-b pb-2 text-2xl font-semibold tracking-tight"

export async function generateMetadata({ params }: Props) {
  const { locale } = await params
  const t = content[locale as Locale]
  return pageMetadata({
    locale,
    path: "/docs/components/weekly-hours",
    title: t.title,
    description: t.description,
  })
}

export default async function ComponentPage({ params }: Props) {
  const { locale } = await params
  setRequestLocale(locale)
  const t = content[locale as Locale]
  const toc = [
    { id: "browser-support", title: t.browser, level: 2 },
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
          title={t.browser}
          features={[
            "popover",
            "anchor-positioning",
            "starting-style",
            "transition-behavior",
          ].map((featureId) => ({ featureId, description: t.browserText }))}
        />

        <div className="space-y-4">
          <h2 id="preview" className={h2}>
            {t.preview}
          </h2>
          <div className="flex justify-center rounded-lg bg-muted/30 py-12">
            <WeeklyHoursDemo />
          </div>
        </div>
        <div className="space-y-4">
          <h2 id="installation" className={h2}>
            {t.installation}
          </h2>
          <CodeInstall slug="weekly-hours" />
        </div>
        <div className="space-y-4">
          <h2 id="usage" className={h2}>
            {t.usage}
          </h2>
          <UsageCode
            slug="weekly-hours"
            react={
              'import { WeeklyHours } from "@/components/ui/weekly-hours"\n\nexport function BusinessHours() {\n  return (\n    <form>\n      <WeeklyHours name="hours" />\n      {/* Submit using your form action or handler. */}\n    </form>\n  )\n}'
            }
          />
        </div>
        <div className="space-y-4">
          <h2 id="examples" className={h2}>
            {t.examples}
          </h2>
          <h3 className="text-lg font-medium">{t.exampleTitle}</h3>
          <p className="text-sm text-muted-foreground">{t.exampleText}</p>
          <div className="flex justify-center rounded-lg bg-muted/30 py-8">
            <WeeklyHoursDemo controlled />
          </div>
          <CodeBlock>
            {
              'const [hours, setHours] = useState<DayHours[]>([])\n\n<WeeklyHours\n  name="hours"\n  value={hours}\n  onValueChange={setHours}\n  labels={{ legend: "Studio hours", closed: "By appointment" }}\n/>'
            }
          </CodeBlock>
        </div>
        <DocsPropsTable
          props={[
            {
              name: "value",
              type: "DayHours[]",
              default: "\u2014",
              description: t.p0,
            },
            {
              name: "defaultValue",
              type: "DayHours[]",
              default: "Mon\u2013Fri, 09:00\u201317:00",
              description: t.p1,
            },
            {
              name: "onValueChange",
              type: "(hours: DayHours[]) => void",
              default: "\u2014",
              description: t.p2,
            },
            {
              name: "name",
              type: "string",
              default: "\u2014",
              description: t.p3,
            },
            {
              name: "labels",
              type: "WeeklyHoursLabels",
              default: "English",
              description: t.p4,
            },
            {
              name: "disabled",
              type: "boolean",
              default: "false",
              description: t.p5,
            },
            {
              name: "readOnly",
              type: "boolean",
              default: "false",
              description: t.p6,
            },
            {
              name: "className",
              type: "string",
              default: "\u2014",
              description: t.p7,
            },
          ]}
        />
      </div>
    </DocsPage>
  )
}
