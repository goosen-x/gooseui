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
  DeviceFrameFinishesDemo,
  DeviceFrameFoldableDemo,
  DeviceFrameLandscapeDemo,
  DeviceFrameLiveDemo,
  DeviceFramePreviewDemo,
  DeviceFrameScrollableDemo,
  DeviceFrameStaticDemo,
} from "./device-frame-demo"

type Props = { params: Promise<{ locale: string }> }

const en = {
  title: "Device Frame",
  description:
    "A 3D phone mockup drawn with CSS: put any content on its screen.",
  intro:
    "A phone mockup made of CSS layers, with no images, canvas or WebGL: a metal body with an edge sheen, a black bezel, a Dynamic Island, side buttons, a glass glare that follows the angle and a soft contact shadow. An image, a video, an iframe or a live component goes on the screen. Besides the classic phone there is a foldable that opens from a narrow cover screen into a wide inner one. The markup comes from the server; bobbing, the hover lift and the intro are plain CSS, and a small client island only writes the pointer rotation into CSS variables.",
  browserSupport: "Browser Support",
  featureContainer:
    "The whole phone is sized in cqw from the width of its root, so it scales as one piece.",
  feature3d:
    "perspective, preserve-3d and backface-visibility build the body and its thickness from stacked layers.",
  featureProperty:
    "Registered number variables let the tilt, the intro spin and the glare ease together. Without it the rotation still works but changes in steps.",
  featureObserver:
    "Starts the intro on the first appearance and pauses the bobbing off screen. Without it the intro is skipped.",
  featureTrig:
    "sin() gives the foldable its swing and the shade on the moving leaf halfway through the fold. Without it the body only changes its width.",
  preview: "Preview",
  installation: "Installation",
  usage: "Usage",
  examples: "Examples",
  finishesTitle: "Finishes",
  finishesText:
    'finish is "black", "titanium", "silver", "gold" or "blue". These are decorative palettes; override one color with --device-frame in style.',
  landscapeTitle: "Landscape with video",
  landscapeText:
    'orientation="landscape" turns the body, not the content: the screen changes its proportions and the picture stays upright. The width you set is the long side.',
  foldableTitle: "Foldable",
  foldableText:
    'model="foldable" draws a book-style foldable: closed it shows the cover screen with the hinge spine on the left and a punch-hole camera, open it shows a wide inner screen with a crease in the middle. folded switches the state, the body opens with a CSS transition. The content stays mounted and only gets more width, so a container query on the screen can turn one column into two panes.',
  scrollableTitle: "Scrollable screen",
  scrollableText:
    "scrollable makes the screen scroll natively with the wheel, touch and keys. Switches and buttons inside work as usual, and dragging never takes over the content.",
  liveTitle: "A live component inside",
  liveText:
    "Anything fits on the screen, here a StoryPlayer. Give it size-full and no radius so it fills the glass.",
  staticTitle: "Static",
  staticText:
    "Turn the motion off and set the angle yourself: the phone is just a still mockup.",
  props: "Props",
  propsHeaders: {
    prop: "Prop",
    type: "Type",
    default: "Default",
    description: "Description",
  },
  propChildren:
    "Content of the screen: image, video, iframe or any component. Wins over src",
  propSrc: "Shortcut for a picture on the screen",
  propAlt: "Alt text of the src picture. Empty means decorative",
  propFinish: "Body palette",
  propModel:
    '"phone" is a classic slab, "foldable" a book-style phone that folds in half',
  propFolded:
    "Foldable only: true shows the closed phone with the cover screen, false the open one. The change is animated",
  propOrientation:
    "The body rotates; the content stays upright and gets the new proportions. Ignored by the foldable",
  propIsland: "Dynamic Island cut-out; a punch-hole camera on the foldable",
  propBezel: "Black bezel thickness in percent of the short side of the phone",
  propTilt:
    "Degrees the phone leans toward the mouse (mouse and pen). 0 turns it off",
  propLift: "Rises a little on hover, CSS only",
  propFloat: "Slow bobbing at rest, CSS only; paused off screen",
  propDrag:
    "Rotate by dragging the frame, or anywhere on the screen with Alt held. Springs back on release",
  propIntro: "Fades and spins in the first time the phone scrolls into view",
  propPerspective:
    "Viewer distance in phone widths. Smaller values give a stronger 3D effect",
  propRotate: "Initial rotation in degrees, around each axis",
  propScrollable: "The screen scrolls vertically",
  propScreenLabel: "Accessible name of the scrollable screen",
  propClassName:
    "Extra classes. Set the width here (w-60 by default, w-80 for the foldable): the short side in portrait, the long side in landscape, the open width of the foldable",
  cssVars: "CSS variables",
  cssVarsText:
    "Override them through style. --device-frame is the body color (the light and dark tones of the edge are derived from it), --device-bezel-color is the bezel, --device-screen is the color behind the content (black by default), --device-shadow is the contact shadow.",
  interactionTitle: "Interaction",
  interactionItems: [
    "Tilt: the phone leans toward a mouse or pen over it. Touch does not tilt.",
    "Lift: on hover the phone rises and the shadow shrinks, in CSS with :hover.",
    "Drag: press and drag the metal rim or the black bezel. Over the screen it works only with Alt held, because the screen belongs to its content: scrolling, clicks, links and video controls are never intercepted. With src (a plain picture) the whole screen drags.",
    "A press that does not move 4 px stays a normal click. After a real drag the click is swallowed.",
    "The wheel is never intercepted.",
  ],
  accessibilityTitle: "Accessibility",
  accessibilityItems: [
    "The body, bezel, island, glare, buttons and shadow are aria-hidden. The content on the screen stays in the accessibility tree.",
    "With src the picture is a normal img: pass alt, or leave it empty for a decorative one.",
    "A scrollable screen is a labeled region that Tab can focus, so the keyboard scrolls it.",
    "prefers-reduced-motion: reduce stops the bobbing, the lift, the tilt, the drag and the intro; the phone is still, at its initial angle. The foldable switches between closed and open without the animation.",
    "folded is only a visual state. Drive it from a real control (a ToggleGroup or a Button) outside the frame; the phone itself is not a button.",
    "Dragging is pointer-only decoration; nothing in the content depends on it.",
  ],
  notesTitle: "Notes",
  notesItems: [
    "The screen is a size container (container-type: inline-size), so content can size itself with cqw units against the glass.",
    "The thickness is eight stacked layers. At large angles the side can look slightly stepped, so dragging is limited to 75° around Y and 45° around X.",
    "With intro the phone is hidden until it first scrolls into view. Without JavaScript it is shown right away.",
    "Colors of the body are CSS variables; overriding them with a Tailwind class does not work, use the style prop.",
    "The foldable keeps the size of the open phone (146 by 104) in both states, so folding never shifts the layout; closed, it takes the middle half of that box. The swing and the shade during the transition need CSS trig functions; without them the body only changes its width.",
    "orientation does not apply to the foldable: closed is always portrait and open is always the wide inner screen. Every other prop (finish, tilt, drag, lift, float, intro, rotate, scrollable, src) works with both models.",
  ],
}

