"use client"

import { useLocale } from "next-intl"
import { useState } from "react"
import type { Dict } from "@/i18n/dict"
import type { Locale } from "@/i18n/routing"
import { Avatar } from "@/registry/gooseui/ui/avatar-group"
import { Badge } from "@/registry/gooseui/ui/badge"
import { Button } from "@/registry/gooseui/ui/button"
import {
  DeviceFrame,
  type DeviceFrameFinish,
} from "@/registry/gooseui/ui/device-frame"
import { StoryPlayer } from "@/registry/gooseui/ui/story-player"
import { Switch } from "@/registry/gooseui/ui/switch"
import {
  ToggleGroup,
  ToggleGroupItem,
} from "@/registry/gooseui/ui/toggle-group"

const en = {
  videoLabel: "Sun over the hills, a short video",
  finishes: {
    black: "Black",
    titanium: "Titanium",
    silver: "Silver",
    gold: "Gold",
    blue: "Blue",
  },
  photoAlt: "A mountain landscape",
  name: "Mei Tanaka",
  role: "Trail photographer",
  pro: "Pro",
  settings: "Settings",
  rows: [
    "Notifications",
    "Offline maps",
    "Share location",
    "Dark mode",
    "Auto-upload photos",
    "Weather alerts",
  ],
  save: "Save changes",
  screenLabel: "Profile screen, scrollable",
  author: "Mei Tanaka",
  meta: "2h",
  slides: [
    ["First light", "Clouds fill the valley before sunrise"],
    ["The long way down", "A glacier valley, five hours in"],
    ["Above the snow line", "The air gets thin and quiet"],
  ],
  foldState: "Fold state",
  closed: "Closed",
  open: "Open",
  foldTitle: "Boat on a still lake",
  foldText:
    "Morning on the water. Open the phone and the same screen gets room for the story next to the photo.",
}

const content: Dict<typeof en> = {
  en,
  ru: {
    videoLabel: "Солнце над холмами, короткое видео",
    finishes: {
      black: "Чёрный",
      titanium: "Титан",
      silver: "Серебро",
      gold: "Золото",
      blue: "Синий",
    },
    photoAlt: "Горный пейзаж",
    name: "Мэй Танака",
    role: "Фотограф троп",
    pro: "Pro",
    settings: "Настройки",
    rows: [
      "Уведомления",
      "Офлайн-карты",
      "Делиться местоположением",
      "Тёмная тема",
      "Автозагрузка фото",
      "Погодные оповещения",
    ],
    save: "Сохранить",
    screenLabel: "Экран профиля, прокручивается",
    author: "Мэй Танака",
    meta: "2 ч",
    slides: [
      ["Первый свет", "Облака заполняют долину до рассвета"],
      ["Долгий спуск", "Ледниковая долина, пять часов пути"],
      ["Выше снеговой линии", "Воздух становится тонким и тихим"],
    ],
    foldState: "Положение",
    closed: "Сложен",
    open: "Раскрыт",
    foldTitle: "Лодка на тихом озере",
    foldText:
      "Утро на воде. Раскройте телефон, и тот же экран получит место для истории рядом с фото.",
  },
}

const base = "/demo/story-player"
const video = `${base}/sun-over-hills.mp4`
const poster = `${base}/sun-over-hills-poster.webp`
const photos = [
  "dawn-clouds",
  "valley",
  "peaks",
  "green-cliffs",
  "lake-boat",
].map((name) => `${base}/${name}.webp`)
const avatar = "/demo/avatar-group/mei-tanaka.webp"

function useT() {
  return content[useLocale() as Locale]
}

function DemoVideo({ label }: { label: string }) {
  return (
    <video
      src={video}
      poster={poster}
      aria-label={label}
      autoPlay
      muted
      loop
      playsInline
      className="size-full object-cover"
    />
  )
}

export function DeviceFramePreviewDemo() {
  const t = useT()
  return (
    <DeviceFrame
      intro
      rotateY={-8}
      finish="titanium"
      className="w-56 max-w-full"
    >
      <DemoVideo label={t.videoLabel} />
    </DeviceFrame>
  )
}

export function DeviceFrameFinishesDemo() {
  const t = useT()
  const finishes = Object.keys(t.finishes) as DeviceFrameFinish[]
  return (
    <div className="flex flex-wrap justify-center gap-x-6 gap-y-10 px-4">
      {finishes.map((finish, i) => (
        <div key={finish} className="space-y-4">
          <DeviceFrame
            finish={finish}
            src={photos[i]}
            alt={t.photoAlt}
            float={false}
            rotateY={-14}
            className="w-24"
          />
          <p className="text-center text-sm font-medium">
            {t.finishes[finish]}
          </p>
        </div>
      ))}
    </div>
  )
}

