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
  StoryPlayerControlledDemo,
  StoryPlayerPreviewDemo,
  StoryPlayerTransitionsDemo,
  StoryPlayerVideoDemo,
} from "./story-player-demo"

type Props = { params: Promise<{ locale: string }> }

const en = {
  title: "Story Player",
  description:
    "Stories-style player: a 9:16 card with segmented progress, tap zones and hold to pause.",
  intro:
    "A vertical card that plays photo and video slides one after another, like stories in a social app. Tap the left third to go back, the rest to go forward, press and hold to pause. The segment fill is a CSS animation, so there is no timer ticking on every frame, and a small client script only handles taps, keys, visibility and video.",
  browserSupport: "Browser Support",
  inertDescription:
    "Slides that are not on screen are inert, so Tab and screen readers skip them. Without support they stay hidden with visibility, so only focus order is affected.",
  observerDescription:
    "Autoplay runs only while the player is visible. Without support the player plays as soon as it is mounted.",
  preview: "Preview",
  installation: "Installation",
  usage: "Usage",
  examples: "Examples",
  videoTitle: "Video slide and per-slide duration",
  videoText:
    "The type is detected from the extension (or set type). A video is muted and its slide lasts as long as the file; a photo takes duration, and a slide can override it with its own duration.",
  transitionsTitle: "Transitions",
  transitionsText:
    'transition accepts "fade" (default), "slide" and "blur". Three players side by side, each with 3-second slides.',
  controlledTitle: "Manual control with a ref",
  controlledText:
    "With autoplay={false} the player waits. A ref exposes next, prev, goTo, play and pause, and onChange and onEnd report progress. Here loop is off, so the last slide fires onEnd.",
  props: "Props",
  propsHeaders: {
    prop: "Prop",
    type: "Type",
    default: "Default",
    description: "Description",
  },
  propSlides: "Slides to play (required)",
  propAuthor: "Name in the header (required)",
  propAvatar: "Avatar URL. Without it the initials of the author are shown",
  propMeta: 'Small text next to the name, e.g. "2h"',
  propDuration: "Default time per photo slide in milliseconds",
  propAutoplay:
    "Play while the player is on screen. Off under reduced motion until play() or the button",
  propLoop:
    "Start over after the last slide. When off, onEnd is called and the player stops",
  propTransition: "How slides change",
  propKenBurns: "Slow zoom and drift of photos (CSS)",
  propLabels: "Texts, all optional, English by default",
  propOnChange: "Called with the new index when the slide changes",
  propOnEnd: "Called after the last slide when loop is off",
  propRef: "Handle with next, prev, goTo, play and pause",
  propClassName:
    "Extra classes. The width follows the container up to max-w-[340px]; override it here. The height comes from aspect-9/16",
  slideTitle: "Slide fields",
  slideRows: [
    ["src", "string", "-", "Image or video URL (required)"],
    [
      "type",
      '"image" | "video"',
      "by extension",
      "mp4, webm, mov, m4v and ogv count as video",
    ],
    ["title", "string", "-", "Caption at the bottom"],
    ["subtitle", "string", "-", "Smaller line under the title"],
    [
      "duration",
      "number",
      "duration prop or video length",
      "Milliseconds for this slide",
    ],
    [
      "alt",
      "string",
      "title",
      "Alt text of an image, accessible name of a video",
    ],
    ["poster", "string", "-", "Poster of a video slide"],
  ] as [string, string, string, string][],
  labelsTitle: "Labels",
  labelsText:
    "story, roleDescription, previous, next, pause, play and slide. The slide template replaces {current} and {total}.",
  accessibilityTitle: "Accessibility",
  accessibilityItems: [
    'The player is a group with aria-roledescription="story" and the name "Story: author". Each slide is a group named "Slide N of M"; slides that are not current are inert.',
    "Tap zones are real buttons with labels, so Tab and Enter work. With focus on the player, the arrow keys go back and forward and Space pauses or resumes.",
    "A visible pause button is always in the header and changes its label to Play.",
    "A polite live region announces Slide N of M only after manual navigation (tap, keys, ref), so autoplay does not talk over a screen reader.",
    "Images take alt from alt or the title; a video takes it as its accessible name. Avatars are decorative.",
  ],
  reducedTitle: "Reduced motion and pausing",
  reducedItems: [
    "With prefers-reduced-motion: reduce the Ken Burns drift is removed and slides switch without a transition.",
    "Autoplay is off by default under reduced motion: the player starts on the first slide with the active segment shown filled, and navigation is manual. play(), Space or the pause button start it on purpose.",
    "Autoplay also waits until the player is at least a quarter visible and pauses when the tab is hidden.",
    "Holding a press on a tap zone for about 200 ms pauses the timer and the video; releasing resumes and is not counted as a tap.",
  ],
  notesTitle: "Notes",
  notesItems: [
    "The progress is the source of truth: a video that stalls shows as buffering and pauses the fill, but a video may drift by a fraction of a second from the segment.",
    "Callbacks are plain functions, so pass them from a client component.",
    "Photos load lazily and the next slide is preloaded. Use 720x1280 images for a 340 px card.",
  ],
}

