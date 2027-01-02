import { MapPin, Pin } from "lucide-react"
import { setRequestLocale } from "next-intl/server"
import type { CSSProperties } from "react"
import { BrowserSupport } from "@/components/docs/browser-support"
import { CodeBlock } from "@/components/docs/code-block"
import { DocsPage } from "@/components/docs/docs-page"
import { DocsPageNav } from "@/components/docs/docs-page-nav"
import { CodeInstall, UsageCode } from "@/components/docs/usage-code"
import type { Dict } from "@/i18n/dict"
import type { Locale } from "@/i18n/routing"
import { pageMetadata } from "@/lib/seo/page-metadata"
import { MasonryGrid, MasonryItem } from "@/registry/gooseui/ui/masonry-grid"

import { OrderedExample } from "./ordered-example"

type Props = { params: Promise<{ locale: string }> }

const h2 = "scroll-m-20 border-b pb-2 text-2xl font-semibold tracking-tight"

const en = {
  description: "Masonry layout on CSS Grid Lanes with a multi-column fallback",
  intro:
    "The default auto layout uses CSS Grid Lanes where available and fills columns from top to bottom elsewhere. For chronological feeds choose masonry with masonryRef. Grid and staggered keep aligned rows and work without JavaScript.",
  browserSupport: "Browser Support",
  supportGridLanes:
    "Places items left to right into the shortest lane. Without it, the grid falls back to multi-column layout.",
  supportMulticol:
    "The fallback: items fill each column from top to bottom, so the reading order goes down the columns.",
  preview: "Preview",
  previewHint:
    "Numbers show the source order. With grid-lanes they run left to right, in the fallback they run down each column.",
  modeLabel: "Active mode in your browser:",
  modeLanes: "grid-lanes",
  modeColumns: "columns fallback",
  photosLabel: "Travel photos",
  installation: "Installation",
  usage: "Usage",
  examples: "Examples",
  notesTitle: "Notes wall",
  notesText:
    "Text cards of very different lengths: the classic case for masonry. gap accepts any CSS length.",
  gridTitle: "Aligned rows",
  staggeredTitle: "Staggered columns",
  masonryTitle: "Ordered masonry",
  masonryText:
    "Use a React 19 client component and the optional ref to pack cards in browsers without Grid Lanes. Without the ref those browsers display a regular grid. Keep the direct children at their natural height.",
  staggeredText:
    "The offset follows the container width. Set --masonry-offset to adjust it.",
  columnsTitle: "Always columns",
  columnsText:
    'layout="columns" keeps the multi-column layout even where Grid Lanes is available, for example when the top-to-bottom order matters more than an even bottom edge.',
  narrowTitle: "Narrow columns, wide gap",
  narrowText:
    "minColumnWidth sets the narrowest column. The number of columns follows the container width.",
  props: "Props",
  headers: {
    prop: "Prop",
    type: "Type",
    default: "Default",
    description: "Description",
  },
  pMin: "Minimum width as a number in px or a CSS length. Staggered uses one, two or three columns.",
  pGap: "Space between items: number in px or any CSS length",
  pLayout:
    "auto uses lanes or columns, columns forces columns, masonry preserves order, grid aligns rows and staggered offsets columns",
  pAs: 'Rendered element, for example ul together with MasonryItem as="li"',
  pClassName: "Additional CSS classes",
  components: "Components",
  componentHeader: "Component",
  cGrid: "The container. Every direct child becomes a masonry item",
  cItem:
    "Optional wrapper for one item: data-slot, block display and as (div, li, article, figure)",
  features: "Features",
  featureList: [
    [
      "No JavaScript by default",
      "the layout is chosen in CSS through @supports, so it is ready on the first paint and never shifts after hydration",
    ],
    [
      "Semantic lists",
      'as="ul" with MasonryItem as="li" keeps list semantics for screen readers',
    ],
    [
      "Tolerance",
      "set --masonry-tolerance to tune how eagerly Grid Lanes keeps the source order (1em by default)",
    ],
    [
      "Overridable",
      "the styles sit in @layer components, so Tailwind classes on the grid win",
    ],
  ],
  photos: [
    ["Fog over Lake Bled", "Slovenia"],
    ["Tram 28 at dusk", "Lisbon"],
    ["Basalt columns", "Reynisfjara, Iceland"],
    ["Tea terraces", "Munnar, India"],
    ["Night market", "Taipei"],
    ["Dune ridge", "Sossusvlei, Namibia"],
    ["Glacier cave", "Vatnajökull, Iceland"],
    ["Lavender rows", "Valensole, France"],
    ["Harbor cranes", "Rotterdam"],
    ["Rice paddies", "Bali"],
    ["Old town roofs", "Dubrovnik"],
    ["Aurora", "Tromsø, Norway"],
  ],
  notes: [
    [
      "Priya",
      "Retro action: move standup to 9:45 so the Berlin folks can join without skipping breakfast.",
    ],
    ["Marco", "Ship the CSV export behind a flag first."],
    [
      "Lena",
      "Customer interview takeaways: onboarding checklist is loved, but nobody finds the team invite link. Three out of five people asked where to add colleagues. Put it on the empty state of the members page and in the welcome email.",
    ],
    ["Tom", "Who owns the staging certificate renewal? It expires Dec 3."],
    [
      "Aiko",
      "Design QA pass done for settings. Remaining: dark mode contrast on disabled inputs, focus ring on the avatar picker.",
    ],
    ["Sam", "Pizza Friday is back. Vote for toppings in #office by Thursday."],
    [
      "Jonas",
      "Postmortem draft for Tuesday's queue backlog is in the wiki. Root cause: retry storm after the DNS blip. Proposed fix: jittered backoff plus a circuit breaker on the webhook worker.",
    ],
    ["Priya", "Q1 OKR doc needs comments by Friday."],
    [
      "Marco",
      "Bundle size dropped 38 KB after removing the date library. Thanks Lena for the Temporal polyfill idea.",
    ],
  ],
}

