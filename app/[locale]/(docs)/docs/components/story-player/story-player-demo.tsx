"use client"

import { useLocale } from "next-intl"
import * as React from "react"
import type { Dict } from "@/i18n/dict"
import type { Locale } from "@/i18n/routing"
import { Button } from "@/registry/gooseui/ui/button"
import {
  StoryPlayer,
  type StoryPlayerHandle,
  type StoryPlayerLabels,
  type StoryPlayerSlide,
  type StoryPlayerTransition,
} from "@/registry/gooseui/ui/story-player"

const en = {
  author: "Mei Tanaka",
  meta: "2h",
  slides: [
    ["First light", "Clouds fill the valley before sunrise"],
    ["The long way down", "A glacier valley, five hours in"],
    ["Sun over the hills", "Eleven seconds of a real video"],
    ["Above the snow line", "The air gets thin and quiet"],
    ["Last stop: the lake", "Worth every step"],
  ],
  shortSlides: [
    ["Sun over the hills", "A video slide takes its length from the file"],
    ["Above the snow line", "A photo slide lasts 3 seconds here"],
  ],
  transitions: { fade: "Fade", slide: "Slide", blur: "Blur" },
  previous: "Previous",
  next: "Next",
  play: "Play",
  pause: "Pause",
  goToLast: "Go to last",
  current: "Slide",
  ended: "The story ended",
  labels: {},
}

const content: Dict<typeof en> = {
  en,
  ru: {
    author: "Мэй Танака",
    meta: "2 ч",
    slides: [
      ["Первый свет", "Облака заполняют долину до рассвета"],
      ["Долгий спуск", "Ледниковая долина, пять часов пути"],
      ["Солнце над холмами", "Одиннадцать секунд настоящего видео"],
      ["Выше снеговой линии", "Воздух становится тонким и тихим"],
      ["Последняя остановка: озеро", "Каждый шаг того стоил"],
    ],
    shortSlides: [
      ["Солнце над холмами", "Длину видео-слайда задаёт сам файл"],
      ["Выше снеговой линии", "Фото-слайд здесь длится 3 секунды"],
    ],
    transitions: { fade: "Затухание", slide: "Сдвиг", blur: "Размытие" },
    previous: "Назад",
    next: "Вперёд",
    play: "Играть",
    pause: "Пауза",
    goToLast: "К последнему",
    current: "Слайд",
    ended: "История закончилась",
    labels: {
      story: "История",
      roleDescription: "история",
      previous: "Предыдущий слайд",
      next: "Следующий слайд",
      pause: "Поставить историю на паузу",
      play: "Запустить историю",
      slide: "Слайд {current} из {total}",
    } as Partial<StoryPlayerLabels>,
  },
}

const base = "/demo/story-player"
const media: Pick<StoryPlayerSlide, "src" | "type" | "poster">[] = [
  { src: `${base}/dawn-clouds.webp` },
  { src: `${base}/valley.webp` },
  {
    src: `${base}/sun-over-hills.mp4`,
    poster: `${base}/sun-over-hills-poster.webp`,
  },
  { src: `${base}/peaks.webp` },
  { src: `${base}/lake-boat.webp` },
]

function useStory() {
  const t = content[useLocale() as Locale]
  const slides = React.useMemo<StoryPlayerSlide[]>(
    () =>
      media.map((item, i) => ({
        ...item,
        title: t.slides[i][0],
        subtitle: t.slides[i][1],
        alt: t.slides[i][0],
      })),
    [t],
  )
  return { t, slides }
}

const avatar = "/demo/avatar-group/mei-tanaka.webp"

export function StoryPlayerPreviewDemo() {
  const { t, slides } = useStory()
  return (
    <StoryPlayer
      slides={slides}
      author={t.author}
      avatar={avatar}
      meta={t.meta}
      labels={t.labels}
    />
  )
}

export function StoryPlayerVideoDemo() {
  const { t } = useStory()
  const slides: StoryPlayerSlide[] = [
    {
      src: `${base}/sun-over-hills.mp4`,
      poster: `${base}/sun-over-hills-poster.webp`,
      title: t.shortSlides[0][0],
      subtitle: t.shortSlides[0][1],
    },
    {
      src: `${base}/peaks.webp`,
      duration: 3000,
      title: t.shortSlides[1][0],
      subtitle: t.shortSlides[1][1],
      alt: t.shortSlides[1][0],
    },
  ]
  return (
    <StoryPlayer
      slides={slides}
      author={t.author}
      avatar={avatar}
      meta={t.meta}
      labels={t.labels}
    />
  )
}

export function StoryPlayerTransitionsDemo() {
  const { t, slides } = useStory()
  const photos = slides.filter((slide) => !slide.src.endsWith(".mp4"))
  const transitions = Object.keys(t.transitions) as StoryPlayerTransition[]
  return (
    <div className="flex flex-wrap justify-center gap-6 px-4">
      {transitions.map((transition) => (
        <div key={transition} className="w-44 space-y-2">
          <p className="text-center text-sm font-medium">
            {t.transitions[transition]}
          </p>
          <StoryPlayer
            slides={photos}
            author={t.author}
            avatar={avatar}
            transition={transition}
            duration={3000}
            labels={t.labels}
            className="w-full"
          />
        </div>
      ))}
    </div>
  )
}

export function StoryPlayerControlledDemo() {
  const { t, slides } = useStory()
  const ref = React.useRef<StoryPlayerHandle>(null)
  const [index, setIndex] = React.useState(0)
  const [ended, setEnded] = React.useState(false)
  return (
    <div className="flex w-full max-w-sm flex-col items-center gap-4 px-4">
      <StoryPlayer
        ref={ref}
        slides={slides}
        author={t.author}
        avatar={avatar}
        meta={t.meta}
        autoplay={false}
        loop={false}
        labels={t.labels}
        onChange={(next) => {
          setIndex(next)
          setEnded(false)
        }}
        onEnd={() => setEnded(true)}
      />
      <div className="flex flex-wrap justify-center gap-2">
        <Button variant="outline" size="sm" onClick={() => ref.current?.prev()}>
          {t.previous}
        </Button>
        <Button size="sm" onClick={() => ref.current?.play()}>
          {t.play}
        </Button>
        <Button
          variant="outline"
          size="sm"
          onClick={() => ref.current?.pause()}
        >
          {t.pause}
        </Button>
        <Button variant="outline" size="sm" onClick={() => ref.current?.next()}>
          {t.next}
        </Button>
        <Button
          variant="ghost"
          size="sm"
          onClick={() => ref.current?.goTo(slides.length - 1)}
        >
          {t.goToLast}
        </Button>
      </div>
      <p className="text-xs text-muted-foreground tabular-nums">
        {ended ? t.ended : `${t.current} ${index + 1} / ${slides.length}`}
      </p>
    </div>
  )
}