const content: Dict<typeof en> = {
  en,
  ru: {
    title: "Story Player",
    description:
      "Плеер историй: карточка 9:16 с сегментным прогрессом, тап-зонами и паузой удержанием.",
    intro:
      "Вертикальная карточка, которая проигрывает фото и видео подряд, как истории в соцсети. Левая треть возвращает назад, остальное листает вперёд, нажатие с удержанием ставит на паузу. Заполнение сегмента это CSS-анимация, поэтому таймер не тикает каждый кадр, а небольшой клиентский скрипт отвечает только за тапы, клавиши, видимость и видео.",
    browserSupport: "Поддержка браузеров",
    inertDescription:
      "Слайды вне экрана становятся inert, поэтому Tab и скринридеры их пропускают. Без поддержки они остаются скрытыми через visibility, страдает только порядок фокуса.",
    observerDescription:
      "Автоплей идёт, только пока плеер виден. Без поддержки плеер играет сразу после монтирования.",
    preview: "Превью",
    installation: "Установка",
    usage: "Использование",
    examples: "Примеры",
    videoTitle: "Видео-слайд и своя длительность",
    videoText:
      "Тип определяется по расширению (или задайте type). Видео идёт без звука, и слайд длится столько же, сколько файл; фото берёт duration, а слайд может переопределить его своим duration.",
    transitionsTitle: "Переходы",
    transitionsText:
      'transition принимает "fade" (по умолчанию), "slide" и "blur". Три плеера рядом, слайды по 3 секунды.',
    controlledTitle: "Ручное управление через ref",
    controlledText:
      "С autoplay={false} плеер ждёт. Через ref доступны next, prev, goTo, play и pause, а onChange и onEnd сообщают о ходе. Здесь loop выключен, поэтому последний слайд вызывает onEnd.",
    props: "Пропсы",
    propsHeaders: {
      prop: "Проп",
      type: "Тип",
      default: "По умолчанию",
      description: "Описание",
    },
    propSlides: "Слайды (обязателен)",
    propAuthor: "Имя в шапке (обязателен)",
    propAvatar: "URL аватара. Без него показываются инициалы автора",
    propMeta: 'Мелкий текст рядом с именем, например "2 ч"',
    propDuration: "Время одного фото-слайда по умолчанию, в миллисекундах",
    propAutoplay:
      "Играть, пока плеер на экране. При reduced motion выключен до play() или кнопки",
    propLoop:
      "Начинать заново после последнего слайда. Если выключен, вызывается onEnd и плеер останавливается",
    propTransition: "Как меняются слайды",
    propKenBurns: "Медленный зум и дрейф фото (CSS)",
    propLabels: "Тексты, все необязательны, по умолчанию английские",
    propOnChange: "Вызывается с новым индексом при смене слайда",
    propOnEnd: "Вызывается после последнего слайда при loop=false",
    propRef: "Объект с методами next, prev, goTo, play и pause",
    propClassName:
      "Дополнительные классы. Ширина следует контейнеру до max-w-[340px]; переопределяйте здесь. Высоту задаёт aspect-9/16",
    slideTitle: "Поля слайда",
    slideRows: [
      ["src", "string", "-", "URL картинки или видео (обязателен)"],
      [
        "type",
        '"image" | "video"',
        "по расширению",
        "mp4, webm, mov, m4v и ogv считаются видео",
      ],
      ["title", "string", "-", "Подпись внизу"],
      ["subtitle", "string", "-", "Строка мельче под заголовком"],
      [
        "duration",
        "number",
        "проп duration или длина видео",
        "Миллисекунды для этого слайда",
      ],
      ["alt", "string", "title", "Alt картинки, доступное имя видео"],
      ["poster", "string", "-", "Постер видео-слайда"],
    ] as [string, string, string, string][],
    labelsTitle: "Тексты",
    labelsText:
      "story, roleDescription, previous, next, pause, play и slide. В шаблоне slide подставляются {current} и {total}.",
    accessibilityTitle: "Доступность",
    accessibilityItems: [
      'Плеер это группа с aria-roledescription="story" и именем "Story: автор". Каждый слайд это группа "Slide N of M"; неактивные слайды inert.',
      "Тап-зоны это настоящие кнопки с подписями, поэтому работают Tab и Enter. При фокусе на плеере стрелки листают назад и вперёд, а Пробел ставит на паузу или продолжает.",
      "Видимая кнопка паузы всегда в шапке, её подпись меняется на Play.",
      "Вежливая live-область объявляет Slide N of M только после ручной навигации (тап, клавиши, ref), поэтому автоплей не мешает скринридеру.",
      "Картинки берут alt из alt или заголовка; у видео это доступное имя. Аватары декоративные.",
    ],
    reducedTitle: "Reduced motion и паузы",
    reducedItems: [
      "При prefers-reduced-motion: reduce убирается дрейф Ken Burns, а слайды меняются без перехода.",
      "При reduced motion автоплей по умолчанию выключен: плеер стоит на первом слайде с залитым активным сегментом, навигация ручная. play(), Пробел или кнопка паузы запускают его осознанно.",
      "Автоплей также ждёт, пока плеер виден хотя бы на четверть, и ставится на паузу при скрытой вкладке.",
      "Удержание нажатия на тап-зоне около 200 мс ставит на паузу таймер и видео; отпускание продолжает и не считается тапом.",
    ],
    notesTitle: "Заметки",
    notesItems: [
      "Прогресс считается по анимации: зависшее видео показывается как буферизация и останавливает заполнение, но видео может отставать от сегмента на доли секунды.",
      "Колбэки это обычные функции, передавайте их из клиентского компонента.",
      "Фото грузятся лениво, следующий слайд подгружается заранее. Для карточки 340 px берите картинки 720x1280.",
    ],
  },
}