const content: Dict<typeof en> = {
  en,
  ru: {
    description:
      "Masonry-раскладка на CSS Grid Lanes с запасным вариантом на колонках",
    intro:
      "По умолчанию auto использует CSS Grid Lanes, а в остальных браузерах заполняет колонки сверху вниз. Для ленты по дате выберите masonry с masonryRef. Режимы grid и staggered сохраняют порядок по строкам и работают без JavaScript.",
    browserSupport: "Поддержка браузеров",
    supportGridLanes:
      "Раскладывает элементы слева направо в самую короткую дорожку. Без неё сетка переходит на колонки.",
    supportMulticol:
      "Запасной вариант: элементы заполняют колонку сверху вниз, поэтому порядок чтения идёт по колонкам.",
    preview: "Превью",
    previewHint:
      "Цифры показывают порядок в разметке. С grid-lanes они идут слева направо, в запасном варианте сверху вниз по колонкам.",
    modeLabel: "Режим в вашем браузере:",
    modeLanes: "grid-lanes",
    modeColumns: "колонки (запасной)",
    photosLabel: "Фотографии из поездок",
    installation: "Установка",
    usage: "Использование",
    examples: "Примеры",
    notesTitle: "Стена заметок",
    notesText:
      "Текстовые карточки очень разной длины: классический случай для masonry. gap принимает любую CSS-длину.",
    gridTitle: "Ровные ряды",
    staggeredTitle: "Колонки со смещением",
    masonryTitle: "Masonry для ленты",
    masonryText:
      "В клиентском компоненте React 19 передайте ref для плотной раскладки в браузерах без Grid Lanes. Без ref они покажут ровную сетку. Оставьте карточкам естественную высоту.",
    staggeredText:
      "Смещение зависит от ширины контейнера. Меняйте его через --masonry-offset.",
    columnsTitle: "Всегда колонки",
    columnsText:
      'layout="columns" оставляет многоколоночную вёрстку даже там, где Grid Lanes есть. Пригодится, когда порядок сверху вниз важнее ровного нижнего края.',
    narrowTitle: "Узкие колонки, широкий отступ",
    narrowText:
      "minColumnWidth задаёт минимальную ширину колонки. Сколько колонок поместится, зависит от ширины контейнера.",
    props: "Пропсы",
    headers: {
      prop: "Проп",
      type: "Тип",
      default: "По умолчанию",
      description: "Описание",
    },
    pMin: "Минимальная ширина колонки числом в px или с единицей CSS. У staggered от одной до трёх колонок.",
    pGap: "Отступ между элементами: число в px или любая CSS-длина",
    pLayout:
      "auto выбирает дорожки или колонки, columns оставляет колонки, masonry сохраняет порядок, grid выравнивает ряды, staggered смещает колонки",
    pAs: 'Какой элемент рендерить, например ul вместе с MasonryItem as="li"',
    pClassName: "Дополнительные CSS-классы",
    components: "Компоненты",
    componentHeader: "Компонент",
    cGrid: "Контейнер. Каждый прямой потомок становится элементом сетки",
    cItem:
      "Необязательная обёртка для одного элемента: data-slot, блочное отображение и as (div, li, article, figure)",
    features: "Возможности",
    featureList: [
      [
        "По умолчанию без JavaScript",
        "раскладка выбирается в CSS через @supports, поэтому готова к первой отрисовке и не прыгает после гидратации",
      ],
      [
        "Семантичные списки",
        'as="ul" с MasonryItem as="li" сохраняет для скринридеров семантику списка',
      ],
      [
        "Допуск",
        "переменная --masonry-tolerance задаёт, насколько Grid Lanes держится за исходный порядок (по умолчанию 1em)",
      ],
      [
        "Легко переопределить",
        "стили лежат в @layer components, поэтому Tailwind-классы на сетке важнее",
      ],
    ],
    photos: [
      ["Туман над озером Блед", "Словения"],
      ["Трамвай 28 в сумерках", "Лиссабон"],
      ["Базальтовые столбы", "Рейнисфьяра, Исландия"],
      ["Чайные террасы", "Муннар, Индия"],
      ["Ночной рынок", "Тайбэй"],
      ["Гребень дюны", "Соссусвлей, Намибия"],
      ["Ледниковая пещера", "Ватнайёкюдль, Исландия"],
      ["Лавандовые поля", "Валансоль, Франция"],
      ["Портовые краны", "Роттердам"],
      ["Рисовые террасы", "Бали"],
      ["Крыши старого города", "Дубровник"],
      ["Северное сияние", "Тромсё, Норвегия"],
    ],
    notes: [
      [
        "Прия",
        "По итогам ретро: переносим стендап на 9:45, чтобы берлинцы успевали позавтракать.",
      ],
      ["Марко", "Экспорт в CSV сначала выкатываем за флагом."],
      [
        "Лена",
        "Что узнали на интервью с клиентами: чек-лист онбординга всем нравится, но ссылку для приглашения в команду никто не находит. Трое из пяти спросили, где добавить коллег. Давайте покажем её в пустом состоянии страницы участников и в приветственном письме.",
      ],
      [
        "Том",
        "Кто продлевает сертификат на стейджинге? Он истекает 3 декабря.",
      ],
      [
        "Айко",
        "Дизайн-ревью настроек готово. Осталось: контраст неактивных полей в тёмной теме и фокус на выборе аватара.",
      ],
      [
        "Сэм",
        "Пицца-пятница возвращается. Голосуйте за начинку в #office до четверга.",
      ],
      [
        "Йонас",
        "Черновик разбора вторничной очереди лежит в вики. Причина: лавина повторных запросов после сбоя DNS. Предлагаю случайную задержку между повторами и предохранитель на воркере вебхуков.",
      ],
      [
        "Прия",
        "Документ с OKR на первый квартал ждёт комментариев до пятницы.",
      ],
      [
        "Марко",
        "Бандл похудел на 38 КБ, когда мы убрали библиотеку дат. Спасибо Лене за идею с полифилом Temporal.",
      ],
    ],
  },
}

