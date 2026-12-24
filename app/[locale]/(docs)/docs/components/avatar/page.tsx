import { setRequestLocale } from "next-intl/server"
import { CodeBlock } from "@/components/docs/code-block"
import { DocsPage } from "@/components/docs/docs-page"
import { DocsPageNav } from "@/components/docs/docs-page-nav"
import { DocsPropsTable } from "@/components/docs/docs-props-table"
import { CodeInstall, UsageCode } from "@/components/docs/usage-code"
import type { Dict } from "@/i18n/dict"
import type { Locale } from "@/i18n/routing"
import { pageMetadata } from "@/lib/seo/page-metadata"
import {
  Avatar,
  AvatarFallback,
  AvatarImage,
} from "@/registry/gooseui/ui/avatar"

type Props = { params: Promise<{ locale: string }> }

const h2 = "scroll-m-20 border-b pb-2 text-2xl font-semibold tracking-tight"
const src = (slug: string) => `/demo/avatar-group/${slug}.webp`

const en = {
  title: "Avatar",
  description:
    "User image with a fallback while it loads or when it fails, no JavaScript",
  intro:
    "An image of a person or a team with a fallback, usually initials. The image is painted as a background layer on top of the fallback: while it loads, and when the URL is broken, it paints nothing, so the fallback stays visible. No onLoad or onError handlers, no client JavaScript.",
  preview: "Preview",
  names: {
    amara: "Amara Okafor",
    lukas: "Lukas Brenner",
    mei: "Mei Tanaka",
  },
  installation: "Installation",
  usage: "Usage",
  examples: "Examples",
  fallbackTitle: "Fallback",
  fallbackText:
    "The first avatar has a working image, the second a broken URL and the third no image at all. The last two show the fallback.",
  sizesTitle: "Size and shape",
  sizesText:
    "Size and shape come from className: size-* on Avatar, rounded-* on Avatar and AvatarFallback.",
  groupTitle: "Stacked",
  groupText:
    "Overlap avatars with negative spacing and a ring in the background color. For a ready group with a +N counter see Avatar Group.",
  props: "Props",
  pSrc: "Image URL. AvatarImage renders nothing without it (AvatarImage)",
  pAlt: "Accessible name, e.g. the person's name. Leave empty for a decorative image (AvatarImage)",
  pChildren: "Fallback content, usually initials or an icon (AvatarFallback)",
  pHoverEffect:
    "On Avatar: on hover a ring appears and the image zooms in slightly; the fallback switches to the accent color. Pass false to turn it off",
  pClassName: "Additional CSS classes. Avatar is size-8 and round by default",
  features: "Features",
  featureList: [
    "Server component, no client JavaScript.",
    "The fallback shows while the image loads and stays when it fails to load.",
    'With alt text the image names the avatar (role="img"), and the fallback is hidden from screen readers so the name is not read twice.',
    'Unlike an <img>, AvatarImage is a background image: srcSet and loading="lazy" are not supported.',
  ],
}

const content: Dict<typeof en> = {
  en,
  ru: {
    title: "Avatar",
    description:
      "Фото пользователя с запасным вариантом, пока оно грузится или если не загрузилось, без JavaScript",
    intro:
      "Изображение человека или команды с запасным вариантом, обычно инициалами. Картинка нарисована фоновым слоем поверх запасного варианта: пока она грузится или если ссылка битая, слой ничего не рисует, и запасной вариант остаётся видимым. Без обработчиков onLoad и onError, без клиентского JavaScript.",
    preview: "Превью",
    names: {
      amara: "Амара Окафор",
      lukas: "Лукас Бреннер",
      mei: "Мэй Танака",
    },
    installation: "Установка",
    usage: "Использование",
    examples: "Примеры",
    fallbackTitle: "Запасной вариант",
    fallbackText:
      "У первого аватара рабочая картинка, у второго битая ссылка, у третьего картинки нет вовсе. Последние два показывают запасной вариант.",
    sizesTitle: "Размер и форма",
    sizesText:
      "Размер и форма задаются через className: size-* у Avatar, rounded-* у Avatar и AvatarFallback.",
    groupTitle: "Стопкой",
    groupText:
      "Аватары внахлёст: отрицательный отступ и обводка цветом фона. Готовая группа со счётчиком +N есть в Avatar Group.",
    props: "Пропсы",
    pSrc: "Адрес картинки. Без него AvatarImage ничего не рендерит (AvatarImage)",
    pAlt: "Доступное имя, например имя человека. Пусто для декоративной картинки (AvatarImage)",
    pChildren:
      "Содержимое запасного варианта, обычно инициалы или иконка (AvatarFallback)",
    pHoverEffect:
      "У Avatar: при наведении появляется кольцо, а фото слегка приближается; у запасного варианта меняется цвет на accent. false отключает эффект",
    pClassName:
      "Дополнительные CSS-классы. По умолчанию Avatar size-8 и круглый",
    features: "Возможности",
    featureList: [
      "Серверный компонент, без клиентского JavaScript.",
      "Запасной вариант виден, пока картинка грузится, и остаётся, если она не загрузилась.",
      'С alt картинка называет аватар (role="img"), а запасной вариант скрыт от скринридеров, чтобы имя не читалось дважды.',
      'В отличие от <img>, AvatarImage — фоновая картинка: srcSet и loading="lazy" не поддерживаются.',
    ],
  },
}