export async function generateMetadata({ params }: Props) {
  const { locale } = await params
  const t = content[locale as Locale]
  return pageMetadata({
    locale,
    path: "/docs/components/story-player",
    title: t.title,
    description: t.description,
  })
}

const h2 = "scroll-m-20 border-b pb-2 text-2xl font-semibold tracking-tight"

export default async function StoryPlayerPage({ params }: Props) {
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
    { id: "accessibility", title: t.accessibilityTitle, level: 2 },
    { id: "reduced-motion", title: t.reducedTitle, level: 2 },
    { id: "notes", title: t.notesTitle, level: 2 },
  ]

  const rows: [string, string, string, string][] = [
    ["slides", "StoryPlayerSlide[]", "-", t.propSlides],
    ["author", "string", "-", t.propAuthor],
    ["avatar", "string", "-", t.propAvatar],
    ["meta", "string", "-", t.propMeta],
    ["duration", "number", "5000", t.propDuration],
    ["autoplay", "boolean", "true", t.propAutoplay],
    ["loop", "boolean", "true", t.propLoop],
    ["transition", '"fade" | "slide" | "blur"', '"fade"', t.propTransition],
    ["kenBurns", "boolean", "true", t.propKenBurns],
    ["labels", "Partial<StoryPlayerLabels>", "-", t.propLabels],
    ["onChange", "(index: number) => void", "-", t.propOnChange],
    ["onEnd", "() => void", "-", t.propOnEnd],
    ["ref", "Ref<StoryPlayerHandle>", "-", t.propRef],
    ["className", "string", "-", t.propClassName],
  ]

  const table = (data: [string, string, string, string][]) => (
    <div className="overflow-x-auto rounded-lg border">
      <table className="w-full min-w-[500px] text-sm">
        <thead className="bg-muted">
          <tr>
            <th className="p-3 text-left font-medium">{t.propsHeaders.prop}</th>
            <th className="p-3 text-left font-medium">{t.propsHeaders.type}</th>
            <th className="p-3 text-left font-medium">
              {t.propsHeaders.default}
            </th>
            <th className="p-3 text-left font-medium">
              {t.propsHeaders.description}
            </th>
          </tr>
        </thead>
        <tbody>
          {data.map(([name, type, def, description]) => (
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
  )

  const list = (items: string[]) => (
    <ul className="list-disc space-y-2 pl-6 text-sm text-muted-foreground">
      {items.map((item) => (
        <li key={item}>{item}</li>
      ))}
    </ul>
  )

  const example = (
    title: string,
    text: string,
    demo: React.ReactNode,
    code: string,
  ) => (
    <div>
      <h3 className="mb-3 text-lg font-medium">{title}</h3>
      <p className="mb-4 text-sm text-muted-foreground">{text}</p>
      <div className="flex justify-center rounded-lg bg-muted/30 py-8">
        {demo}
      </div>
      <CodeBlock className="mt-4">{code}</CodeBlock>
    </div>
  )

  return (
    <DocsPage toc={toc}>
      <div className="space-y-8">
        <DocsPageNav title={t.title} />

        <p className="text-muted-foreground">{t.intro}</p>

        <BrowserSupport
          title={t.browserSupport}
          features={[
            { featureId: "inert", description: t.inertDescription },
            {
              featureId: "intersection-observer",
              description: t.observerDescription,
            },
          ]}
        />

        <div className="space-y-4">
          <h2 id="preview" className={h2}>
            {t.preview}
          </h2>
          <div className="flex justify-center rounded-lg bg-muted/30 py-12">
            <div className="w-full max-w-[340px] px-4">
              <StoryPlayerPreviewDemo />
            </div>
          </div>
        </div>

        <div className="space-y-4">
          <h2 id="installation" className={h2}>
            {t.installation}
          </h2>
          <CodeInstall slug="story-player" />
        </div>

        <div className="space-y-4">
          <h2 id="usage" className={h2}>
            {t.usage}
          </h2>
          <UsageCode
            slug="story-player"
            react={`import { StoryPlayer } from "@/components/ui/story-player"

const slides = [
  { src: "/stories/dawn.webp", title: "First light", alt: "Clouds in a valley" },
  { src: "/stories/hills.mp4", title: "Sun over the hills" },
  { src: "/stories/lake.webp", duration: 7000 },
]

export default function Example() {
  return (
    <StoryPlayer
      slides={slides}
      author="Mei Tanaka"
      avatar="/avatars/mei.webp"
      meta="2h"
      className="max-w-[340px]"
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
            {example(
              t.videoTitle,
              t.videoText,
              <div className="w-full max-w-[340px] px-4">
                <StoryPlayerVideoDemo />
              </div>,
              `const slides = [
  { src: "/stories/hills.mp4", poster: "/stories/hills.webp" }, // length of the file
  { src: "/stories/peaks.webp", duration: 3000 },
]

<StoryPlayer slides={slides} author="Mei Tanaka" />`,
            )}
            {example(
              t.transitionsTitle,
              t.transitionsText,
              <StoryPlayerTransitionsDemo />,
              `<StoryPlayer slides={slides} author="Mei" transition="slide" duration={3000} className="w-44" />
{/* "fade" | "slide" | "blur" */}`,
            )}
            {example(
              t.controlledTitle,
              t.controlledText,
              <StoryPlayerControlledDemo />,
              `const ref = React.useRef<StoryPlayerHandle>(null)

<StoryPlayer
  ref={ref}
  slides={slides}
  author="Mei Tanaka"
  autoplay={false}
  loop={false}
  onChange={(index) => console.log(index)}
  onEnd={() => console.log("done")}
/>
<Button onClick={() => ref.current?.play()}>Play</Button>
<Button onClick={() => ref.current?.goTo(2)}>Go to 3</Button>`,
            )}
          </div>
        </div>

        <div className="space-y-4">
          <h2 id="props" className={h2}>
            {t.props}
          </h2>
          {table(rows)}
          <h3 className="text-lg font-medium">{t.slideTitle}</h3>
          {table(t.slideRows)}
          <h3 className="text-lg font-medium">{t.labelsTitle}</h3>
          <p className="text-sm text-muted-foreground">{t.labelsText}</p>
        </div>

        <div className="space-y-4">
          <h2 id="accessibility" className={h2}>
            {t.accessibilityTitle}
          </h2>
          {list(t.accessibilityItems)}
        </div>

        <div className="space-y-4">
          <h2 id="reduced-motion" className={h2}>
            {t.reducedTitle}
          </h2>
          {list(t.reducedItems)}
        </div>

        <div className="space-y-4">
          <h2 id="notes" className={h2}>
            {t.notesTitle}
          </h2>
          {list(t.notesItems)}
        </div>
      </div>
    </DocsPage>
  )
}
