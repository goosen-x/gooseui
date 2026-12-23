import { setRequestLocale } from "next-intl/server"
import { CodeBlock } from "@/components/docs/code-block"
import { DocsPage } from "@/components/docs/docs-page"
import { DocsPageNav } from "@/components/docs/docs-page-nav"
import { DocsPropsTable } from "@/components/docs/docs-props-table"
import { CodeInstall, UsageCode } from "@/components/docs/usage-code"
import type { Dict } from "@/i18n/dict"
import type { Locale } from "@/i18n/routing"
import { pageMetadata } from "@/lib/seo/page-metadata"
import { AspectRatio } from "@/registry/gooseui/ui/aspect-ratio"

type Props = { params: Promise<{ locale: string }> }

const h2 = "scroll-m-20 border-b pb-2 text-2xl font-semibold tracking-tight"

const en = {
  title: "Aspect Ratio",
  description: "A box that keeps a fixed width to height ratio",
  intro:
    "A wrapper with a fixed aspect ratio for pictures, video and embeds, so the page does not jump while they load. It is the CSS aspect-ratio property: a server component, no JavaScript. Direct img, video and iframe children fill the box.",
  preview: "Preview",
  installation: "Installation",
  usage: "Usage",
  examples: "Examples",
  ratiosTitle: "Common ratios",
  ratiosText: "Pass a number or a string such as 16/9, 4/3 or 1.",
  fitTitle: "Fit: cover and contain",
  fitText:
    "cover crops the picture to fill the box, contain shows all of it with free space around.",
  imgAlt: "Mountains at dawn",
  props: "Props",
  pRatio: "Width divided by height: a number or a string like 16/9",
  pFit: "How a direct img or video child fits the box",
  pClassName: "Additional CSS classes",
}

const content: Dict<typeof en> = {
  en,
  ru: {
    title: "Aspect Ratio",
    description: "Блок с фиксированным отношением ширины к высоте",
    intro:
      "Обёртка с заданным соотношением сторон для картинок, видео и встраиваний: страница не прыгает, пока они грузятся. Это CSS-свойство aspect-ratio: серверный компонент, без JavaScript. Прямые дочерние img, video и iframe заполняют блок.",
    preview: "Превью",
    installation: "Установка",
    usage: "Использование",
    examples: "Примеры",
    ratiosTitle: "Частые соотношения",
    ratiosText: "Передайте число или строку: 16/9, 4/3 или 1.",
    fitTitle: "Fit: cover и contain",
    fitText:
      "cover обрезает картинку, чтобы заполнить блок, contain показывает её целиком со свободным местом по краям.",
    imgAlt: "Горы на рассвете",
    props: "Пропсы",
    pRatio: "Ширина, делённая на высоту: число или строка вроде 16/9",
    pFit: "Как прямой дочерний img или video вписывается в блок",
    pClassName: "Дополнительные CSS-классы",
  },
}

export async function generateMetadata({ params }: Props) {
  const { locale } = await params
  const t = content[locale as Locale]
  return pageMetadata({
    locale,
    path: "/docs/components/aspect-ratio",
    title: t.title,
    description: t.description,
  })
}

const RATIOS = ["16/9", "4/3", "1"] as const

export default async function AspectRatioPage({ params }: Props) {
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
        <DocsPageNav title={t.title} />

        <p className="text-muted-foreground">{t.intro}</p>

        <div className="space-y-4">
          <h2 id="preview" className={h2}>
            {t.preview}
          </h2>
          <div className="flex justify-center rounded-lg bg-muted/30 px-4 py-12">
            <div className="w-full max-w-md">
              <AspectRatio ratio={16 / 9} className="rounded-lg">
                <img src="/demo/story-player/peaks.webp" alt={t.imgAlt} />
              </AspectRatio>
            </div>
          </div>
        </div>

        <div className="space-y-4">
          <h2 id="installation" className={h2}>
            {t.installation}
          </h2>
          <CodeInstall slug="aspect-ratio" />
        </div>

        <div className="space-y-4">
          <h2 id="usage" className={h2}>
            {t.usage}
          </h2>
          <UsageCode
            slug="aspect-ratio"
            react={`import { AspectRatio } from "@/components/ui/aspect-ratio"

export default function Example() {
  return (
    <AspectRatio ratio={16 / 9} className="rounded-lg">
      <img src="/photo.webp" alt="Mountains at dawn" />
    </AspectRatio>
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
              <h3 className="mb-3 text-lg font-medium">{t.ratiosTitle}</h3>
              <p className="mb-4 text-sm text-muted-foreground">
                {t.ratiosText}
              </p>
              <div className="grid grid-cols-3 gap-3 rounded-lg bg-muted/30 p-4">
                {RATIOS.map((ratio, i) => (
                  <figure key={ratio} className="space-y-1.5">
                    <AspectRatio ratio={ratio} className="rounded-md">
                      <img
                        src={
                          [
                            "/demo/story-player/valley.webp",
                            "/demo/story-player/lake-boat.webp",
                            "/demo/story-player/green-cliffs.webp",
                          ][i]
                        }
                        alt={t.imgAlt}
                      />
                    </AspectRatio>
                    <figcaption className="text-center font-mono text-xs text-muted-foreground">
                      {ratio}
                    </figcaption>
                  </figure>
                ))}
              </div>
              <CodeBlock className="mt-4">{`<AspectRatio ratio="16/9">…</AspectRatio>
<AspectRatio ratio="4/3">…</AspectRatio>
<AspectRatio ratio={1}>…</AspectRatio>`}</CodeBlock>
            </div>

            <div>
              <h3 className="mb-3 text-lg font-medium">{t.fitTitle}</h3>
              <p className="mb-4 text-sm text-muted-foreground">{t.fitText}</p>
              <div className="grid grid-cols-2 gap-3 rounded-lg bg-muted/30 p-4">
                {(["cover", "contain"] as const).map((fit) => (
                  <figure key={fit} className="space-y-1.5">
                    <AspectRatio
                      ratio="16/9"
                      fit={fit}
                      className="rounded-md bg-muted"
                    >
                      <img
                        src="/demo/story-player/dawn-clouds.webp"
                        alt={t.imgAlt}
                      />
                    </AspectRatio>
                    <figcaption className="text-center font-mono text-xs text-muted-foreground">
                      {fit}
                    </figcaption>
                  </figure>
                ))}
              </div>
              <CodeBlock className="mt-4">{`<AspectRatio ratio="16/9" fit="contain" className="bg-muted">
  <img src="/photo.webp" alt="" />
</AspectRatio>`}</CodeBlock>
            </div>
          </div>
        </div>

        <DocsPropsTable
          props={[
            {
              name: "ratio",
              type: "number | string",
              default: "1",
              description: t.pRatio,
            },
            {
              name: "fit",
              type: '"cover" | "contain" | "fill"',
              default: '"cover"',
              description: t.pFit,
            },
            { name: "className", type: "string", description: t.pClassName },
          ]}
        />
      </div>
    </DocsPage>
  )
}
