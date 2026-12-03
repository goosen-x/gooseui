"use client"

import { SearchIcon } from "lucide-react"
import { useIsMac } from "@/hooks/use-is-mac"
import { cn } from "@/lib/utils"
import { Button } from "@/registry/gooseui/ui/button"
import { ButtonGroup } from "@/registry/gooseui/ui/button-group"
import { Kbd, KbdGroup } from "@/registry/gooseui/ui/kbd"
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/registry/gooseui/ui/tooltip"

export type VariantText = { label: string; search: string }

type VariantProps = VariantText & { compact?: boolean }

function useMod() {
  return useIsMac() ? "⌘" : "Ctrl"
}

/** 0. Текущая кнопка в шапке: для сравнения */
export function CurrentVariant({ label }: VariantProps) {
  const mod = useMod()
  return (
    <button
      type="button"
      className={cn(
        "inline-flex w-56 items-center gap-2 rounded-md border border-input",
        "bg-muted/50 px-3 py-1.5 text-sm text-muted-foreground",
        "cursor-pointer shadow-sm transition-colors",
        "hover:bg-accent hover:text-accent-foreground",
      )}
    >
      <SearchIcon className="size-4" />
      <span className="truncate">{label}</span>
      <KbdGroup className="ml-auto">
        <Kbd>{mod}</Kbd>
        <Kbd>K</Kbd>
      </KbdGroup>
    </button>
  )
}

/** 1. Одна клавиша «⌘K» с той же обводкой, что у кнопки */
export function PillVariant({ label, search, compact }: VariantProps) {
  const mod = useMod()
  if (compact)
    return (
      <Button variant="outline" size="icon" aria-label={search}>
        <SearchIcon />
      </Button>
    )
  return (
    <Button
      variant="outline"
      className="w-56 justify-start pr-1.5 font-normal text-muted-foreground"
    >
      <SearchIcon />
      <span className="truncate">{label}</span>
      <Kbd className="ml-auto h-6 rounded-sm border-input bg-transparent px-2 shadow-none dark:border-input">
        {mod}K
      </Kbd>
    </Button>
  )
}

/** 2. Без обводок: мягкий фон, «⌘K» приглушённым текстом */
export function SoftVariant({ label, search, compact }: VariantProps) {
  const mod = useMod()
  if (compact)
    return (
      <Button
        variant="secondary"
        size="icon"
        aria-label={search}
        className="bg-muted text-muted-foreground shadow-none hover:bg-accent"
      >
        <SearchIcon />
      </Button>
    )
  return (
    <Button
      variant="secondary"
      className="w-56 justify-start bg-muted font-normal text-muted-foreground shadow-none hover:bg-accent hover:text-accent-foreground"
    >
      <SearchIcon />
      <span className="truncate">{label}</span>
      <Kbd className="ml-auto border-0 bg-transparent px-0 text-xs text-muted-foreground/70 shadow-none">
        {mod}K
      </Kbd>
    </Button>
  )
}

/** 3. Поле-инпут: рамка, плейсхолдер, «⌘K» тонким текстом внутри */
export function FieldVariant({ label, search, compact }: VariantProps) {
  const mod = useMod()
  if (compact)
    return (
      <Button
        variant="outline"
        size="icon"
        aria-label={search}
        className="rounded-full"
      >
        <SearchIcon />
      </Button>
    )
  return (
    <Button
      variant="outline"
      className="h-9 w-64 justify-start rounded-full bg-background px-3.5 font-normal text-muted-foreground shadow-none hover:scale-100 hover:border-ring/60 hover:bg-background hover:text-muted-foreground active:scale-100 dark:bg-input/30 dark:hover:bg-input/30"
    >
      <SearchIcon />
      <span className="truncate">{label}</span>
      <span className="ml-auto text-xs font-light tracking-wide text-muted-foreground/70">
        {mod} K
      </span>
    </Button>
  )
}

/** 4. Иконочная кнопка как соседи шапки, сочетание только в подсказке */
export function IconTooltipVariant({ search }: VariantProps) {
  const mod = useMod()
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <Button variant="outline" size="icon" aria-label={search}>
          <SearchIcon />
        </Button>
      </TooltipTrigger>
      <TooltipContent side="bottom" className="flex items-center gap-2">
        {search}
        <Kbd>{mod}K</Kbd>
      </TooltipContent>
    </Tooltip>
  )
}

/** 5. Сегменты: лупа | ⌘K в одной общей обводке */
export function SegmentedVariant({ label, search, compact }: VariantProps) {
  const mod = useMod()
  return (
    <ButtonGroup aria-label={search}>
      <Button
        variant="outline"
        size={compact ? "icon" : "default"}
        aria-label={compact ? search : undefined}
        className={cn(
          "font-normal text-muted-foreground",
          !compact && "w-44 justify-start",
        )}
      >
        <SearchIcon />
        {!compact && <span className="truncate">{label}</span>}
      </Button>
      <Button
        variant="outline"
        tabIndex={-1}
        aria-hidden
        className="px-2.5 font-mono text-xs text-muted-foreground"
      >
        {mod}K
      </Button>
    </ButtonGroup>
  )
}

export const VARIANTS = [
  { id: 1, Component: PillVariant, hasCompact: true },
  { id: 2, Component: SoftVariant, hasCompact: true },
  { id: 3, Component: FieldVariant, hasCompact: true },
  { id: 4, Component: IconTooltipVariant, hasCompact: false },
  { id: 5, Component: SegmentedVariant, hasCompact: true },
] as const

/** Ряд вариантов в одной теме: широкая и узкая версии */
export function VariantRows({
  text,
  descriptions,
  compactLabel,
  currentLabel,
}: {
  text: VariantText
  descriptions: Record<number, string>
  compactLabel: string
  currentLabel: string
}) {
  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center gap-4 border-b border-dashed pb-5">
        <span className="w-6 text-sm font-semibold text-muted-foreground">
          0
        </span>
        <CurrentVariant {...text} />
        <span className="text-sm text-muted-foreground">{currentLabel}</span>
      </div>
      {VARIANTS.map(({ id, Component, hasCompact }) => (
        <div key={id} className="flex flex-wrap items-center gap-4">
          <span className="w-6 text-sm font-semibold">{id}</span>
          <div className="flex w-72 items-center">
            <Component {...text} />
          </div>
          <div className="flex w-32 items-center gap-2">
            {hasCompact && <Component {...text} compact />}
            {hasCompact && (
              <span className="text-xs text-muted-foreground">
                {compactLabel}
              </span>
            )}
          </div>
          <span className="min-w-60 flex-1 text-sm text-muted-foreground">
            {descriptions[id]}
          </span>
        </div>
      ))}
    </div>
  )
}
