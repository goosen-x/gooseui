"use client"

import { Gift } from "lucide-react"
import { useLocale } from "next-intl"
import { useEffect, useRef, useState } from "react"
import type { Dict } from "@/i18n/dict"
import type { Locale } from "@/i18n/routing"
import {
  type ConfettiPreset,
  type ConfettiVariant,
  confettiVariants,
  fireConfetti,
  prefersReducedMotion,
  useConfetti,
} from "@/registry/gooseui/effects/confetti"
import { Button } from "@/registry/gooseui/ui/button"
import { Checkbox } from "@/registry/gooseui/ui/checkbox"
import { Label } from "@/registry/gooseui/ui/label"
import {
  ToggleGroup,
  ToggleGroupItem,
} from "@/registry/gooseui/ui/toggle-group"

const en = {
  celebrate: "Celebrate",
  variation: "Confetti style",
  variations: {
    classic: "Classic",
    festival: "Festival",
    soft: "Soft rain",
  },
  presets: { low: "Low", medium: "Medium", high: "High", burst: "Burst" },
  target: "Target",
  fromTarget: "Fire at the target",
  cannons: "Side cannons",
  reduced: "Reduced motion is on, so the effect is skipped.",
  task: "Finish the onboarding",
  done: "Done!",
}

const content: Dict<typeof en> = {
  en,
  ru: {
    celebrate: "Отпраздновать",
    variation: "Вариант конфетти",
    variations: {
      classic: "Классика",
      festival: "Фестиваль",
      soft: "Лёгкий дождь",
    },
    presets: { low: "Слабо", medium: "Средне", high: "Сильно", burst: "Взрыв" },
    target: "Цель",
    fromTarget: "Залп по цели",
    cannons: "Пушки с краёв",
    reduced: "Включено уменьшение движения, поэтому эффект пропускается.",
    task: "Пройти онбординг",
    done: "Готово!",
  },
}

function ReducedNote() {
  const t = content[useLocale() as Locale]
  const [reduced, setReduced] = useState(false)
  useEffect(() => setReduced(prefersReducedMotion()), [])
  if (!reduced) return null
  return <p className="text-xs text-muted-foreground">{t.reduced}</p>
}

export function ConfettiDemo() {
  const t = content[useLocale() as Locale]
  const [variant, setVariant] = useState<ConfettiVariant>("classic")
  const button = useRef<HTMLButtonElement>(null)
  const current = useRef<AbortController | null>(null)
  useEffect(() => () => current.current?.abort(), [])

  function play(next: ConfettiVariant) {
    const trigger = button.current
    if (!trigger) return
    current.current?.abort()
    current.current = new AbortController()
    void fireConfetti({
      variant: next,
      origin: next === "classic" ? trigger : undefined,
      signal: current.current.signal,
    })
  }

  return (
    <div className="flex w-full flex-col items-center gap-3">
      <ToggleGroup
        aria-label={t.variation}
        type="single"
        size="sm"
        spacing={1}
        className="max-w-full flex-wrap justify-center"
        value={variant}
        onValueChange={(value) => {
          const next = confettiVariants.find((id) => id === value)
          if (!next) return
          setVariant(next)
          play(next)
        }}
      >
        {confettiVariants.map((id) => (
          <ToggleGroupItem key={id} value={id}>
            {t.variations[id]}
          </ToggleGroupItem>
        ))}
      </ToggleGroup>
      <div className="flex min-h-52 w-full items-center justify-center rounded-xl border bg-muted/30 p-5">
        <Button
          ref={button}
          type="button"
          className="relative h-11 bg-[oklch(from_var(--primary)_min(l,0.54)_c_h)] text-base text-white hover:bg-[oklch(from_var(--primary)_min(l,0.57)_c_h)] has-[>svg]:px-6"
          onClick={() => play(variant)}
        >
          <Gift aria-hidden className="size-5" />
          {t.celebrate}
        </Button>
      </div>
      <ReducedNote />
    </div>
  )
}

export function ConfettiPresetsDemo() {
  const t = content[useLocale() as Locale]
  const { fire } = useConfetti()
  const presets: ConfettiPreset[] = ["low", "medium", "high", "burst"]
  return (
    <div className="flex flex-wrap justify-center gap-2">
      {presets.map((p) => (
        <Button
          key={p}
          variant="outline"
          onClick={(e) => fire({ preset: p, origin: e.currentTarget })}
        >
          {t.presets[p]}
        </Button>
      ))}
    </div>
  )
}

export function ConfettiTargetDemo() {
  const t = content[useLocale() as Locale]
  const target = useRef<HTMLDivElement>(null)
  const { fire } = useConfetti({ origin: target, preset: "burst" })
  return (
    <div className="flex flex-col items-center gap-6 sm:flex-row sm:gap-12">
      <Button onClick={() => fire()}>{t.fromTarget}</Button>
      <div
        ref={target}
        className="flex size-24 items-center justify-center rounded-full border-2 border-dashed text-sm text-muted-foreground"
      >
        {t.target}
      </div>
    </div>
  )
}

export function ConfettiCannonsDemo() {
  const t = content[useLocale() as Locale]
  const { fire } = useConfetti({ preset: "high", spread: 55 })
  const shoot = () => {
    const y = window.innerHeight * 0.7
    fire({ origin: { x: 0, y }, angle: 60, particleCount: 90 })
    fire({ origin: { x: window.innerWidth, y }, angle: 120, particleCount: 90 })
  }
  return (
    <Button variant="secondary" onClick={shoot}>
      {t.cannons}
    </Button>
  )
}

export function ConfettiTaskDemo() {
  const t = content[useLocale() as Locale]
  const { fire } = useConfetti({ preset: "low", shapes: ["circle", "strip"] })
  const [done, setDone] = useState(false)
  return (
    <div className="flex items-center gap-3 rounded-lg border bg-card px-4 py-3 text-sm">
      <Checkbox
        id="confetti-task"
        size="sm"
        checked={done}
        onChange={(e) => {
          setDone(e.target.checked)
          if (e.target.checked)
            fire({ origin: e.currentTarget.parentElement ?? e.currentTarget })
        }}
      />
      <Label
        htmlFor="confetti-task"
        className={
          done
            ? "cursor-pointer text-muted-foreground line-through"
            : "cursor-pointer"
        }
      >
        {t.task}
      </Label>
      {done && <span className="font-medium text-primary">{t.done}</span>}
    </div>
  )
}
