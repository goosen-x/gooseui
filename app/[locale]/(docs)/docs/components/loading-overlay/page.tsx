import { setRequestLocale } from "next-intl/server"
import { BrowserSupport } from "@/components/docs/browser-support"
import { CodeBlock } from "@/components/docs/code-block"
import { DocsPage } from "@/components/docs/docs-page"
import { DocsPageNav } from "@/components/docs/docs-page-nav"
import { CodeInstall, UsageCode } from "@/components/docs/usage-code"
import type { Dict } from "@/i18n/dict"
import type { Locale } from "@/i18n/routing"
import { pageMetadata } from "@/lib/seo/page-metadata"
import {
  type LoadingOverlayDemoText,
  LoadingOverlayFullscreenDemo,
  LoadingOverlayMessageDemo,
  LoadingOverlayPreviewDemo,
} from "./loading-overlay-demo"

type Props = { params: Promise<{ locale: string }> }

const h2 = "scroll-m-20 border-b pb-2 text-2xl font-semibold tracking-tight"

const demoEn: LoadingOverlayDemoText = {
  variantLabel: "Loader",
  variants: {
    spinner: "Spinner",
    dots: "Dots",
    bars: "Bars",
  },
  formTitle: "Profile",
  formDescription: "Changes are saved to your account.",
  nameLabel: "Name",
  nameValue: "Alex Morgan",
  emailLabel: "Email",
  emailValue: "alex@example.com",
  save: "Save",
  saved: "Profile saved",
  label: "Loading",
  fullscreenButton: "Show for 2 seconds",
  fullscreenText:
    "The overlay covers the whole window and the page does not scroll until it hides.",
  messageButton: "Upload",
  message: "Uploading 3 files...",
  uploaded: "Files uploaded",
  filesTitle: "Attachments",
  filesDescription: "They are sent together with the report.",
  files: ["report-q3.pdf", "revenue.xlsx", "team-photo.jpg"],
}

const demoRu: LoadingOverlayDemoText = {
  variantLabel: "Лоадер",
  variants: {
    spinner: "Спиннер",
    dots: "Точки",
    bars: "Полоски",
  },
  formTitle: "Профиль",
  formDescription: "Изменения сохраняются в вашем аккаунте.",
  nameLabel: "Имя",
  nameValue: "Алексей Морозов",
  emailLabel: "Почта",
  emailValue: "alex@example.com",
  save: "Сохранить",
  saved: "Профиль сохранён",
  label: "Загрузка",
  fullscreenButton: "Показать на 2 секунды",
  fullscreenText:
    "Оверлей закрывает всё окно, и страница не прокручивается, пока он не исчезнет.",
  messageButton: "Загрузить",
  message: "Загружаем 3 файла...",
  uploaded: "Файлы загружены",
  filesTitle: "Вложения",
  filesDescription: "Отправятся вместе с отчётом.",
  files: ["report-q3.pdf", "revenue.xlsx", "team-photo.jpg"],
}

const en = {
  title: "Loading Overlay",
  description:
    "Blocking overlay with a loader over a block or the whole page, no JavaScript",
  intro:
    "A semi-transparent layer with a loader that covers a block, or the whole window with fullscreen, while something is loading. It is a server component: the loading prop makes the content under it inert and aria-busy, so it can not be clicked, focused or read. The layer fades in after a short delay, so quick requests do not flash, and fades out when loading ends. Three loaders: spinner, bouncing dots and wave bars.",
  browserSupport: "Browser Support",
  inertDescription:
    "Content under the overlay is taken out of focus, clicks and the accessibility tree.",
  hasDescription:
    "Locks page scroll while a fullscreen overlay is shown. Without it the page under the overlay still scrolls.",
  backdropDescription:
    "Blurs the content under the overlay. Without it the content is only dimmed.",
  preview: "Preview",
  previewText:
    "Press Save: the form becomes inert at once, the overlay appears after 200 ms and hides after 2 seconds.",
  installation: "Installation",
  usage: "Usage",
  examples: "Examples",
  fullscreenTitle: "Fullscreen",
  fullscreenText:
    "fullscreen pins the layer to the viewport and locks page scroll through :root:has(), no JavaScript. Only the children become inert, so wrap the part of the page that must not be reachable (for example the main content in your layout).",
  messageTitle: "With a message",
  messageText:
    "message is shown under the loader and is also announced to screen readers after label.",
  props: "Props",
  propsHeaders: {
    prop: "Prop",
    type: "Type",
    default: "Default",
    description: "Description",
  },
  propLoading: "Shows the overlay and makes the content inert and aria-busy",
  propVariant: "Built-in loader",
  propFullscreen:
    "Cover the whole viewport (position: fixed) and lock page scroll",
  propLabel: "Text for screen readers",
  propMessage:
    "Visible text under the loader, also announced to screen readers",
  propBlur: "Blur the content under the overlay (backdrop-blur-sm)",
  propDelay:
    "Milliseconds before the overlay appears, so short loads do not flash",
  propIndicator: "Your own loader instead of the built-in variant",
  propOverlayClassName: "Classes for the layer: background, z-index, radius",
  propChildren: "Content under the overlay",
  propClassName: "Classes for the wrapper (relative unless fullscreen)",
  features: "Features",
  featureList: [
    "No JavaScript in the component: state comes from the loading prop, everything else is CSS.",
    "The layer stays in the DOM and fades on opacity and visibility, so there is an exit animation. While hidden it takes no clicks and is not read by screen readers.",
    'A separate visually hidden role="status" region announces label and message; the visual layer is aria-hidden.',
    "With prefers-reduced-motion the loaders stop moving and softly pulse in opacity.",
    "Colors come from tokens (bg-background/60, text-primary), so the overlay works in light and dark themes.",
    "Focus: if the focused button is inside the content, inert takes focus away. Return it yourself when loading ends, as the demos above do, or keep the trigger outside the overlay.",
    "fullscreen uses position: fixed: an ancestor with transform, filter or contain becomes its containing block. Render a fullscreen overlay close to the root.",
  ],
}

