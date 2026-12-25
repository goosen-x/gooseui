import { notFound } from "next/navigation"
import { setRequestLocale } from "next-intl/server"
import { DocsPage } from "@/components/docs/docs-page"
import type { Dict } from "@/i18n/dict"
import type { Locale } from "@/i18n/routing"
import { BLOCKS_ENABLED } from "@/lib/config/features"
import { cn } from "@/lib/utils"
import {
  AnimatedIcon,
  type AnimatedIconName,
  animatedIconNames,
} from "@/registry/gooseui/ui/animated-icon"
import { Button, buttonVariants } from "@/registry/gooseui/ui/button"
import { Toggle } from "@/registry/gooseui/ui/toggle"
import { IconStudies } from "./icon-studies"

type Props = { params: Promise<{ locale: string }> }

const h2 = "scroll-m-20 border-b pb-2 text-2xl font-semibold tracking-tight"

const LOOPS: AnimatedIconName[] = [
  "folder",
  "search",
  "inbox",
  "file",
  "wifi-off",
  "bell",
  "download",
  "heart",
  "brush-cleaning",
]

const TOGGLES: AnimatedIconName[] = [
  "menu-x",
  "play-pause",
  "sun-moon",
  "eye-off",
  "heart",
  "volume-x",
  "lock-open",
  "bell-off",
]

const en = {
  title: "Icons lab",
  intro:
    "Prototype of animated icons without JavaScript. Lucide paths, the stroke moves on CSS like in the GooseUI Checkbox: one continuous path holds both shapes, and the visible part of the dash slides from one shape into the other.",
  studiesTitle: "Five styles",
  loopTitle: "Loop",
  loopText:
    "Icons with a played animation repeat it with loop. Together with active they play all the time, this is what Empty uses for its icons.",
  hoverTitle: "On hover",
  hoverText:
    "The card is a trigger (data-icon-trigger): hover it or move focus inside, and the icon goes to its second state. Leave, and the stroke flows back.",
  togglesTitle: "Toggles",
  togglesText:
    "A native checkbox inside a label, the icon reacts to :has(:checked). Click or press Space: the state stays, no JavaScript.",
  controlsTitle: "Inside controls",
  controlsText:
    "Any element with data-icon-trigger works: a button plays on hover and keyboard focus, the GooseUI Toggle switches by aria-pressed, details by [open].",
  copy: "Copy",
  download: "Download",
  like: "Like",
  detailsSummary: "What is inside",
  detailsBody:
    "The chevron turns over when details is open. The same selector covers aria-expanded and data-state=open.",
  motionNote:
    "With prefers-reduced-motion the state changes instantly, without the stroke animation.",
  credits:
    "Icons: Lucide (ISC). Motion ideas from lucide-animated by pqoqubbw (MIT).",
  labels: {
    "menu-x":
      "menu → x: the middle bar shrinks, the outer ones slide in and turn into a cross",
    "plus-check": "plus → check: the bar flows into a tick",
    "play-pause": "play → pause: the triangle flows into a bar",
    "sun-moon":
      "sun → moon: rays slide into the disc, a shadow slides in and cuts a crescent",
    "eye-off": "eye → eye-off: a slash cuts through",
    "bell-off": "bell → bell-off: a slash cuts through",
    heart: "heart: fills and beats",
    "copy-check":
      "copy → check: the sheets merge, the outline flows into the Checkbox tick and pops",
    "lock-open": "lock → open: the shackle lifts out",
    "search-x": "search → x: the lens unwinds into a cross",
    "volume-x": "volume → mute: the waves become a cross",
    download: "download: the arrow drops, the tray is redrawn",
    "circle-check": "circle-check: the circle and the tick are drawn",
    "chevron-down": "chevron: turns over",
    "brush-cleaning":
      "brush: sweeps left and right, the bristles lag, dust flies off",
    folder: "folder → folder-open: the front wall falls forward",
    search: "search: the lens looks around, a glint runs over the glass",
    inbox: "inbox: a letter drops into the box, the box gives under it",
    file: "file: the lines are written again one by one",
    "wifi-off": "wifi-off: the slash slides off, the signal flickers and drops",
    bell: "bell: swings and rings",
  } satisfies Record<AnimatedIconName, string>,
}

