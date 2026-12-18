"use client"

import * as React from "react"
import { DemoAvatar } from "@/components/docs/demo-avatar"
import { Link } from "@/i18n/navigation"
import type { Locale } from "@/i18n/routing"
import {
  HoverCard,
  HoverCardContent,
  HoverCardTrigger,
} from "@/registry/gooseui/ui/hover-card"

export function HoverCardDemo({
  locale,
  disabled = false,
}: {
  locale: Locale
  disabled?: boolean
}) {
  const ru = locale === "ru"
  return (
    <HoverCard disabled={disabled}>
      <HoverCardTrigger asChild>
        <Link
          href="#profile-details"
          className="inline-flex cursor-pointer items-center gap-2 rounded-md text-sm font-medium underline decoration-muted-foreground/50 underline-offset-4 outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <DemoAvatar person="alex-morgan" />
          Alex Morgan
        </Link>
      </HoverCardTrigger>
      <HoverCardContent>
        <div className="flex items-start gap-3">
          <DemoAvatar person="alex-morgan" />
          <div className="space-y-2">
            <p className="font-medium">Alex Morgan</p>
            <p className="text-sm text-muted-foreground">
              {ru
                ? "Продуктовый дизайнер в Goose Labs. Делает сложные интерфейсы понятнее."
                : "Product designer at Goose Labs. Makes complex interfaces easier to use."}
            </p>
            <a
              id="profile-details"
              href="mailto:alex@example.com"
              className="inline-block cursor-pointer rounded text-sm font-medium text-primary underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-ring"
            >
              {ru ? "Написать Алексу" : "Contact Alex"}
            </a>
          </div>
        </div>
      </HoverCardContent>
    </HoverCard>
  )
}

export function HoverCardControlledDemo({ locale }: { locale: Locale }) {
  const [open, setOpen] = React.useState(false)
  const ru = locale === "ru"
  return (
    <div className="space-y-3 text-center">
      <HoverCard
        open={open}
        onOpenChange={setOpen}
        openDelay={100}
        closeDelay={250}
      >
        <HoverCardTrigger className="rounded-md border bg-background px-3 py-2 text-sm">
          {ru ? "Быстрый предпросмотр" : "Quick preview"}
        </HoverCardTrigger>
        <HoverCardContent side="top" align="center">
          <p className="text-sm">
            {ru
              ? "Карточка открывается через 100 мс. Переведите указатель внутрь — она останется открытой."
              : "Opens after 100 ms. Move the pointer into the card to keep it open."}
          </p>
        </HoverCardContent>
      </HoverCard>
      <p role="status" className="text-xs text-muted-foreground">
        {ru ? "Состояние: " : "State: "}
        {open ? (ru ? "открыта" : "open") : ru ? "закрыта" : "closed"}
      </p>
    </div>
  )
}
