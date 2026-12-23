import { setRequestLocale } from "next-intl/server"
import { CodeBlock } from "@/components/docs/code-block"
import { DocsPage } from "@/components/docs/docs-page"
import { DocsPageNav } from "@/components/docs/docs-page-nav"
import { CodeInstall, UsageCode } from "@/components/docs/usage-code"
import type { Dict } from "@/i18n/dict"
import type { Locale } from "@/i18n/routing"
import { pageMetadata } from "@/lib/seo/page-metadata"
import { DigitalClock } from "@/registry/gooseui/ui/digital-clock"

const en = {
  description: "A retro 7-segment LED digital clock with customizable colors.",
  preview: "Preview",
  installation: "Installation",
  usage: "Usage",
  examples: "Examples",
  props: "Props",
  aRetro7SegmentLed:
    "A retro 7-segment LED digital clock drawn in SVG. Size follows font-size and color follows text color, so it works in light and dark themes.",
  withoutSeconds: "Without seconds",
  customColors: "Custom colors",
  n12HourFormat: "12-hour format",
  differentSizes: "Different sizes",
  prop: "Prop",
  type: "Type",
  default: "Default",
  description2: "Description",
  showSecondsDigits: "Show seconds digits",
  n24HourFormat: "24-hour format",
  timeZoneDesc: "IANA time zone, e.g. Europe/Berlin",
  additionalClasses: "text-* sets size and color (text-primary by default)",
}

const content: Dict<typeof en> = {
  en,
  ru: {
    description:
      "Ретро-часы на 7-сегментных LED-индикаторах с настраиваемыми цветами.",
    preview: "Превью",
    installation: "Установка",
    usage: "Использование",
    examples: "Примеры",
    props: "Пропсы",
    aRetro7SegmentLed:
      "Ретро-часы на 7-сегментных LED-индикаторах, на SVG. Размер задаётся font-size, цвет текстом, поэтому часы работают в светлой и тёмной теме.",
    withoutSeconds: "Без секунд",
    customColors: "Свои цвета",
    n12HourFormat: "12-часовой формат",
    differentSizes: "Разные размеры",
    prop: "Проп",
    type: "Тип",
    default: "По умолчанию",
    description2: "Описание",
    showSecondsDigits: "Показывать цифры секунд",
    n24HourFormat: "24-часовой формат",
    timeZoneDesc: "Часовой пояс IANA, например Europe/Berlin",
    additionalClasses:
      "text-* задаёт размер и цвет (по умолчанию text-primary)",
  },
}

type Props = { params: Promise<{ locale: string }> }

export async function generateMetadata({ params }: Props) {
  const { locale } = await params
  const t = content[locale as Locale]
  return pageMetadata({
    locale,
    path: "/docs/components/digital-clock",
    title: "Digital Clock",
    description: t.description,
  })
}

