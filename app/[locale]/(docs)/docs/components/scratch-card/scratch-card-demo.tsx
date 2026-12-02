"use client"

import { Gift, PartyPopper } from "lucide-react"
import { useLocale } from "next-intl"
import * as React from "react"
import type { Dict } from "@/i18n/dict"
import type { Locale } from "@/i18n/routing"
import { Button } from "@/registry/gooseui/ui/button"
import { CopyButton } from "@/registry/gooseui/ui/copy-button"
import {
  ScratchCard,
  type ScratchCardFinish,
  type ScratchCardHandle,
} from "@/registry/gooseui/ui/scratch-card"

const en = {
  discount: "-40%",
  offer: "off your next order",
  code: "GOOSE40",
  copy: "Copy",
  copied: "Copied",
  label: "Scratch to reveal",
  hoverLabel: "Wipe with your mouse",
  progress: "Scratched",
  revealed: "Revealed",
  reset: "Reset",
  prize: "You won a free month",
  prizeHint: "Show this card at the checkout.",
  finishes: {
    foil: "Foil",
    silver: "Silver",
    gold: "Gold",
    holographic: "Holographic",
  },
}

const content: Dict<typeof en> = {
  en,
  ru: {
    discount: "-40%",
    offer: "на следующий заказ",
    code: "GOOSE40",
    copy: "Копировать",
    copied: "Скопировано",
    label: "Сотрите, чтобы открыть",
    hoverLabel: "Проведите мышью",
    progress: "Стёрто",
    revealed: "Открыто",
    reset: "Сбросить",
    prize: "Вы выиграли бесплатный месяц",
    prizeHint: "Покажите карточку на кассе.",
    finishes: {
      foil: "Фольга",
      silver: "Серебро",
      gold: "Золото",
      holographic: "Голографик",
    },
  },
}

function Coupon() {
  const t = content[useLocale() as Locale]
  return (
    <div className="flex flex-col items-center gap-3 p-6 text-center">
      <p className="text-5xl font-bold tracking-tight">{t.discount}</p>
      <p className="text-sm text-muted-foreground">{t.offer}</p>
      <div className="flex items-center gap-2 rounded-md border border-dashed px-3 py-1.5">
        <code className="font-mono text-sm font-semibold tracking-widest">
          {t.code}
        </code>
        <CopyButton
          value={t.code}
          size="sm"
          aria-label={t.copy}
          labels={{ copy: t.copy, copied: t.copied }}
        />
      </div>
    </div>
  )
}

export function ScratchCardCouponDemo() {
  const t = content[useLocale() as Locale]
  const [progress, setProgress] = React.useState(0)
  const [done, setDone] = React.useState(false)
  return (
    <div className="flex w-full max-w-xs flex-col items-center gap-3">
      <ScratchCard
        className="w-full"
        label={t.label}
        revealLabel={t.revealed}
        onScratch={setProgress}
        onReveal={() => setDone(true)}
      >
        <Coupon />
      </ScratchCard>
      <p className="text-xs text-muted-foreground tabular-nums">
        {done ? t.revealed : `${t.progress}: ${Math.round(progress * 100)}%`}
      </p>
    </div>
  )
}

export function ScratchCardFinishesDemo() {
  const t = content[useLocale() as Locale]
  const finishes = Object.keys(t.finishes) as ScratchCardFinish[]
  return (
    <div className="grid w-full max-w-2xl grid-cols-1 gap-4 px-4 sm:grid-cols-2">
      {finishes.map((finish) => (
        <div key={finish} className="space-y-2">
          <p className="text-sm font-medium">{t.finishes[finish]}</p>
          <ScratchCard
            finish={finish}
            label={t.label}
            className="h-28"
            resetDelay={2000}
          >
            <div className="flex h-28 items-center justify-center gap-2 text-lg font-semibold">
              <Gift className="size-5" aria-hidden="true" />
              {t.finishes[finish]}
            </div>
          </ScratchCard>
        </div>
      ))}
    </div>
  )
}

export function ScratchCardHoverDemo() {
  const t = content[useLocale() as Locale]
  return (
    <ScratchCard
      trigger="hover"
      brushSize={32}
      label={t.hoverLabel}
      className="h-32 w-full max-w-xs"
    >
      <div className="flex h-32 items-center justify-center text-xl font-semibold">
        {t.code}
      </div>
    </ScratchCard>
  )
}

export function ScratchCardCustomDemo() {
  const t = content[useLocale() as Locale]
  return (
    <ScratchCard
      finish="gold"
      label={t.label}
      className="w-full max-w-xs"
      style={{ "--scratch-text": "oklch(0.3 0.1 60)" } as React.CSSProperties}
    >
      <div className="flex flex-col items-center gap-2 p-6 text-center">
        <PartyPopper className="size-10 text-primary" aria-hidden="true" />
        <p className="text-lg font-semibold">{t.prize}</p>
        <p className="text-sm text-muted-foreground">{t.prizeHint}</p>
      </div>
    </ScratchCard>
  )
}

export function ScratchCardResetDemo() {
  const t = content[useLocale() as Locale]
  const ref = React.useRef<ScratchCardHandle>(null)
  return (
    <div className="flex w-full max-w-xs flex-col items-center gap-3">
      <ScratchCard
        ref={ref}
        finish="silver"
        label={t.label}
        className="h-28 w-full"
        threshold={0.5}
      >
        <div className="flex h-28 items-center justify-center text-2xl font-bold">
          {t.discount}
        </div>
      </ScratchCard>
      <div className="flex gap-2">
        <Button
          size="sm"
          variant="outline"
          onClick={() => ref.current?.reveal()}
        >
          {t.revealed}
        </Button>
        <Button size="sm" onClick={() => ref.current?.reset()}>
          {t.reset}
        </Button>
      </div>
    </div>
  )
}
