import { setRequestLocale } from "next-intl/server"
import { CodeBlock } from "@/components/docs/code-block"
import { DocsPage } from "@/components/docs/docs-page"
import { DocsPageNav } from "@/components/docs/docs-page-nav"
import { CodeInstall, UsageCode } from "@/components/docs/usage-code"
import type { Dict } from "@/i18n/dict"
import type { Locale } from "@/i18n/routing"
import { pageMetadata } from "@/lib/seo/page-metadata"
import {
  SlideToConfirmAsyncDemo,
  SlideToConfirmDemo,
  SlideToConfirmErrorDemo,
  SlideToConfirmRtlDemo,
  SlideToConfirmStatesDemo,
} from "./slide-to-confirm-demo"
import { SlideToConfirmFlowDemo } from "./slide-to-confirm-flow"

type Props = { params: Promise<{ locale: string }> }

const h2 = "scroll-m-20 border-b pb-2 text-2xl font-semibold tracking-tight"

const en = {
  description:
    "Button that runs an action only after the handle is slid to the end",
  intro:
    "A button for actions that should not fire on a stray tap: payments, deleting, sending a request. The user drags the handle to the end of the track. The handle stretches and fills the track as it goes, its arrow turns into a check mark, and if it is released too early it springs back. If onComplete returns a promise, a spinner shows until it settles, and a rejected promise sends the handle back. Enter or Space on the focused handle confirms without dragging. onComplete receives a record of the gesture that you can send with the form.",
  preview: "Preview",
  installation: "Installation",
  usage: "Usage",
  examples: "Examples",
  asyncTitle: "Waiting for a request",
  asyncText:
    "Return a promise from onComplete. While it is pending the handle shows a spinner and the track has aria-busy; once it resolves, completedLabel appears.",
  errorTitle: "Error",
  errorText:
    "If the promise rejects, the handle slides back to the start and the user can try again. Show the reason yourself, for example in a toast.",
  statesTitle: "Threshold and disabled",
  statesText:
    'threshold="low" confirms after a fifth of the way, "high" (default) after four fifths, a number sets your own share. disabled dims the button and ignores dragging and keys.',
  gestureTitle: "Gesture record and bot check",
  gestureText:
    "onComplete receives what the user did. For a drag it is the path: [ms, dx, dy] samples from press to release. For a key it is how long Enter or Space was held, how focus reached the handle (Tab, a click or a script) and isTrusted. Send it with the form and let the server judge it: a script slides in an even line and presses keys for 0 ms. It is a signal, not a proof, since a careful bot can fake both.",
  rtlTitle: "Right to left",
  rtlText:
    'Inside dir="rtl" the handle starts on the right, the arrow points left and the check mark stays the right way round.',
  props: "Props",
  headers: {
    prop: "Prop",
    type: "Type",
    default: "Default",
    description: "Description",
  },
  pLabel: "Text on the track and accessible name of the handle",
  pCompletedLabel: "Text inside the filled handle after confirming",
  pThreshold: "Share of the track to pass: low is 0.2, high is 0.8",
  pResetAfter:
    "Slide back this many ms after confirming. Without it the button stays confirmed",
  pDisabled: "Turns the button off",
  pLoading: "Shows the spinner from outside",
  pOnComplete:
    "Called after confirming with the gesture record. A returned promise shows the spinner, a rejected one slides the handle back",
  pClassName: "Additional CSS classes for the track",
  features: "Features",
  f1: "Keyboard",
  f1Text:
    "The handle is a button: Tab focuses it, Enter or Space confirms on release.",
  f2: "Screen readers",
  f2Text:
    "The handle is named by label, completedLabel is announced by a status region, the track gets aria-busy while loading.",
  f3: "Smooth on every frame",
  f3Text:
    "Position, fill, label opacity and the icon are written straight to the DOM, React renders only when the status changes.",
  f4: "Reduced motion",
  f4Text:
    "With prefers-reduced-motion the handle jumps without the spring and does not shrink on press.",
}