const content: Dict<typeof en> = {
  en,
  ru: {
    title: "Лаборатория иконок",
    intro:
      "Прототип анимированных иконок без JavaScript. Пути из Lucide, штрих двигается на CSS, как в Checkbox из GooseUI: в одном непрерывном пути лежат обе формы, и видимый кусок штриха переезжает из одной формы в другую.",
    studiesTitle: "Пять стилей",
    loopTitle: "По кругу",
    loopText:
      "Иконки с проигрываемой анимацией повторяют её с loop. Вместе с active они играют постоянно, так их использует Empty.",
    hoverTitle: "При наведении",
    hoverText:
      "Карточка служит триггером (data-icon-trigger): наведите курсор или переведите фокус внутрь, и иконка перейдёт во второе состояние. Уберёте курсор, и штрих перетечёт обратно.",
    togglesTitle: "Переключатели",
    togglesText:
      "Нативный чекбокс внутри label, иконка реагирует на :has(:checked). Кликните или нажмите пробел: состояние держится, JavaScript не нужен.",
    controlsTitle: "Внутри контролов",
    controlsText:
      "Работает любой элемент с data-icon-trigger: кнопка играет при наведении и фокусе с клавиатуры, Toggle из GooseUI переключается по aria-pressed, details по [open].",
    copy: "Копировать",
    download: "Скачать",
    like: "Нравится",
    detailsSummary: "Что внутри",
    detailsBody:
      "Шеврон переворачивается, когда details открыт. Тот же селектор ловит aria-expanded и data-state=open.",
    motionNote:
      "При prefers-reduced-motion состояние меняется сразу, без анимации штриха.",
    credits:
      "Иконки: Lucide (ISC). Идеи движения из lucide-animated от pqoqubbw (MIT).",
    labels: {
      "menu-x":
        "menu → x: средняя полоска сжимается, крайние съезжают к центру и поворачиваются в крестик",
      "plus-check": "plus → check: черта перетекает в галочку",
      "play-pause": "play → pause: треугольник перетекает в полоску",
      "sun-moon":
        "sun → moon: лучи по очереди уходят в диск, тень наезжает и вырезает месяц",
      "eye-off": "eye → eye-off: глаз перечёркивается",
      "bell-off": "bell → bell-off: колокольчик перечёркивается",
      heart: "heart: заливается и стукает",
      "copy-check":
        "copy → check: листы сливаются, контур перетекает в галочку как в Checkbox, она чуть увеличивается",
      "lock-open": "lock → open: дужка выходит из замка",
      "search-x": "search → x: линза разматывается в крестик",
      "volume-x": "volume → mute: волны становятся крестиком",
      download: "download: стрелка падает, лоток рисуется заново",
      "circle-check": "circle-check: рисуются круг и галочка",
      "chevron-down": "chevron: переворачивается",
      "brush-cleaning":
        "brush: метёт влево и вправо, щетина отстаёт, летят пылинки",
      folder: "folder → folder-open: передняя стенка откидывается вперёд",
      search: "search: лупа оглядывается, по стеклу пробегает блик",
      inbox: "inbox: письмо падает в ящик, ящик чуть проседает",
      file: "file: строки пишутся заново одна за другой",
      "wifi-off": "wifi-off: черта съезжает, сигнал мигает и пропадает",
      bell: "bell: качается и звенит",
    },
  },
}

export async function generateMetadata({ params }: Props) {
  const { locale } = await params
  return { title: content[locale as Locale].title, robots: { index: false } }
}

export default async function IconsLabPage({ params }: Props) {
  if (!BLOCKS_ENABLED) notFound()
  const { locale } = await params
  setRequestLocale(locale)
  const t = content[locale as Locale]
  const toc = [
    { id: "studies", title: t.studiesTitle, level: 2 },
    { id: "hover", title: t.hoverTitle, level: 2 },
    { id: "loop", title: t.loopTitle, level: 2 },
    { id: "toggles", title: t.togglesTitle, level: 2 },
    { id: "controls", title: t.controlsTitle, level: 2 },
  ]

  return (
    <DocsPage toc={toc}>
      <IconsLab locale={locale as Locale} />
    </DocsPage>
  )
}

