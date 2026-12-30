"use client"

import { useLocale } from "next-intl"
import type { Dict } from "@/i18n/dict"
import type { Locale } from "@/i18n/routing"
import { Button } from "@/registry/gooseui/ui/button"
import {
  GitHubStarDialog,
  type GitHubStarDialogProps,
} from "@/registry/gooseui/ui/github-star-dialog"

function plural(n: number, one: string, few: string, many: string) {
  const a = Math.abs(n) % 100
  const b = a % 10
  if (a > 10 && a < 20) return many
  if (b > 1 && b < 5) return few
  if (b === 1) return one
  return many
}

type DialogTexts = Pick<
  GitHubStarDialogProps,
  | "locale"
  | "title"
  | "description"
  | "badge"
  | "thanksText"
  | "goalText"
  | "progressLabel"
  | "closeLabel"
  | "dismissText"
  | "ctaText"
>

const en = {
  openDialog: "Open dialog",
  withGoal: "With a goal",
  liveCount: "Live star count",
  // The component defaults are English, so only the description is set
  dialog: {
    description: (_next: number, formatted: string) =>
      `Every star lifts GooseUI in GitHub search. Yours will be number ${formatted}.`,
  } as DialogTexts,
}

const content: Dict<typeof en> = {
  en,
  ru: {
    openDialog: "Открыть диалог",
    withGoal: "С целью",
    liveCount: "Живой счётчик звёзд",
    dialog: {
      locale: "ru-RU",
      title: (_next, formatted) => `Станьте ${formatted}-м`,
      description: (_next, formatted) =>
        `Каждая звезда поднимает GooseUI в поиске GitHub. Ваша будет под номером ${formatted}.`,
      badge: (stars, formatted) =>
        `${formatted} ${plural(stars, "человек уже поставил", "человека уже поставили", "человек уже поставили")} звезду`,
      thanksText: "Спасибо!",
      goalText: (remaining, goal) =>
        remaining > 0 ? `ещё ${remaining} до ${goal}` : "Цель достигнута!",
      progressLabel: "Звёзды до цели",
      closeLabel: "Закрыть",
      dismissText: "Может быть, позже",
      ctaText: "Поставить звезду",
    },
  },
}

export function GitHubStarDialogDemo() {
  const t = content[useLocale() as Locale]
  return (
    <GitHubStarDialog
      owner="gooselabs-x"
      repo="gooseui"
      initialStars={33}
      {...t.dialog}
      trigger={<Button type="button">{t.openDialog}</Button>}
    />
  )
}

export function GitHubStarDialogGoalDemo() {
  const t = content[useLocale() as Locale]
  return (
    <GitHubStarDialog
      owner="gooselabs-x"
      repo="gooseui"
      initialStars={33}
      goal={50}
      {...t.dialog}
      trigger={
        <Button type="button" variant="outline">
          {t.withGoal}
        </Button>
      }
    />
  )
}

export function GitHubStarDialogLiveDemo() {
  const t = content[useLocale() as Locale]
  return (
    <GitHubStarDialog
      owner="gooselabs-x"
      repo="gooseui"
      {...t.dialog}
      trigger={
        <Button type="button" variant="outline">
          {t.liveCount}
        </Button>
      }
    />
  )
}