const content: Dict<typeof en> = {
  en,
  ru: {
    description:
      "Кнопка, которая срабатывает, только когда ползунок дотянули до конца",
    intro:
      "Кнопка для действий, которые не должны срабатывать от случайного касания: оплата, удаление, отправка заявки. Пользователь тянет ползунок до конца дорожки. По пути ползунок растягивается и закрашивает дорожку, стрелка превращается в галочку, а если отпустить раньше времени, он пружиной возвращается назад. Если onComplete возвращает промис, до его завершения крутится спиннер, а при ошибке ползунок уезжает в начало. Enter или Пробел на ползунке в фокусе подтверждают без перетаскивания. onComplete получает запись жеста, её можно отправить вместе с формой.",
    preview: "Превью",
    installation: "Установка",
    usage: "Использование",
    examples: "Примеры",
    asyncTitle: "Ожидание запроса",
    asyncText:
      "Верните промис из onComplete. Пока он не завершился, на ползунке крутится спиннер, а у дорожки стоит aria-busy. После успеха появляется completedLabel.",
    errorTitle: "Ошибка",
    errorText:
      "Если промис завершился ошибкой, ползунок возвращается в начало и можно попробовать снова. Причину покажите сами, например тостом.",
    statesTitle: "Порог и выключенное состояние",
    statesText:
      'threshold="low" срабатывает на пятой части пути, "high" (по умолчанию) на четырёх пятых, число задаёт свою долю. disabled приглушает кнопку и не реагирует на перетаскивание и клавиши.',
    gestureTitle: "Запись жеста и проверка на бота",
    gestureText:
      "onComplete получает то, что сделал пользователь. Для свайпа это путь: точки [мс, dx, dy] от нажатия до отпускания. Для клавиши — сколько держали Enter или Пробел, как фокус попал на ползунок (Tab, клик или скрипт) и isTrusted. Отправьте запись вместе с формой и оценивайте её на сервере: скрипт тянет ползунок ровной линией и жмёт клавишу 0 мс. Это сигнал, а не доказательство: аккуратный бот подделает и то и другое.",
    rtlTitle: "Справа налево",
    rtlText:
      'Внутри dir="rtl" ползунок стоит справа, стрелка смотрит влево, а галочка не зеркалится.',
    props: "Пропсы",
    headers: {
      prop: "Проп",
      type: "Тип",
      default: "По умолчанию",
      description: "Описание",
    },
    pLabel: "Текст на дорожке и доступное имя ползунка",
    pCompletedLabel: "Текст в закрашенном ползунке после подтверждения",
    pThreshold: "Какую долю пути пройти: low это 0.2, high это 0.8",
    pResetAfter:
      "Через сколько мс после подтверждения вернуться назад. Без него кнопка остаётся подтверждённой",
    pDisabled: "Выключает кнопку",
    pLoading: "Показывает спиннер снаружи",
    pOnComplete:
      "Вызывается после подтверждения с записью жеста. Возвращённый промис включает спиннер, при ошибке ползунок едет назад",
    pClassName: "Дополнительные CSS-классы дорожки",
    features: "Возможности",
    f1: "Клавиатура",
    f1Text:
      "Ползунок — это кнопка: Tab ставит на неё фокус, Enter или Пробел подтверждают на отпускании.",
    f2: "Скринридеры",
    f2Text:
      "Имя ползунку даёт label, completedLabel зачитывает status-регион, на время загрузки у дорожки стоит aria-busy.",
    f3: "Плавно на каждом кадре",
    f3Text:
      "Положение, заливка, прозрачность подписи и иконка пишутся прямо в DOM, React перерисовывает только при смене статуса.",
    f4: "Меньше движения",
    f4Text:
      "При prefers-reduced-motion ползунок перемещается без пружины и не сжимается при нажатии.",
  },
}

export async function generateMetadata({ params }: Props) {
  const { locale } = await params
  const t = content[locale as Locale]
  return pageMetadata({
    locale,
    path: "/docs/components/slide-to-confirm",
    title: "Slide to Confirm",
    description: t.description,
  })
}