export function DeviceFrameLandscapeDemo() {
  const t = useT()
  return (
    <DeviceFrame orientation="landscape" className="w-80 max-w-full">
      <DemoVideo label={t.videoLabel} />
    </DeviceFrame>
  )
}

export function DeviceFrameScrollableDemo() {
  const t = useT()
  return (
    <DeviceFrame
      scrollable
      screenLabel={t.screenLabel}
      finish="silver"
      className="w-64 max-w-full"
    >
      <div className="min-h-full bg-background px-4 pt-14 pb-6 text-foreground">
        <div className="flex items-center gap-3">
          <Avatar name={t.name} src={avatar} size="lg" />
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold">{t.name}</p>
            <p className="truncate text-xs text-muted-foreground">{t.role}</p>
          </div>
          <Badge size="sm" className="ml-auto">
            {t.pro}
          </Badge>
        </div>
        <p className="mt-5 mb-2 text-xs font-medium text-muted-foreground">
          {t.settings}
        </p>
        <ul className="divide-y divide-border rounded-lg border">
          {t.rows.map((row, i) => (
            <li
              key={row}
              className="flex items-center justify-between gap-2 px-3 py-2.5"
            >
              <label htmlFor={`device-row-${i}`} className="text-xs">
                {row}
              </label>
              <Switch
                id={`device-row-${i}`}
                size="sm"
                defaultChecked={i % 2 === 0}
              />
            </li>
          ))}
        </ul>
        <div className="mt-4 grid grid-cols-2 gap-2">
          {photos.slice(0, 4).map((photo) => (
            <img
              key={photo}
              src={photo}
              alt=""
              loading="lazy"
              className="aspect-3/4 w-full rounded-md object-cover"
            />
          ))}
        </div>
        <Button size="sm" className="mt-5 w-full">
          {t.save}
        </Button>
      </div>
    </DeviceFrame>
  )
}

export function DeviceFrameLiveDemo() {
  const t = useT()
  const slides = [
    { src: photos[0], ...pick(t.slides[0]) },
    { src: photos[1], ...pick(t.slides[1]) },
    { src: photos[2], ...pick(t.slides[2]) },
  ]
  return (
    <DeviceFrame finish="blue" className="w-60 max-w-full">
      <StoryPlayer
        slides={slides}
        author={t.author}
        avatar={avatar}
        meta={t.meta}
        duration={3500}
        className="size-full max-w-none rounded-none"
      />
    </DeviceFrame>
  )
}

function pick(slide: string[]) {
  return { title: slide[0], subtitle: slide[1], alt: slide[0] }
}

export function DeviceFrameStaticDemo() {
  const t = useT()
  return (
    <DeviceFrame
      src={photos[3]}
      alt={t.photoAlt}
      finish="gold"
      float={false}
      tilt={0}
      drag={false}
      lift={false}
      rotateX={8}
      rotateY={-24}
      rotateZ={2}
      className="w-48 max-w-full"
    />
  )
}

export function DeviceFrameFoldableDemo() {
  const t = useT()
  const [state, setState] = useState("closed")
  return (
    <div className="flex w-full flex-col items-center gap-8 px-4">
      <ToggleGroup
        type="single"
        value={state}
        onValueChange={setState}
        aria-label={t.foldState}
      >
        <ToggleGroupItem value="closed">{t.closed}</ToggleGroupItem>
        <ToggleGroupItem value="open">{t.open}</ToggleGroupItem>
      </ToggleGroup>
      <DeviceFrame
        model="foldable"
        folded={state === "closed"}
        finish="silver"
        className="w-80 max-w-full"
      >
        {/* The screen is a size container: one column on the cover screen,
            two panes on the inner one */}
        <div className="flex size-full flex-col bg-background text-foreground @[240px]:flex-row">
          <img
            src={photos[4]}
            alt={t.photoAlt}
            draggable={false}
            className="min-h-0 w-full flex-1 object-cover @[240px]:w-1/2 @[240px]:flex-none"
          />
          <div className="space-y-1 p-3 @[240px]:flex @[240px]:w-1/2 @[240px]:flex-col @[240px]:justify-center @[240px]:p-5">
            <p className="text-xs font-semibold @[240px]:text-sm">
              {t.foldTitle}
            </p>
            <p className="line-clamp-2 text-[10px] text-muted-foreground @[240px]:line-clamp-none @[240px]:text-xs">
              {t.foldText}
            </p>
          </div>
        </div>
      </DeviceFrame>
    </div>
  )
}