const content: Dict<typeof en> = {
  en,
  ru: {
    title: "Device Frame",
    description:
      "Объёмный мокап телефона на CSS: на экран кладётся любой контент.",
    intro:
      "Мокап телефона из CSS-слоёв, без картинок, canvas и WebGL: металлический корпус с бликом по краю, чёрная рамка, Dynamic Island, боковые кнопки, стеклянный блик, который следует за углом, и мягкая контактная тень. На экран кладётся изображение, видео, iframe или живой компонент. Кроме обычного телефона есть складной: он раскрывается из узкого внешнего экрана в широкий внутренний. Разметка приходит с сервера; покачивание, подъём при наведении и вступление это обычный CSS, а маленький клиентский остров только пишет поворот от курсора в CSS-переменные.",
    browserSupport: "Поддержка браузерами",
    featureContainer:
      "Весь телефон измеряется в cqw от ширины корня, поэтому масштабируется целиком.",
    feature3d:
      "perspective, preserve-3d и backface-visibility строят корпус и его толщину из стопки слоёв.",
    featureProperty:
      "Зарегистрированные числовые переменные позволяют наклону, вращению при вступлении и блику плавно меняться вместе. Без них поворот работает, но меняется ступенями.",
    featureObserver:
      "Запускает вступление при первом появлении и ставит покачивание на паузу вне экрана. Без него вступление пропускается.",
    featureTrig:
      "sin() даёт складному поворот и тень на подвижной створке в середине раскрытия. Без него корпус только меняет ширину.",
    preview: "Превью",
    installation: "Установка",
    usage: "Использование",
    examples: "Примеры",
    finishesTitle: "Отделки",
    finishesText:
      'finish: "black", "titanium", "silver", "gold" или "blue". Это декоративные палитры; один цвет переопределяется через --device-frame в style.',
    landscapeTitle: "Ландшафт с видео",
    landscapeText:
      'orientation="landscape" поворачивает корпус, а не контент: экран меняет пропорции, картинка остаётся прямой. Заданная ширина это длинная сторона.',
    foldableTitle: "Складной",
    foldableText:
      'model="foldable" рисует складной телефон-книжку: сложенный показывает внешний экран с корешком шарнира слева и камерой в вырезе, раскрытый показывает широкий внутренний экран со складкой посередине. folded переключает состояние, корпус раскрывается CSS-переходом. Контент не перемонтируется и только получает больше ширины, поэтому контейнерный запрос на экране превращает одну колонку в две панели.',
    scrollableTitle: "Прокручиваемый экран",
    scrollableText:
      "scrollable включает нативную прокрутку экрана колесом, касанием и клавишами. Переключатели и кнопки внутри работают как обычно, а перетаскивание никогда не перехватывает контент.",
    liveTitle: "Живой компонент внутри",
    liveText:
      "На экран ложится что угодно, здесь StoryPlayer. Дайте ему size-full и уберите скругление, чтобы он заполнил стекло.",
    staticTitle: "Статичный",
    staticText:
      "Выключите движение и задайте угол сами: телефон остаётся неподвижным мокапом.",
    props: "Пропсы",
    propsHeaders: {
      prop: "Проп",
      type: "Тип",
      default: "По умолчанию",
      description: "Описание",
    },
    propChildren:
      "Содержимое экрана: изображение, видео, iframe или любой компонент. Приоритетнее src",
    propSrc: "Короткий путь для картинки на экране",
    propAlt: "Альтернативный текст картинки src. Пустой значит декоративная",
    propFinish: "Палитра корпуса",
    propModel:
      '"phone" обычный телефон-моноблок, "foldable" складной телефон-книжка',
    propFolded:
      "Только для складного: true показывает сложенный телефон с внешним экраном, false раскрытый. Смена анимируется",
    propOrientation:
      "Поворачивается корпус; контент остаётся прямым и получает новые пропорции. У складного игнорируется",
    propIsland: "Вырез Dynamic Island; у складного камера в вырезе экрана",
    propBezel: "Толщина чёрной рамки в процентах от короткой стороны телефона",
    propTilt:
      "Градусы наклона телефона к мыши (мышь и перо). 0 выключает наклон",
    propLift: "Небольшой подъём при наведении, только CSS",
    propFloat: "Медленное покачивание в покое, только CSS; вне экрана на паузе",
    propDrag:
      "Поворот перетаскиванием рамки или в любом месте экрана с зажатым Alt. После отпускания возвращается",
    propIntro:
      "Появляется с затуханием и поворотом при первом попадании в зону видимости",
    propPerspective:
      "Расстояние до зрителя в ширинах телефона. Чем меньше, тем сильнее 3D",
    propRotate: "Начальный поворот в градусах вокруг каждой оси",
    propScrollable: "Экран прокручивается по вертикали",
    propScreenLabel: "Доступное имя прокручиваемого экрана",
    propClassName:
      "Дополнительные классы. Ширина задаётся здесь (по умолчанию w-60, у складного w-80): короткая сторона в портрете, длинная в ландшафте, ширина раскрытого складного",
    cssVars: "CSS-переменные",
    cssVarsText:
      "Переопределяются через style. --device-frame цвет корпуса (светлый и тёмный тона кромки считаются от него), --device-bezel-color рамка, --device-screen цвет за контентом (по умолчанию чёрный), --device-shadow контактная тень.",
    interactionTitle: "Взаимодействие",
    interactionItems: [
      "Наклон: телефон наклоняется к мыши или перу над ним. Касание не наклоняет.",
      "Подъём: при наведении телефон приподнимается, тень уменьшается; это CSS с :hover.",
      "Перетаскивание: нажмите и потяните металлический ободок или чёрную рамку. Над экраном оно работает только с зажатым Alt, потому что экран принадлежит контенту: прокрутка, клики, ссылки и элементы управления видео не перехватываются. С src (простая картинка) тянется весь экран.",
      "Нажатие без сдвига на 4 px остаётся обычным кликом. После настоящего перетаскивания клик гасится.",
      "Колесо не перехватывается никогда.",
    ],
    accessibilityTitle: "Доступность",
    accessibilityItems: [
      "Корпус, рамка, остров, блик, кнопки и тень скрыты через aria-hidden. Контент на экране остаётся в дереве доступности.",
      "С src картинка это обычный img: передайте alt или оставьте пустым для декоративной.",
      "Прокручиваемый экран это именованный регион, который берёт фокус по Tab, поэтому клавиатура его прокручивает.",
      "prefers-reduced-motion: reduce отключает покачивание, подъём, наклон, перетаскивание и вступление; телефон неподвижен, в начальном угле. Складной переключается между состояниями без анимации.",
      "folded это только визуальное состояние. Управляйте им настоящим контролом (ToggleGroup или Button) снаружи рамки; сам телефон не кнопка.",
      "Перетаскивание это декорация для указателя; от него ничего в контенте не зависит.",
    ],
    notesTitle: "Заметки",
    notesItems: [
      "Экран это size-контейнер (container-type: inline-size), поэтому контент может задавать размеры в cqw относительно стекла.",
      "Толщина это восемь слоёв в стопке. На больших углах бок может выглядеть слегка ступенчатым, поэтому перетаскивание ограничено 75° вокруг Y и 45° вокруг X.",
      "С intro телефон скрыт до первого появления в зоне видимости. Без JavaScript он показывается сразу.",
      "Цвета корпуса это CSS-переменные; переопределить их классом Tailwind не получится, используйте проп style.",
      "Складной в обоих состояниях занимает размер раскрытого телефона (146 на 104), поэтому складывание не сдвигает вёрстку; сложенный занимает среднюю половину этой коробки. Поворот и тень во время перехода требуют тригонометрических функций CSS; без них корпус только меняет ширину.",
      "orientation к складному не применяется: сложенный всегда портретный, раскрытый всегда широкий. Остальные пропсы (finish, tilt, drag, lift, float, intro, rotate, scrollable, src) работают с обеими моделями.",
    ],
  },
}

