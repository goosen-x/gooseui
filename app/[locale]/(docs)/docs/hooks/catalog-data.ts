import type { ReviewStatus } from "@/lib/config/docs-navigation"

export const hookGroups = ["input", "viewport", "browser", "other"] as const

type HookGroup = (typeof hookGroups)[number]

export type CatalogHook = {
  href: string
  name: string
  description?: string
  group: HookGroup
  isNew?: boolean
  isDraft?: boolean
  reviewStatus?: ReviewStatus
}

export const hookGroupBySlug: Partial<Record<string, HookGroup>> = {
  "use-copy-to-clipboard": "input",
  "use-deferred-interaction": "browser",
  "use-file-drop": "input",
  "use-horizontal-wheel": "viewport",
  "use-keyboard-fit": "viewport",
  "use-keyboard-layout": "input",
  "use-near-viewport": "viewport",
  "use-notification-permission": "browser",
  "use-now": "browser",
  "use-scroll-spy": "viewport",
  "use-scroll-threshold": "viewport",
  "use-sound-effects": "browser",
}