export async function generateMetadata({ params }: Props) {
  const { locale } = await params
  const t = content[locale as Locale]
  return pageMetadata({
    locale,
    path: "/docs/components/avatar",
    title: t.title,
    description: t.description,
  })
}

export default async function AvatarPage({ params }: Props) {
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
          <div className="flex justify-center gap-4 rounded-lg bg-muted/30 py-12">
            <Avatar>
              <AvatarImage src={src("amara-okafor")} alt={t.names.amara} />
              <AvatarFallback>AO</AvatarFallback>
            </Avatar>
            <Avatar className="rounded-lg">
              <AvatarImage src={src("lukas-brenner")} alt={t.names.lukas} />
              <AvatarFallback className="rounded-lg">LB</AvatarFallback>
            </Avatar>
            <Avatar>
              <AvatarFallback>MT</AvatarFallback>
            </Avatar>
          </div>
        </div>

        <div className="space-y-4">
          <h2 id="installation" className={h2}>
            {t.installation}
          </h2>
          <CodeInstall slug="avatar" />
        </div>

        <div className="space-y-4">
          <h2 id="usage" className={h2}>
            {t.usage}
          </h2>
          <UsageCode
            slug="avatar"
            react={`import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"

export default function Example() {
  return (
    <Avatar>
      <AvatarImage src="/avatars/amara.webp" alt="Amara Okafor" />
      <AvatarFallback>AO</AvatarFallback>
    </Avatar>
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
              <h3 className="mb-3 text-lg font-medium">{t.fallbackTitle}</h3>
              <p className="mb-4 text-sm text-muted-foreground">
                {t.fallbackText}
              </p>
              <div className="flex justify-center gap-4 rounded-lg bg-muted/30 py-8">
                <Avatar className="size-10">
                  <AvatarImage src={src("mei-tanaka")} alt={t.names.mei} />
                  <AvatarFallback>MT</AvatarFallback>
                </Avatar>
                <Avatar className="size-10">
                  <AvatarImage
                    src="/demo/avatar-group/missing.webp"
                    alt={t.names.lukas}
                  />
                  <AvatarFallback>LB</AvatarFallback>
                </Avatar>
                <Avatar className="size-10">
                  <AvatarFallback>AO</AvatarFallback>
                </Avatar>
              </div>
              <CodeBlock className="mt-4">{`<Avatar>
  <AvatarImage src="/broken-url.webp" alt="Lukas Brenner" />
  <AvatarFallback>LB</AvatarFallback>
</Avatar>`}</CodeBlock>
            </div>

            <div>
              <h3 className="mb-3 text-lg font-medium">{t.sizesTitle}</h3>
              <p className="mb-4 text-sm text-muted-foreground">
                {t.sizesText}
              </p>
              <div className="flex items-center justify-center gap-4 rounded-lg bg-muted/30 py-8">
                <Avatar className="size-6">
                  <AvatarImage src={src("hana-novak")} alt="" />
                  <AvatarFallback className="text-[10px]">HN</AvatarFallback>
                </Avatar>
                <Avatar className="size-10">
                  <AvatarImage src={src("hana-novak")} alt="" />
                  <AvatarFallback>HN</AvatarFallback>
                </Avatar>
                <Avatar className="size-14 rounded-xl">
                  <AvatarImage src={src("hana-novak")} alt="" />
                  <AvatarFallback className="rounded-xl">HN</AvatarFallback>
                </Avatar>
              </div>
              <CodeBlock className="mt-4">{`<Avatar className="size-14 rounded-xl">
  <AvatarImage src="/avatars/hana.webp" alt="" />
  <AvatarFallback className="rounded-xl">HN</AvatarFallback>
</Avatar>`}</CodeBlock>
            </div>

            <div>
              <h3 className="mb-3 text-lg font-medium">{t.groupTitle}</h3>
              <p className="mb-4 text-sm text-muted-foreground">
                {t.groupText}
              </p>
              <div className="flex justify-center rounded-lg bg-muted/30 py-8">
                <div className="flex -space-x-2 *:data-[slot=avatar]:ring-2 *:data-[slot=avatar]:ring-background">
                  {(
                    [
                      ["amara-okafor", t.names.amara, "AO"],
                      ["lukas-brenner", t.names.lukas, "LB"],
                      ["mei-tanaka", t.names.mei, "MT"],
                    ] as const
                  ).map(([slug, name, initials]) => (
                    <Avatar key={slug}>
                      <AvatarImage src={src(slug)} alt={name} />
                      <AvatarFallback>{initials}</AvatarFallback>
                    </Avatar>
                  ))}
                </div>
              </div>
              <CodeBlock className="mt-4">{`<div className="flex -space-x-2 *:data-[slot=avatar]:ring-2 *:data-[slot=avatar]:ring-background">
  <Avatar>…</Avatar>
  <Avatar>…</Avatar>
  <Avatar>…</Avatar>
</div>`}</CodeBlock>
            </div>
          </div>
        </div>

        <DocsPropsTable
          props={[
            { name: "src", type: "string", description: t.pSrc },
            { name: "alt", type: "string", description: t.pAlt },
            {
              name: "children",
              type: "React.ReactNode",
              description: t.pChildren,
            },
            {
              name: "hoverEffect",
              type: "boolean",
              default: "true",
              description: t.pHoverEffect,
            },
            { name: "className", type: "string", description: t.pClassName },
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
