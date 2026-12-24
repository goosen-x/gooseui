"use client"

import { useLocale } from "next-intl"
import type { ReactNode } from "react"
import {
  HeroClassic,
  RecordActions,
} from "@/registry/gooseui/blocks/hero/hero-classic"
import { HeroSplit } from "@/registry/gooseui/blocks/hero/hero-split"
import "./hero-demos.css"
import "@/registry/gooseui/blocks/hero/hero-classic.css"
import "@/registry/gooseui/blocks/hero/hero-split.css"

function DemoFont({ children }: { children: ReactNode }) {
  return <div className="hero-demo">{children}</div>
}

export function HeroClassicDemo() {
  const ru = useLocale() === "ru"
  return <DemoFont>{ru ? <ClassicRu /> : <HeroClassic />}</DemoFont>
}
function ClassicRu() {
  return (
    <HeroClassic
      title="Тихие волны"
      description="Шесть пьес для фортепиано и шум Северного моря на одной пластинке."
      actions={<RecordActions listen="Слушать" vinyl="Купить винил" />}
    />
  )
}

export function HeroSplitDemo() {
  const ru = useLocale() === "ru"
  return <DemoFont>{ru ? <SplitRu /> : <HeroSplit />}</DemoFont>
}
function SplitRu() {
  return (
    <HeroSplit
      content={{
        location: "Карелия, Ладожское озеро",
        title: "Дом среди",
        accent: "сосен",
        description:
          "Утром по лесной тропе можно спуститься к озеру. Вечером — растопить камин и смотреть, как за соснами садится солнце.",
        photos: [
          {
            src: "/demo/hero-split/cabin.webp",
            alt: "Дом с террасой в сосновом лесу",
          },
          {
            src: "/demo/hero-split/interior.webp",
            alt: "Гостиная с камином и видом на лес",
          },
          {
            src: "/demo/hero-split/lake.webp",
            alt: "Лодка у причала на Ладожском озере",
          },
        ],
        guests: "2 гостя",
        beds: "1 спальня",
        amenity: "Камин",
        action: "Выбрать даты",
      }}
    />
  )
}
