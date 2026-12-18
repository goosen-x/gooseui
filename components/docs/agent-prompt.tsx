"use client"

import { useLocale } from "next-intl"
import { useCopyToast } from "@/hooks/use-copy-toast"
import type { Dict } from "@/i18n/dict"
import type { Locale } from "@/i18n/routing"
import { cn } from "@/lib/utils"
import { CopyField } from "@/registry/gooseui/ui/copy-field"

export const AGENT_PROMPT =
  "Set up GooseUI in this project by following https://gooseui.pro/setup.md"

const en = { label: "Prompt", copied: "Prompt copied" }
const content: Dict<typeof en> = {
  en,
  ru: { label: "Промпт", copied: "Промпт скопирован" },
}

type AgentPromptProps = {
  /** Text before the field; defaults to a localized "Prompt". */
  label?: string
  prompt?: string
  /** Cut the prompt to one line (the hero), or let it wrap (docs). */
  truncate?: boolean
  className?: string
}

/** The one-line prompt a person pastes to their AI agent, with a copy button. */
export function AgentPrompt({
  label,
  prompt = AGENT_PROMPT,
  truncate = false,
  className,
}: AgentPromptProps) {
  const t = content[useLocale() as Locale]
  const copyToast = useCopyToast()
  return (
    <CopyField
      label={label ?? t.label}
      value={prompt}
      mono
      truncate={truncate}
      className={cn("w-full", className)}
      {...copyToast(t.copied)}
    />
  )
}
