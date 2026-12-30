"use client"

import dynamic from "next/dynamic"
import { useLocale } from "next-intl"
import { type ReactNode, useEffect, useState } from "react"
import type { Dict } from "@/i18n/dict"
import type { Locale } from "@/i18n/routing"
import type { GitHubStarDialogProps } from "@/registry/gooseui/ui/github-star-dialog"

// The star dialog after the first copy on the site. Mounted once in the
// layout, loaded lazily: its code and the GitHub request only happen when
// someone copies something for the first time on this device.
const GitHubStarDialog = dynamic(
  () =>
    import("@/registry/gooseui/ui/github-star-dialog").then(
      (m) => m.GitHubStarDialog,
    ),
  { ssr: false },
)

const STORAGE_KEY = "gooseui-star-prompt"
const OPEN_DELAY = 600

const listeners = new Set<() => void>()

/** Opens the star dialog once per device, a moment after the copy toast */
export function requestStarPrompt() {
  try {
    if (localStorage.getItem(STORAGE_KEY) !== null) return
    localStorage.setItem(STORAGE_KEY, "shown")
  } catch {
    // No storage, no way to remember: do not nag on every copy
    return
  }
  setTimeout(() => {
    for (const open of listeners) open()
  }, OPEN_DELAY)
}

function plural(n: number, one: string, few: string, many: string) {
  const a = Math.abs(n) % 100
  const b = a % 10
  if (a > 10 && a < 20) return many
  if (b > 1 && b < 5) return few
  if (b === 1) return one
  return many
}

type Texts = Pick<
  GitHubStarDialogProps,
  | "title"
  | "description"
  | "badge"
  | "thanksText"
  | "closeLabel"
  | "dismissText"
  | "ctaText"
> & { locale: string }

const en: Texts = {
  locale: "en-US",
  description: (_next, formatted): ReactNode =>
    `Every star lifts GooseUI in GitHub search. Yours will be number ${formatted}.`,
}

const content: Dict<Texts> = {
  en,
  ru: {
    locale: "ru-RU",
    title: (_next, formatted) => `Станьте ${formatted}-м`,
    description: (_next, formatted): ReactNode =>
      `Каждая звезда поднимает GooseUI в поиске GitHub. Ваша будет под номером ${formatted}.`,
    badge: (stars, formatted) =>
      `${formatted} ${plural(stars, "человек уже поставил", "человека уже поставили", "человек уже поставили")} звезду`,
    thanksText: "Спасибо!",
    closeLabel: "Закрыть",
    dismissText: "Может быть, позже",
    ctaText: "Поставить звезду",
  },
}

export function StarPrompt() {
  const t = content[useLocale() as Locale]
  const [mounted, setMounted] = useState(false)
  const [open, setOpen] = useState(false)

  useEffect(() => {
    const show = () => {
      setMounted(true)
      setOpen(true)
    }
    listeners.add(show)
    return () => {
      listeners.delete(show)
    }
  }, [])

  if (!mounted) return null
  return (
    <GitHubStarDialog
      owner="gooselabs-x"
      repo="gooseui"
      open={open}
      onOpenChange={setOpen}
      {...t}
    />
  )
}