const content: Dict<typeof en> = {
  en,
  ru: {
    title: "Loading Overlay",
    description:
      "Блокирующий оверлей с лоадером поверх блока или всей страницы, без JavaScript",
    intro:
      "Полупрозрачный слой с лоадером, который закрывает блок, а с fullscreen всё окно, пока что-то загружается. Это серверный компонент: проп loading делает содержимое под ним inert и aria-busy, поэтому его нельзя нажать, сфокусировать или прочитать. Слой появляется с небольшой задержкой, чтобы быстрые запросы не мигали, и плавно исчезает, когда загрузка закончилась. Три лоадера: спиннер, прыгающие точки и полоски-эквалайзер.",
    browserSupport: "Поддержка браузеров",
    inertDescription:
      "Содержимое под оверлеем убирается из фокуса, кликов и дерева доступности.",
    hasDescription:
      "Блокирует прокрутку страницы, пока показан полноэкранный оверлей. Без поддержки страница под оверлеем прокручивается.",
    backdropDescription:
      "Размывает содержимое под оверлеем. Без поддержки содержимое только затемняется.",
    preview: "Превью",
    previewText:
      "Нажмите «Сохранить»: форма сразу становится inert, оверлей появляется через 200 мс и исчезает через 2 секунды.",
    installation: "Установка",
    usage: "Использование",
    examples: "Примеры",
    fullscreenTitle: "На весь экран",
    fullscreenText:
      "fullscreen закрепляет слой на весь вьюпорт и блокирует прокрутку страницы через :root:has(), без JavaScript. inert получает только children, поэтому оборачивайте ту часть страницы, до которой нельзя дотянуться (например, основной контент в layout).",
    messageTitle: "С сообщением",
    messageText:
      "message показывается под лоадером и зачитывается скринридером после label.",
    props: "Пропсы",
    propsHeaders: {
      prop: "Проп",
      type: "Тип",
      default: "По умолчанию",
      description: "Описание",
    },
    propLoading: "Показывает оверлей и делает содержимое inert и aria-busy",
    propVariant: "Встроенный лоадер",
    propFullscreen:
      "Закрыть весь вьюпорт (position: fixed) и заблокировать прокрутку страницы",
    propLabel: "Текст для скринридеров",
    propMessage: "Видимый текст под лоадером, его же зачитывает скринридер",
    propBlur: "Размыть содержимое под оверлеем (backdrop-blur-sm)",
    propDelay:
      "Задержка показа в миллисекундах, чтобы короткие загрузки не мигали",
    propIndicator: "Свой лоадер вместо встроенного варианта",
    propOverlayClassName: "Классы слоя: фон, z-index, скругление",
    propChildren: "Содержимое под оверлеем",
    propClassName: "Классы обёртки (relative, если не fullscreen)",
    features: "Особенности",
    featureList: [
      "В компоненте нет JavaScript: состояние приходит из пропа loading, остальное делает CSS.",
      "Слой остаётся в DOM и исчезает через opacity и visibility, поэтому есть анимация выхода. Скрытый слой не перехватывает клики и не читается скринридером.",
      'Отдельная визуально скрытая область role="status" озвучивает label и message, сам визуальный слой aria-hidden.',
      "При prefers-reduced-motion лоадеры перестают двигаться и мягко пульсируют прозрачностью.",
      "Цвета из токенов (bg-background/60, text-primary), поэтому оверлей работает в светлой и тёмной теме.",
      "Фокус: если сфокусированная кнопка внутри содержимого, inert снимает с неё фокус. Верните его сами после загрузки, как в демо выше, или держите кнопку вне оверлея.",
      "fullscreen использует position: fixed: предок с transform, filter или contain становится его контейнером. Рендерите полноэкранный оверлей ближе к корню.",
    ],
  },
}