const photoShapes = [
  {
    ratio: "3 / 4",
    hue: 220,
    src: "https://images.unsplash.com/photo-1531248754726-cf131af6835f?w=600&q=70&auto=format&fit=crop",
  },
  {
    ratio: "4 / 3",
    hue: 35,
    src: "https://images.unsplash.com/photo-1601845699868-271441551717?w=600&q=70&auto=format&fit=crop",
  },
  {
    ratio: "2 / 3",
    hue: 260,
    src: "https://images.unsplash.com/photo-1751989802391-c3f8d586d851?w=600&q=70&auto=format&fit=crop",
  },
  {
    ratio: "1 / 1",
    hue: 140,
    src: "https://images.unsplash.com/photo-1637066812277-e73be8ba1fac?w=600&q=70&auto=format&fit=crop",
  },
  {
    ratio: "3 / 5",
    hue: 330,
    src: "https://images.unsplash.com/photo-1552993873-0dd1110e025f?w=600&q=70&auto=format&fit=crop",
  },
  {
    ratio: "16 / 9",
    hue: 45,
    src: "https://images.unsplash.com/photo-1578043401430-70c453f7f50e?w=600&q=70&auto=format&fit=crop",
  },
  {
    ratio: "4 / 5",
    hue: 200,
    src: "https://images.unsplash.com/photo-1742316946714-b06b7cb98e53?w=600&q=70&auto=format&fit=crop",
  },
  {
    ratio: "3 / 2",
    hue: 290,
    src: "https://images.unsplash.com/photo-1600759487717-62bbb608106e?w=600&q=70&auto=format&fit=crop",
  },
  {
    ratio: "9 / 16",
    hue: 15,
    src: "https://images.unsplash.com/photo-1707635649895-242ea947e888?w=600&q=70&auto=format&fit=crop",
  },
  {
    ratio: "5 / 4",
    hue: 110,
    src: "https://images.unsplash.com/photo-1557093793-d149a38a1be8?w=600&q=70&auto=format&fit=crop",
  },
  {
    ratio: "2 / 3",
    hue: 25,
    src: "https://images.unsplash.com/photo-1644401920454-c2d601f09d4f?w=600&q=70&auto=format&fit=crop",
  },
  {
    ratio: "1 / 1",
    hue: 165,
    src: "https://images.unsplash.com/photo-1536575367754-a8a6c27eed81?w=600&q=70&auto=format&fit=crop",
  },
]
const noteHues = [85, 200, 330, 140, 260, 45, 15, 85, 200]
const heights = [120, 200, 90, 160, 240, 110, 180, 130, 210, 100, 150, 190]

