"use client"

import { Menu } from "lucide-react"
import { useTheme } from "next-themes"
import * as React from "react"
import { cn } from "@/lib/utils"
import {
  type LanguageOption,
  LanguageSwitcher,
} from "@/registry/gooseui/ui/language-switcher"
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/registry/gooseui/ui/sheet"
import { ThemeToggle } from "@/registry/gooseui/ui/theme-toggle"

const subscribe = () => () => {}

/** Theme toggle wired to next-themes. Before mount the icon follows `.dark`. */
export function HeaderPortfolioTheme({ className }: { className?: string }) {
  const { resolvedTheme, setTheme } = useTheme()
  const mounted = React.useSyncExternalStore(
    subscribe,
    () => true,
    () => false,
  )
  const theme =
    mounted && (resolvedTheme === "dark" || resolvedTheme === "light")
      ? resolvedTheme
      : undefined
  return (
    <ThemeToggle
      theme={theme}
      onThemeChange={setTheme}
      size={16}
      className={cn(
        "size-8 rounded-lg border border-border/60 hover:bg-muted/60 hover:text-foreground",
        className,
      )}
    />
  )
}

export interface HeaderPortfolioLanguageProps {
  languages: LanguageOption[]
  locale: string
  /** Called with the chosen code. Client parents only. */
  onLocaleChange?: (code: string) => void
  label: string
  showCode?: boolean
  className?: string
}

/**
 * Language select. Items with `href` navigate on their own; otherwise the
 * choice is kept locally and reported through `onLocaleChange`.
 */
export function HeaderPortfolioLanguage({
  languages,
  locale,
  onLocaleChange,
  label,
  showCode = false,
  className,
}: HeaderPortfolioLanguageProps) {
  const [value, setValue] = React.useState(locale)
  React.useEffect(() => setValue(locale), [locale])
  const navigates = languages.some((language) => language.href !== undefined)
  return (
    <LanguageSwitcher
      languages={languages}
      value={value}
      onValueChange={
        navigates && !onLocaleChange
          ? undefined
          : (code) => {
              setValue(code)
              onLocaleChange?.(code)
            }
      }
      labels={{ language: label }}
      size="sm"
      showCode={showCode}
      className={cn("h-8 rounded-lg [&>span]:text-base", className)}
    />
  )
}

export interface HeaderPortfolioSheetProps {
  labels: { open: string; title: string }
  /** Sheet body, rendered on the server. */
  children: React.ReactNode
  className?: string
}

/** Burger and the right-side sheet. Closes on Escape, backdrop or link click. */
export function HeaderPortfolioSheet({
  labels,
  children,
  className,
}: HeaderPortfolioSheetProps) {
  const [open, setOpen] = React.useState(false)
  React.useEffect(() => {
    if (!open) return
    // Close when the viewport grows to the desktop layout.
    const desktop = window.matchMedia("(min-width: 80rem)")
    const onChange = () => {
      if (desktop.matches) setOpen(false)
    }
    desktop.addEventListener("change", onChange)
    return () => desktop.removeEventListener("change", onChange)
  }, [open])
  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger
        aria-label={labels.open}
        data-slot="header-portfolio-burger"
        className={cn(
          "flex size-11 items-center justify-center rounded-md text-muted-foreground outline-none transition-colors hover:text-foreground focus-visible:ring-[3px] focus-visible:ring-ring/50",
          className,
        )}
      >
        <Menu aria-hidden="true" className="size-6" />
      </SheetTrigger>
      <SheetContent
        side="right"
        className="w-full max-w-[25rem] overflow-y-auto overscroll-contain sm:max-w-[25rem]"
        onClick={(event) => {
          if (event.target instanceof Element && event.target.closest("a"))
            setOpen(false)
        }}
      >
        <SheetHeader className="p-4 pr-12">
          <SheetTitle>{labels.title}</SheetTitle>
        </SheetHeader>
        {children}
      </SheetContent>
    </Sheet>
  )
}