export default async function DigitalClockPage({ params }: Props) {
  const { locale } = await params
  setRequestLocale(locale)
  const t = content[locale as Locale]
  const toc = [
    { id: "preview", title: t.preview, level: 2 },
    { id: "installation", title: t.installation, level: 2 },
    { id: "usage", title: t.usage, level: 2 },
    { id: "examples", title: t.examples, level: 2 },
    { id: "props", title: t.props, level: 2 },
  ]

  return (
    <DocsPage toc={toc}>
      <div className="space-y-8">
        <DocsPageNav title="Digital Clock" />
        <p className="text-muted-foreground">{t.aRetro7SegmentLed}</p>

        {/* Preview */}
        <div className="space-y-4">
          <h2
            id="preview"
            className="scroll-m-20 border-b pb-2 text-2xl font-semibold tracking-tight"
          >
            {t.preview}
          </h2>
          <div className="flex justify-center py-8 bg-muted/30 rounded-lg overflow-hidden">
            <DigitalClock />
            <span className="sr-only">Digital Clock</span>
          </div>
        </div>

        {/* Installation */}
        <div className="space-y-4">
          <h2
            id="installation"
            className="scroll-m-20 border-b pb-2 text-2xl font-semibold tracking-tight"
          >
            {t.installation}
          </h2>
          <CodeInstall slug="digital-clock" />
        </div>

        {/* Usage */}
        <div className="space-y-4">
          <h2
            id="usage"
            className="scroll-m-20 border-b pb-2 text-2xl font-semibold tracking-tight"
          >
            {t.usage}
          </h2>
          <UsageCode
            slug="digital-clock"
            react={`import { DigitalClock } from "@/components/ui/digital-clock"

export default function Example() {
  return <DigitalClock />
}`}
          />
        </div>

        {/* Examples */}
        <div className="space-y-4">
          <h2
            id="examples"
            className="scroll-m-20 border-b pb-2 text-2xl font-semibold tracking-tight"
          >
            {t.examples}
          </h2>

          <div className="space-y-8">
            <div className="space-y-3">
              <h3 className="text-lg font-medium">{t.withoutSeconds}</h3>
              <div className="flex justify-center py-8 bg-muted/30 rounded-lg overflow-hidden">
                <DigitalClock showSeconds={false} className="text-4xl" />
              </div>
              <CodeBlock>{`<DigitalClock showSeconds={false} />`}</CodeBlock>
            </div>

            <div className="space-y-3">
              <h3 className="text-lg font-medium">{t.customColors}</h3>
              <div className="flex flex-wrap justify-center gap-4 py-8 bg-muted/30 rounded-lg overflow-hidden">
                <DigitalClock
                  showSeconds={false}
                  className="text-3xl text-sky-500"
                />
                <DigitalClock
                  showSeconds={false}
                  className="text-3xl text-rose-500"
                />
                <DigitalClock
                  showSeconds={false}
                  className="text-3xl text-amber-500"
                />
              </div>
              <CodeBlock>{`<DigitalClock className="text-sky-500" />
<DigitalClock className="text-rose-500" />
<DigitalClock className="text-amber-500" />`}</CodeBlock>
            </div>

            <div className="space-y-3">
              <h3 className="text-lg font-medium">{t.n12HourFormat}</h3>
              <div className="flex justify-center py-8 bg-muted/30 rounded-lg overflow-hidden">
                <DigitalClock use24Hour={false} />
              </div>
              <CodeBlock>{`<DigitalClock use24Hour={false} />`}</CodeBlock>
            </div>

            <div className="space-y-3">
              <h3 className="text-lg font-medium">{t.differentSizes}</h3>
              <div className="flex flex-wrap items-end justify-center gap-4 py-8 bg-muted/30 rounded-lg overflow-hidden">
                <DigitalClock showSeconds={false} className="text-2xl" />
                <DigitalClock showSeconds={false} className="text-4xl" />
                <DigitalClock showSeconds={false} className="text-6xl" />
              </div>
              <CodeBlock>{`<DigitalClock className="text-2xl" />
<DigitalClock className="text-4xl" />
<DigitalClock className="text-6xl" />`}</CodeBlock>
            </div>
          </div>
        </div>

        {/* Props */}
        <div className="space-y-4">
          <h2
            id="props"
            className="scroll-m-20 border-b pb-2 text-2xl font-semibold tracking-tight"
          >
            {t.props}
          </h2>
          <div className="overflow-x-auto">
            <table className="w-full text-sm min-w-[31.25rem]">
              <thead>
                <tr className="border-b">
                  <th className="text-left p-3 font-medium">{t.prop}</th>
                  <th className="text-left p-3 font-medium">{t.type}</th>
                  <th className="text-left p-3 font-medium">{t.default}</th>
                  <th className="text-left p-3 font-medium">
                    {t.description2}
                  </th>
                </tr>
              </thead>
              <tbody>
                <tr className="border-t">
                  <td className="p-3 font-mono text-xs">showSeconds</td>
                  <td className="p-3 font-mono text-xs">boolean</td>
                  <td className="p-3 font-mono text-xs">true</td>
                  <td className="p-3">{t.showSecondsDigits}</td>
                </tr>
                <tr className="border-t">
                  <td className="p-3 font-mono text-xs">use24Hour</td>
                  <td className="p-3 font-mono text-xs">boolean</td>
                  <td className="p-3 font-mono text-xs">true</td>
                  <td className="p-3">{t.n24HourFormat}</td>
                </tr>
                <tr className="border-t">
                  <td className="p-3 font-mono text-xs">timeZone</td>
                  <td className="p-3 font-mono text-xs">string</td>
                  <td className="p-3 font-mono text-xs">local</td>
                  <td className="p-3">{t.timeZoneDesc}</td>
                </tr>
                <tr className="border-t">
                  <td className="p-3 font-mono text-xs">className</td>
                  <td className="p-3 font-mono text-xs">string</td>
                  <td className="p-3 font-mono text-xs">-</td>
                  <td className="p-3">{t.additionalClasses}</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </DocsPage>
  )
}