export async function generateMetadata({ params }: Props) {
  const { locale } = await params
  const t = content[locale as Locale]
  return pageMetadata({
    locale,
    path: "/docs/components/masonry-grid",
    title: "Masonry Grid",
    description: t.description,
  })
}

export default async function MasonryGridPage({ params }: Props) {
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
    { id: "components", title: t.components, level: 2 },
    { id: "features", title: t.features, level: 2 },
  ]

  const rows: [string, string, string, string][] = [
    ["minColumnWidth", "number | string", "240", t.pMin],
    ["gap", "number | string", "16", t.pGap],
    [
      "layout",
      '"auto" | "columns" | "masonry" | "grid" | "staggered"',
      '"auto"',
      t.pLayout,
    ],
    ["as", '"div" | "ul" | "ol" | "section"', '"div"', t.pAs],
    ["className", "string", "-", t.pClassName],
  ]

  const notesGrid = (
    <MasonryGrid minColumnWidth={200} gap="1.25rem" className="w-full">
      {t.notes.map(([author, text], index) => (
        <MasonryItem key={text}>
          <article
            className="relative rounded-lg border bg-[oklch(0.97_0.04_var(--note-hue))] p-4 pt-5 text-sm shadow-sm dark:bg-[oklch(0.27_0.04_var(--note-hue))]"
            style={{ "--note-hue": noteHues[index] } as CSSProperties}
          >
            <Pin
              aria-hidden="true"
              className="absolute top-2 right-2 size-3.5 rotate-45 text-muted-foreground"
            />
            <p className="leading-relaxed">{text}</p>
            <p className="mt-3 text-xs font-medium text-muted-foreground">
              {author}
            </p>
          </article>
        </MasonryItem>
      ))}
    </MasonryGrid>
  )

  const blocks = (
    layout: "auto" | "columns" | "masonry" | "grid" | "staggered",
  ) => (
    <MasonryGrid
      minColumnWidth={140}
      gap={24}
      layout={layout}
      className="w-full"
    >
      {heights.map((height, index) => (
        <MasonryItem key={`${height}-${index}`}>
          <div
            className="flex items-end justify-between rounded-md bg-muted p-2 font-mono text-xs text-muted-foreground"
            style={{ height }}
          >
            <span>{index + 1}</span>
            <span>{height}px</span>
          </div>
        </MasonryItem>
      ))}
    </MasonryGrid>
  )

  return (
    <DocsPage toc={toc}>
      <div className="space-y-8">
        <DocsPageNav title="Masonry Grid" />

        <p className="text-muted-foreground">{t.intro}</p>

        <BrowserSupport
          title={t.browserSupport}
          features={[
            { featureId: "grid-lanes", description: t.supportGridLanes },
            { featureId: "multi-column", description: t.supportMulticol },
          ]}
        />

        <div className="space-y-4">
          <h2 id="preview" className={h2}>
            {t.preview}
          </h2>
          <p className="text-sm text-muted-foreground">{t.previewHint}</p>
          {/* CSS-only mode indicator: the same @supports test the grid uses */}
          <p className="flex items-center gap-2 text-sm">
            <span className="text-muted-foreground">{t.modeLabel}</span>
            <span className="inline-flex items-center gap-1.5 rounded-full border px-2 py-0.5 font-mono text-xs supports-[display:grid-lanes]:hidden">
              <span className="size-1.5 rounded-full bg-muted-foreground" />
              {t.modeColumns}
            </span>
            <span className="hidden items-center gap-1.5 rounded-full border px-2 py-0.5 font-mono text-xs supports-[display:grid-lanes]:inline-flex">
              <span className="size-1.5 rounded-full bg-success" />
              {t.modeLanes}
            </span>
          </p>
          <div className="rounded-lg bg-muted/30 p-4 sm:p-6">
            <MasonryGrid
              as="ul"
              minColumnWidth={200}
              gap={12}
              aria-label={t.photosLabel}
            >
              {t.photos.map(([title, place], index) => {
                const shape = photoShapes[index]
                return (
                  <MasonryItem as="li" key={title}>
                    <figure className="group relative overflow-hidden rounded-xl border">
                      <img
                        src={shape.src}
                        alt={title}
                        loading="lazy"
                        decoding="async"
                        className="w-full object-cover transition-transform duration-500 group-hover:scale-105 motion-reduce:transition-none"
                        style={{
                          aspectRatio: shape.ratio,
                          backgroundColor: `oklch(0.6 0.1 ${shape.hue})`,
                        }}
                      />
                      <span className="absolute top-2 left-2 rounded-md bg-black/45 px-1.5 py-0.5 font-mono text-xs text-white tabular-nums">
                        {index + 1}
                      </span>
                      <figcaption className="absolute inset-x-0 bottom-0 bg-linear-to-t from-black/70 to-transparent p-3 pt-8 text-white">
                        <p className="text-sm font-medium">{title}</p>
                        <p className="flex items-center gap-1 text-xs text-white/80">
                          <MapPin aria-hidden="true" className="size-3" />
                          {place}
                        </p>
                      </figcaption>
                    </figure>
                  </MasonryItem>
                )
              })}
            </MasonryGrid>
          </div>
        </div>

        <div className="space-y-4">
          <h2 id="installation" className={h2}>
            {t.installation}
          </h2>
          <CodeInstall slug="masonry-grid" />
        </div>

        <div className="space-y-4">
          <h2 id="usage" className={h2}>
            {t.usage}
          </h2>
          <UsageCode
            slug="masonry-grid"
            react={`import { MasonryGrid, MasonryItem } from "@/components/ui/masonry-grid"

export function Gallery({ photos }) {
  return (
    <MasonryGrid as="ul" minColumnWidth={220} gap={12} aria-label="Photos">
      {photos.map((photo) => (
        <MasonryItem as="li" key={photo.id}>
          <img src={photo.src} alt={photo.alt} className="w-full rounded-xl" />
        </MasonryItem>
      ))}
    </MasonryGrid>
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
              <h3 className="mb-3 text-lg font-medium">{t.notesTitle}</h3>
              <p className="mb-4 text-sm text-muted-foreground">
                {t.notesText}
              </p>
              <div className="rounded-lg bg-muted/30 p-4 sm:p-6">
                {notesGrid}
              </div>
              <CodeBlock className="mt-4">{`<MasonryGrid minColumnWidth={200} gap="1.25rem">
  {notes.map((note) => (
    <MasonryItem key={note.id}>
      <article className="rounded-lg border p-4 text-sm">
        <p>{note.text}</p>
        <p className="mt-3 text-xs text-muted-foreground">{note.author}</p>
      </article>
    </MasonryItem>
  ))}
</MasonryGrid>`}</CodeBlock>
            </div>

            <div>
              <h3 className="mb-3 text-lg font-medium">{t.narrowTitle}</h3>
              <p className="mb-4 text-sm text-muted-foreground">
                {t.narrowText}
              </p>
              <div className="rounded-lg bg-muted/30 p-4 sm:p-6">
                {blocks("auto")}
              </div>
              <CodeBlock className="mt-4">{`<MasonryGrid minColumnWidth={140} gap={24}>
  {items.map((item) => (
    <MasonryItem key={item.id}>…</MasonryItem>
  ))}
</MasonryGrid>`}</CodeBlock>
            </div>

            <div>
              <h3 className="mb-3 text-lg font-medium">{t.masonryTitle}</h3>
              <p className="mb-4 text-sm text-muted-foreground">
                {t.masonryText}
              </p>
              <OrderedExample />
              <CodeBlock className="mt-4">{`"use client"
import { MasonryGrid, masonryRef } from "@/components/ui/masonry-grid"

export function Feed({ children }: { children: React.ReactNode }) {
  return <MasonryGrid layout="masonry" ref={masonryRef} minColumnWidth="14rem">{children}</MasonryGrid>
}`}</CodeBlock>
            </div>
            {(["grid", "staggered"] as const).map((mode) => (
              <div key={mode}>
                <h3 className="mb-3 text-lg font-medium">
                  {mode === "grid" ? t.gridTitle : t.staggeredTitle}
                </h3>
                {mode === "staggered" && (
                  <p className="mb-4 text-sm text-muted-foreground">
                    {t.staggeredText}
                  </p>
                )}
                <div className="rounded-lg bg-muted/30 p-4 sm:p-6">
                  {blocks(mode)}
                </div>
                <CodeBlock className="mt-4">{`<MasonryGrid layout="${mode}" minColumnWidth={140} gap={24}>{items}</MasonryGrid>`}</CodeBlock>
              </div>
            ))}
            <div>
              <h3 className="mb-3 text-lg font-medium">{t.columnsTitle}</h3>
              <p className="mb-4 text-sm text-muted-foreground">
                {t.columnsText}
              </p>
              <div className="rounded-lg bg-muted/30 p-4 sm:p-6">
                {blocks("columns")}
              </div>
              <CodeBlock className="mt-4">{`<MasonryGrid layout="columns" minColumnWidth={140} gap={24}>
  …
</MasonryGrid>`}</CodeBlock>
            </div>
          </div>
        </div>

        <div className="space-y-4">
          <h2 id="props" className={h2}>
            {t.props}
          </h2>
          <div className="overflow-x-auto rounded-lg border">
            <table className="w-full min-w-[500px] text-sm">
              <thead className="bg-muted">
                <tr>
                  <th className="p-3 text-left font-medium">
                    {t.headers.prop}
                  </th>
                  <th className="p-3 text-left font-medium">
                    {t.headers.type}
                  </th>
                  <th className="p-3 text-left font-medium">
                    {t.headers.default}
                  </th>
                  <th className="p-3 text-left font-medium">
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
          <h2 id="components" className={h2}>
            {t.components}
          </h2>
          <div className="overflow-hidden rounded-lg border">
            <table className="w-full text-sm">
              <thead className="bg-muted">
                <tr>
                  <th className="p-3 text-left font-medium">
                    {t.componentHeader}
                  </th>
                  <th className="p-3 text-left font-medium">
                    {t.headers.description}
                  </th>
                </tr>
              </thead>
              <tbody>
                <tr className="border-t">
                  <td className="p-3 font-mono text-xs">MasonryGrid</td>
                  <td className="p-3">{t.cGrid}</td>
                </tr>
                <tr className="border-t">
                  <td className="p-3 font-mono text-xs">MasonryItem</td>
                  <td className="p-3">{t.cItem}</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        <div className="space-y-4">
          <h2 id="features" className={h2}>
            {t.features}
          </h2>
          <ul className="list-inside list-disc space-y-2 text-muted-foreground">
            {t.featureList.map(([name, text]) => (
              <li key={name}>
                <strong className="text-foreground">{name}</strong>: {text}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </DocsPage>
  )
}