export async function generateMetadata({ params }: Props) {
  const { locale } = await params
  const t = content[locale as Locale]
  return pageMetadata({
    locale,
    path: "/docs/components/loading-overlay",
    title: t.title,
    description: t.description,
  })
}

export default async function LoadingOverlayPage({ params }: Props) {
  const { locale } = await params
  setRequestLocale(locale)
  const t = content[locale as Locale]
  const demo = locale === "ru" ? demoRu : demoEn

  const toc = [
    { id: "browser-support", title: t.browserSupport, level: 2 },
    { id: "preview", title: t.preview, level: 2 },
    { id: "installation", title: t.installation, level: 2 },
    { id: "usage", title: t.usage, level: 2 },
    { id: "examples", title: t.examples, level: 2 },
    { id: "props", title: t.props, level: 2 },
    { id: "features", title: t.features, level: 2 },
  ]

  const props: [string, string, string, string][] = [
    ["loading", "boolean", "false", t.propLoading],
    ["variant", '"spinner" | "dots" | "bars"', '"spinner"', t.propVariant],
    ["fullscreen", "boolean", "false", t.propFullscreen],
    ["label", "string", '"Loading"', t.propLabel],
    ["message", "ReactNode", "-", t.propMessage],
    ["blur", "boolean", "true", t.propBlur],
    ["delay", "number", "200", t.propDelay],
    ["indicator", "ReactNode", "-", t.propIndicator],
    ["overlayClassName", "string", "-", t.propOverlayClassName],
    ["children", "ReactNode", "-", t.propChildren],
    ["className", "string", "-", t.propClassName],
  ]

  return (
    <DocsPage toc={toc}>
      <div className="space-y-8">
        <DocsPageNav title={t.title} />

        <p className="text-muted-foreground">{t.intro}</p>

        <BrowserSupport
          title={t.browserSupport}
          features={[
            { featureId: "inert", description: t.inertDescription },
            { featureId: "has", description: t.hasDescription },
            {
              featureId: "backdrop-filter",
              description: t.backdropDescription,
            },
          ]}
        />

        <div className="space-y-4">
          <h2 id="preview" className={h2}>
            {t.preview}
          </h2>
          <p className="text-sm text-muted-foreground">{t.previewText}</p>
          <div className="flex justify-center py-12 bg-muted/30 rounded-lg">
            <LoadingOverlayPreviewDemo t={demo} />
          </div>
        </div>

        <div className="space-y-4">
          <h2 id="installation" className={h2}>
            {t.installation}
          </h2>
          <CodeInstall slug="loading-overlay" />
        </div>

        <div className="space-y-4">
          <h2 id="usage" className={h2}>
            {t.usage}
          </h2>
          <UsageCode
            slug="loading-overlay"
            react={`import { LoadingOverlay } from "@/components/ui/loading-overlay"

export function ProfileCard({ saving }: { saving: boolean }) {
  return (
    <LoadingOverlay loading={saving} className="rounded-xl">
      <Card>...</Card>
    </LoadingOverlay>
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
              <h3 className="text-lg font-medium mb-3">{t.fullscreenTitle}</h3>
              <p className="text-sm text-muted-foreground mb-4">
                {t.fullscreenText}
              </p>
              <div className="flex justify-center py-8 bg-muted/30 rounded-lg">
                <LoadingOverlayFullscreenDemo t={demo} />
              </div>
              <CodeBlock className="mt-4">{`<LoadingOverlay
  loading={pending}
  fullscreen
  variant="bars"
  message="Uploading 3 files..."
>
  <main>{children}</main>
</LoadingOverlay>`}</CodeBlock>
            </div>

            <div>
              <h3 className="text-lg font-medium mb-3">{t.messageTitle}</h3>
              <p className="text-sm text-muted-foreground mb-4">
                {t.messageText}
              </p>
              <div className="flex justify-center py-8 bg-muted/30 rounded-lg">
                <LoadingOverlayMessageDemo t={demo} />
              </div>
              <CodeBlock className="mt-4">{`<LoadingOverlay
  loading={uploading}
  variant="dots"
  message="Uploading 3 files..."
  className="rounded-xl"
>
  <Card>...</Card>
</LoadingOverlay>`}</CodeBlock>
            </div>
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
                    {t.propsHeaders.prop}
                  </th>
                  <th className="text-left p-3 font-medium">
                    {t.propsHeaders.type}
                  </th>
                  <th className="text-left p-3 font-medium">
                    {t.propsHeaders.default}
                  </th>
                  <th className="text-left p-3 font-medium">
                    {t.propsHeaders.description}
                  </th>
                </tr>
              </thead>
              <tbody>
                {props.map(([name, type, def, description]) => (
                  <tr key={name} className="border-t">
                    <td className="p-3 font-mono text-xs">{name}</td>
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
