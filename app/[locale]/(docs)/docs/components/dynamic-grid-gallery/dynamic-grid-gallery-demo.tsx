"use client"

import { useState } from "react"
import { DynamicGridGallery } from "@/registry/gooseui/ui/dynamic-grid-gallery"
import {
  ToggleGroup,
  ToggleGroupItem,
} from "@/registry/gooseui/ui/toggle-group"

const photographs = [
  ["dunes", "Desert mesas", "Пустынные скалы"],
  ["coast", "Alpine lake", "Горное озеро"],
  ["forest", "Forest canopy", "Лесной полог"],
  ["mountain", "Mountain peak", "Горная вершина"],
  ["desert", "Mountain valley", "Горная долина"],
  ["ocean", "Ocean waves", "Океанские волны"],
]

const motionPresets = [
  {
    id: "quick",
    en: "Quick",
    ru: "Быстро",
    easing: "cubic-bezier(0.33, 1, 0.68, 1)",
  },
  {
    id: "soft",
    en: "Soft",
    ru: "Мягко",
    easing: "cubic-bezier(0.37, 0, 0.63, 1)",
  },
  {
    id: "accent",
    en: "Accent",
    ru: "Акцент",
    easing: "cubic-bezier(0.65, 0, 0.35, 1)",
  },
  {
    id: "spring",
    en: "Spring",
    ru: "Пружина",
    easing: "cubic-bezier(0.34, 1.3, 0.64, 1)",
  },
]

export function DynamicGridGalleryDemo({
  locale,
  rows,
  label,
}: {
  locale: string
  rows: 1 | 2
  label: string
}) {
  const isRu = locale === "ru"
  const [motion, setMotion] = useState("soft")
  const preset =
    rows === 1
      ? motionPresets.find((option) => option.id === motion)
      : undefined

  return (
    <div className="w-full max-w-3xl space-y-4">
      {rows === 1 && (
        <ToggleGroup
          type="single"
          size="sm"
          value={motion}
          onValueChange={setMotion}
          aria-label={isRu ? "Кривая анимации" : "Animation easing"}
          className="mx-auto max-w-full flex-wrap justify-center"
        >
          {motionPresets.map((option) => (
            <ToggleGroupItem key={option.id} value={option.id}>
              {isRu ? option.ru : option.en}
            </ToggleGroupItem>
          ))}
        </ToggleGroup>
      )}
      <DynamicGridGallery
        aria-label={label}
        rows={rows}
        duration={preset ? 500 : undefined}
        easing={preset?.easing}
        items={photographs.map(([slug, en, ru]) => {
          const title = isRu ? ru : en
          return {
            src: `/demo/dynamic-grid-gallery/${slug}.jpg`,
            alt: title,
            title,
          }
        })}
      />
    </div>
  )
}