export async function generateMetadata({ params }: Props) {
  const { locale } = await params
  const t = content[locale as Locale]
  return pageMetadata({
    locale,
    path: "/docs/components/device-frame",
    title: t.title,
    description: t.description,
  })
}

const h2 = "scroll-m-20 border-b pb-2 text-2xl font-semibold tracking-tight"

export default async function DeviceFramePage({ params }: Props) {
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
    { id: "interaction", title: t.interactionTitle, level: 2 },
    { id: "accessibility", title: t.accessibilityTitle, level: 2 },
    { id: "notes", title: t.notesTitle, level: 2 },
  ]

  const rows: [string, string, string, string][] = [
    ["children", "ReactNode", "-", t.propChildren],
    ["src", "string", "-", t.propSrc],
    ["alt", "string", '""', t.propAlt],
    [
      "finish",
      '"black" | "titanium" | "silver" | "gold" | "blue"',
      '"black"',
      t.propFinish,
    ],
    ["model", '"phone" | "foldable"', '"phone"', t.propModel],
    ["folded", "boolean", "false", t.propFolded],
    [
      "orientation",
      '"portrait" | "landscape"',
      '"portrait"',
      t.propOrientation,
    ],
    ["island", "boolean", "true", t.propIsland],
    ["bezel", "number", "3.4", t.propBezel],
    ["tilt", "number", "10", t.propTilt],
    ["lift", "boolean", "true", t.propLift],
    ["float", "boolean", "true", t.propFloat],
    ["drag", "boolean", "true", t.propDrag],
    ["intro", "boolean", "false", t.propIntro],
    ["perspective", "number", "5", t.propPerspective],
    ["rotateX / rotateY / rotateZ", "number", "0", t.propRotate],
    ["scrollable", "boolean", "false", t.propScrollable],
    ["screenLabel", "string", '"Device screen"', t.propScreenLabel],
    ["className", "string", '"w-60"', t.propClassName],
  ]

  const example = (
    title: string,
    text: string,
    demo: React.ReactNode,
    code: string,
  ) => (
    <div>
      <h3 className="mb-3 text-lg font-medium">{title}</h3>
      <p className="mb-4 text-sm text-muted-foreground">{text}</p>
      <div className="flex justify-center overflow-hidden rounded-lg bg-muted/30 py-10">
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
            { featureId: "container-queries", description: t.featureContainer },
            { featureId: "transforms3d", description: t.feature3d },
            {
              featureId: "registered-custom-properties",
              description: t.featureProperty,
            },
            {
              featureId: "intersection-observer",
              description: t.featureObserver,
            },
            { featureId: "trig-functions", description: t.featureTrig },
          ]}
        />

        <div className="space-y-4">
          <h2 id="preview" className={h2}>
            {t.preview}
          </h2>
          <div className="flex justify-center overflow-hidden rounded-lg bg-muted/30 py-14">
            <DeviceFramePreviewDemo />
          </div>
        </div>

        <div className="space-y-4">
          <h2 id="installation" className={h2}>
            {t.installation}
          </h2>
          <CodeInstall slug="device-frame" />
        </div>

        <div className="space-y-4">
          <h2 id="usage" className={h2}>
            {t.usage}
          </h2>
          <UsageCode
            slug="device-frame"
            react={`import { DeviceFrame } from "@/components/ui/device-frame"

export default function Example() {
  return (
    <DeviceFrame className="w-60" finish="titanium">
      <video
        src="/story.mp4"
        autoPlay
        muted
        loop
        playsInline
        className="size-full object-cover"
      />
    </DeviceFrame>
  )
}

// A plain picture
<DeviceFrame src="/screenshot.webp" alt="Dashboard on a phone" />`}
          />
        </div>

        <div className="space-y-4">
          <h2 id="examples" className={h2}>
            {t.examples}
          </h2>
          <div className="space-y-8">
            {example(
              t.finishesTitle,
              t.finishesText,
              <DeviceFrameFinishesDemo />,
              `<DeviceFrame finish="gold" src="/photo.webp" />
{/* "black" | "titanium" | "silver" | "gold" | "blue" */}

<DeviceFrame
  src="/photo.webp"
  style={{ "--device-frame": "oklch(0.55 0.2 20)" } as React.CSSProperties}
/>`,
            )}
            {example(
              t.landscapeTitle,
              t.landscapeText,
              <DeviceFrameLandscapeDemo />,
              `<DeviceFrame orientation="landscape" className="w-80">
  <video src="/story.mp4" autoPlay muted loop playsInline className="size-full object-cover" />
</DeviceFrame>`,
            )}
            {example(
              t.foldableTitle,
              t.foldableText,
              <DeviceFrameFoldableDemo />,
              `const [folded, setFolded] = useState(true)

<ToggleGroup
  type="single"
  value={folded ? "closed" : "open"}
  onValueChange={(v) => setFolded(v === "closed")}
  aria-label="Fold state"
>
  <ToggleGroupItem value="closed">Closed</ToggleGroupItem>
  <ToggleGroupItem value="open">Open</ToggleGroupItem>
</ToggleGroup>

<DeviceFrame model="foldable" folded={folded} className="w-80">
  {/* one column on the cover screen, two panes when open */}
  <div className="flex size-full flex-col @[240px]:flex-row">
    <img src="/photo.webp" alt="" className="min-h-0 flex-1 object-cover @[240px]:w-1/2 @[240px]:flex-none" />
    <div className="p-3">…</div>
  </div>
</DeviceFrame>`,
            )}
            {example(
              t.scrollableTitle,
              t.scrollableText,
              <DeviceFrameScrollableDemo />,
              `<DeviceFrame scrollable screenLabel="Profile screen" className="w-64">
  <div className="min-h-full bg-background px-4 pt-14 pb-6">
    {/* long content: pt-14 keeps it clear of the island */}
  </div>
</DeviceFrame>`,
            )}
            {example(
              t.liveTitle,
              t.liveText,
              <DeviceFrameLiveDemo />,
              `<DeviceFrame finish="blue">
  <StoryPlayer
    slides={slides}
    author="Mei Tanaka"
    className="size-full max-w-none rounded-none"
  />
</DeviceFrame>`,
            )}
            {example(
              t.staticTitle,
              t.staticText,
              <DeviceFrameStaticDemo />,
              `<DeviceFrame
  src="/photo.webp"
  float={false}
  tilt={0}
  drag={false}
  lift={false}
  rotateX={8}
  rotateY={-24}
  rotateZ={2}
/>`,
            )}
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
                    {t.propsHeaders.prop}
                  </th>
                  <th className="p-3 text-left font-medium">
                    {t.propsHeaders.type}
                  </th>
                  <th className="p-3 text-left font-medium">
                    {t.propsHeaders.default}
                  </th>
                  <th className="p-3 text-left font-medium">
                    {t.propsHeaders.description}
                  </th>
                </tr>
              </thead>
              <tbody>
                {rows.map(([name, type, def, description]) => (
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
          <h3 className="text-lg font-medium">{t.cssVars}</h3>
          <p className="text-sm text-muted-foreground">{t.cssVarsText}</p>
        </div>

        <div className="space-y-4">
          <h2 id="interaction" className={h2}>
            {t.interactionTitle}
          </h2>
          <ul className="list-disc space-y-2 pl-6 text-sm text-muted-foreground">
            {t.interactionItems.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </div>

        <div className="space-y-4">
          <h2 id="accessibility" className={h2}>
            {t.accessibilityTitle}
          </h2>
          <ul className="list-disc space-y-2 pl-6 text-sm text-muted-foreground">
            {t.accessibilityItems.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </div>

        <div className="space-y-4">
          <h2 id="notes" className={h2}>
            {t.notesTitle}
          </h2>
          <ul className="list-disc space-y-2 pl-6 text-sm text-muted-foreground">
            {t.notesItems.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </div>
      </div>
    </DocsPage>
  )
}