function IconsLab({ locale }: { locale: Locale }) {
  const t = content[locale]

  return (
    <div className="container mx-auto max-w-5xl space-y-12 px-4 py-12 in-data-docs-content:p-0">
      <div className="space-y-3">
        <h1 className="text-4xl font-bold tracking-tight">{t.title}</h1>
        <p className="max-w-3xl text-muted-foreground">
          {locale === "ru"
            ? "Выберите строку, чтобы увидеть иконки рядом с текстом. Размер меняется сразу для всех стилей."
            : "Select a row to see the icons beside text. Change the size to compare all styles at once."}
        </p>
      </div>

      <IconStudies locale={locale} title={t.studiesTitle} />

      <section className="space-y-4">
        <h2 id="hover" className={h2}>
          {t.hoverTitle}
        </h2>
        <p className="text-sm text-muted-foreground">{t.intro}</p>
        <p className="text-sm text-muted-foreground">{t.hoverText}</p>
        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {animatedIconNames.map((name) => (
            <li
              key={name}
              data-icon-trigger
              className="flex flex-col items-center gap-3 rounded-xl border bg-card p-5 text-center transition-colors hover:bg-muted/50"
            >
              <AnimatedIcon name={name} className="size-10" />
              <span className="text-xs text-muted-foreground">
                {t.labels[name]}
              </span>
            </li>
          ))}
        </ul>
      </section>

      <section className="space-y-4">
        <h2 id="loop" className={h2}>
          {t.loopTitle}
        </h2>
        <p className="text-sm text-muted-foreground">{t.loopText}</p>
        <div className="flex flex-wrap gap-6 rounded-lg bg-muted/30 p-6">
          {LOOPS.map((name) => (
            <div key={name} className="flex w-20 flex-col items-center gap-2">
              <AnimatedIcon name={name} active loop className="size-8" />
              <span className="text-center font-mono text-xs text-muted-foreground">
                {name}
              </span>
            </div>
          ))}
        </div>
      </section>

      <section className="space-y-4">
        <h2 id="toggles" className={h2}>
          {t.togglesTitle}
        </h2>
        <p className="text-sm text-muted-foreground">{t.togglesText}</p>
        <div className="flex flex-wrap gap-4 rounded-lg bg-muted/30 p-6">
          {TOGGLES.map((name) => (
            <div key={name} className="flex w-24 flex-col items-center gap-2">
              <label
                data-icon-trigger="state"
                className={cn(
                  buttonVariants({ variant: "outline" }),
                  "size-14 p-0 has-[:checked]:border-primary has-[:checked]:bg-primary has-[:checked]:text-primary-foreground dark:has-[:checked]:border-primary dark:has-[:checked]:bg-primary has-[:focus-visible]:ring-[3px] has-[:focus-visible]:ring-ring/50",
                )}
              >
                <input
                  type="checkbox"
                  className="sr-only"
                  aria-label={t.labels[name]}
                />
                <AnimatedIcon name={name} className="size-7" />
              </label>
              <span className="text-center font-mono text-xs text-muted-foreground">
                {name}
              </span>
            </div>
          ))}
        </div>
      </section>

      <section className="space-y-4">
        <h2 id="controls" className={h2}>
          {t.controlsTitle}
        </h2>
        <p className="text-sm text-muted-foreground">{t.controlsText}</p>
        <div className="flex flex-wrap items-start gap-4 rounded-lg bg-muted/30 p-6">
          <Button variant="outline" data-icon-trigger>
            <AnimatedIcon name="copy-check" className="size-4" />
            {t.copy}
          </Button>
          <Button data-icon-trigger>
            <AnimatedIcon name="download" className="size-4" />
            {t.download}
          </Button>
          <Toggle variant="outline" data-icon-trigger="state">
            <AnimatedIcon name="heart" className="size-4" />
            {t.like}
          </Toggle>
          <details className="w-full max-w-xs rounded-lg border bg-background">
            <summary
              data-icon-trigger="state"
              className="flex cursor-pointer list-none items-center justify-between gap-2 px-4 py-2 text-sm font-medium [&::-webkit-details-marker]:hidden"
            >
              {t.detailsSummary}
              <AnimatedIcon name="chevron-down" className="size-4" />
            </summary>
            <p className="px-4 pb-3 text-sm text-muted-foreground">
              {t.detailsBody}
            </p>
          </details>
        </div>
      </section>

      <div className="space-y-1 text-sm text-muted-foreground">
        <p>{t.motionNote}</p>
        <p>
          {t.credits}{" "}
          <a
            href="https://lucide.dev"
            className="underline underline-offset-4 hover:text-foreground"
          >
            lucide.dev
          </a>
          ,{" "}
          <a
            href="https://github.com/pqoqubbw/icons"
            className="underline underline-offset-4 hover:text-foreground"
          >
            github.com/pqoqubbw/icons
          </a>
        </p>
      </div>
    </div>
  )
}
