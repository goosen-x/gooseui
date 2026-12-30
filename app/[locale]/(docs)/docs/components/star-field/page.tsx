import { setRequestLocale } from "next-intl/server"
import { BrowserSupport } from "@/components/docs/browser-support"
import { DocsPage } from "@/components/docs/docs-page"
import { DocsPageNav } from "@/components/docs/docs-page-nav"
import { DocsPropsTable } from "@/components/docs/docs-props-table"
import { CodeInstall, UsageCode } from "@/components/docs/usage-code"
import type { Dict } from "@/i18n/dict"
import type { Locale } from "@/i18n/routing"
import { pageMetadata } from "@/lib/seo/page-metadata"
import { StarField } from "@/registry/gooseui/ui/star-field"

type Props = { params: Promise<{ locale: string }> }

const en = {
  title: "Star Field",
  description:
    "A CSS sky that stays dark in both themes. Small glints fade in and out at 96 positions.",
  preview: "Preview",
  installation: "Installation",
  usage: "Usage",
  examples: "Examples",
  props: "Props",
  support: "Browser support",
  colors:
    "Mixes the theme colors with transparency for the faint stars and halos.",
  size: "Container units position the lights within the sky.",
  sky: "Sky background. Use light text for content over the stars.",
  core: "Color of the brightest point. Defaults to the star color.",
  mask: "Softens the regular spacing of distant stars. Without masks the sky has a more even texture.",
  motion:
    "Each glint lasts about 6 to 9 seconds. It returns to the same spot after 67 to 87 seconds. Reduced motion keeps the sky still.",
  placement:
    "Give the parent relative positioning, isolation and a height or some content. The sky sits behind the content and lets clicks pass through.",
  className: "Extra classes on the decorative layer.",
  color: "Star color. Defaults to light text from the dark color scheme.",
  accent:
    "Tint of every third bright star. Defaults to a light shade of the primary color.",
}

const content: Dict<typeof en> = {
  en,
  ru: {
    title: "Star Field",
    description:
      "Звёздное небо на CSS остаётся тёмным в обеих темах. Звёзды плавно загораются и гаснут в 96 точках.",
    preview: "Превью",
    installation: "Установка",
    usage: "Использование",
    examples: "Примеры",
    props: "Параметры",
    support: "Поддержка браузеров",
    colors:
      "Полупрозрачные оттенки темы задают цвет далёких звёзд и мягкого свечения.",
    size: "Координаты звёзд зависят от размеров контейнера.",
    sky: "Фон неба. Для текста поверх звёзд выбирайте светлый цвет.",
    core: "Цвет ядра. По умолчанию совпадает с цветом звезды.",
    mask: "Распределяет свет дальних звёзд неравномерно. Без маски фон выглядит ровнее.",
    motion:
      "Вспышка длится около 6–9 секунд. В той же точке она повторится через 67–87 секунд. Если в системе включено уменьшение движения, фон остаётся статичным.",
    placement:
      "Задайте контейнеру position: relative и isolation: isolate. Добавьте содержимое или укажите высоту. Звёзды останутся на заднем плане и пропустят клики.",
    className: "Дополнительные классы фонового слоя.",
    color:
      "Цвет звёзд. По умолчанию используется светлый цвет текста тёмной темы.",
    accent:
      "Оттенок каждой третьей яркой звезды. По умолчанию используется светлый оттенок основного цвета.",
  },
}

const example = `import { StarField } from "@/components/ui/star-field"

export function Sky() {
  return (
    <div className="relative isolate min-h-72 rounded-xl">
      <StarField />
    </div>
  )
}`

export async function generateMetadata({ params }: Props) {
  const { locale } = await params
  const t = content[locale as Locale]
  return pageMetadata({
    locale,
    path: "/docs/components/star-field",
    title: t.title,
    description: t.description,
  })
}

const heading =
  "scroll-m-20 border-b pb-2 text-2xl font-semibold tracking-tight"

export default async function StarFieldPage({ params }: Props) {
  const { locale } = await params
  setRequestLocale(locale)
  const t = content[locale as Locale]
  const toc = [
    { id: "browser-support", title: t.support, level: 2 },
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
        <p className="text-muted-foreground">{t.description}</p>
        <BrowserSupport
          title={t.support}
          features={[
            { featureId: "color-mix", description: t.colors },
            { featureId: "masks", description: t.mask },
            { featureId: "container-queries", description: t.size },
          ]}
        />
        <div className="space-y-4">
          <h2 id="preview" className={heading}>
            {t.preview}
          </h2>
          <div className="relative isolate min-h-72 rounded-xl border">
            <StarField />
          </div>
          <p className="text-sm text-muted-foreground">{t.motion}</p>
        </div>
        <div className="space-y-4">
          <h2 id="installation" className={heading}>
            {t.installation}
          </h2>
          <CodeInstall slug="star-field" />
        </div>
        <div className="space-y-4">
          <h2 id="usage" className={heading}>
            {t.usage}
          </h2>
          <p>{t.placement}</p>
          <UsageCode slug="star-field" react={example} />
        </div>
        <div className="space-y-4">
          <h2 id="examples" className={heading}>
            {t.examples}
          </h2>
          <div className="relative isolate grid min-h-40 place-items-center rounded-xl [--star-sky:#10182b] [--star-accent:#ffe2ae]">
            <StarField />
            <p className="relative text-xl font-medium text-white">
              {locale === "ru" ? "Ночное небо" : "Night sky"}
            </p>
          </div>
        </div>
        <DocsPropsTable
          props={[
            { name: "--star-sky", type: "CSS background", description: t.sky },
            { name: "--star-core", type: "CSS color", description: t.core },
            { name: "className", type: "string", description: t.className },
            { name: "--star-color", type: "CSS color", description: t.color },
            { name: "--star-accent", type: "CSS color", description: t.accent },
          ]}
        />
      </div>
    </DocsPage>
  )
}