export default async function SlideToConfirmPage({ params }: Props) {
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

  const rows: [string, string, string, string][] = [
    ["label", "string", '"Slide to confirm"', t.pLabel],
    ["completedLabel", "string", "label", t.pCompletedLabel],
    ["threshold", '"low" | "high" | number', '"high"', t.pThreshold],
    ["resetAfter", "number", "-", t.pResetAfter],
    ["disabled", "boolean", "false", t.pDisabled],
    ["loading", "boolean", "false", t.pLoading],
    [
      "onComplete",
      "(gesture: SlideToConfirmGesture) => unknown",
      "-",
      t.pOnComplete,
    ],
    ["className", "string", "-", t.pClassName],
  ]

  const examples: [string, string, React.ReactNode, string][] = [
    [
      t.asyncTitle,
      t.asyncText,
      <SlideToConfirmAsyncDemo key="async" />,
      `<SlideToConfirm
  label="Slide to send"
  completedLabel="Request sent"
  resetAfter={2000}
  onComplete={() => sendRequest(values)}
/>`,
    ],
    [
      t.errorTitle,
      t.errorText,
      <SlideToConfirmErrorDemo key="error" />,
      `<SlideToConfirm
  label="Slide to pay"
  completedLabel="Paid"
  onComplete={async () => {
    const res = await pay()
    if (!res.ok) {
      toast.error("Payment declined, try again")
      throw new Error("declined")
    }
  }}
/>`,
    ],
    [
      t.statesTitle,
      t.statesText,
      <SlideToConfirmStatesDemo key="states" />,
      `<SlideToConfirm label="A short slide is enough" threshold="low" resetAfter={1500} />
<SlideToConfirm label="Unavailable" disabled />`,
    ],
    [
      t.gestureTitle,
      t.gestureText,
      <SlideToConfirmFlowDemo key="gesture" />,
      `<SlideToConfirm
  label="Slide to submit"
  onComplete={(gesture) =>
    fetch("/api/lead", {
      method: "POST",
      body: JSON.stringify({ ...values, gesture }),
    })
  }
/>

// gesture:
// { type: "pointer", trail: [[0, 0, 0], [16, 12, 1], …] }
// { type: "keyboard", hold: 84, focus: "tab", focusToKey: 1200, trusted: true }`,
    ],
    [
      t.rtlTitle,
      t.rtlText,
      <SlideToConfirmRtlDemo key="rtl" />,
      `<div dir="rtl">
  <SlideToConfirm label="החליקו לאישור" completedLabel="אושר" />
</div>`,
    ],
  ]

  return (
    <DocsPage toc={toc}>
      <div className="space-y-8">
        <DocsPageNav title="Slide to Confirm" />

        <p className="text-muted-foreground">{t.intro}</p>

        <div className="space-y-4">
          <h2 id="preview" className={h2}>
            {t.preview}
          </h2>
          <div className="flex justify-center py-12 bg-muted/30 rounded-lg">
            <SlideToConfirmDemo />
          </div>
        </div>

        <div className="space-y-4">
          <h2 id="installation" className={h2}>
            {t.installation}
          </h2>
          <CodeInstall slug="slide-to-confirm" />
        </div>

        <div className="space-y-4">
          <h2 id="usage" className={h2}>
            {t.usage}
          </h2>
          <UsageCode
            slug="slide-to-confirm"
            react={`import { SlideToConfirm } from "@/components/ui/slide-to-confirm"

export function DeleteAccount() {
  return (
    <SlideToConfirm
      label="Slide to delete"
      completedLabel="Deleted"
      onComplete={() => deleteAccount()}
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
            {examples.map(([title, text, demo, code]) => (
              <div key={title}>
                <h3 className="text-lg font-medium mb-3">{title}</h3>
                <p className="text-sm text-muted-foreground mb-4">{text}</p>
                <div className="flex justify-center py-8 bg-muted/30 rounded-lg">
                  {demo}
                </div>
                <CodeBlock className="mt-4">{code}</CodeBlock>
              </div>
            ))}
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
                    {t.headers.prop}
                  </th>
                  <th className="text-left p-3 font-medium">
                    {t.headers.type}
                  </th>
                  <th className="text-left p-3 font-medium">
                    {t.headers.default}
                  </th>
                  <th className="text-left p-3 font-medium">
                    {t.headers.description}
                  </th>
                </tr>
              </thead>
              <tbody>
                {rows.map(([prop, type, def, description]) => (
                  <tr key={prop} className="border-t">
                    <td className="p-3 font-mono text-xs">{prop}</td>
                    <td className="p-3 font-mono text-xs">{type}</td>
                    <td className="p-3 font-mono text-xs">{def}</td>
                    <td className="p-3">{description}</td>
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
            {[
              [t.f1, t.f1Text],
              [t.f2, t.f2Text],
              [t.f3, t.f3Text],
              [t.f4, t.f4Text],
            ].map(([title, text]) => (
              <li key={title}>
                <strong className="text-foreground">{title}.</strong> {text}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </DocsPage>
  )
}
