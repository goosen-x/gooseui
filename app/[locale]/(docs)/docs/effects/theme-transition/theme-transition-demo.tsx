"use client"

import { useLocale } from "next-intl"
import { useTheme } from "next-themes"
import { useEffect, useState } from "react"
import {
  getTransitionOrigin,
  type ThemeTransitionVariant,
  useThemeTransition,
} from "@/registry/gooseui/effects/theme-transition"
import { Button } from "@/registry/gooseui/ui/button"
import { ThemeToggle } from "@/registry/gooseui/ui/theme-toggle"

const variants: ThemeTransitionVariant[] = [
  "circle",
  "diamond",
  "wipe",
  "blur",
  "fade",
  "scale",
  "slide",
]

const texts = {
  en: {
    toggle: "Ready-made ThemeToggle",
  },
  ru: {
    toggle: "Готовый ThemeToggle",
  },
}

function VariantButton({ variant }: { variant: ThemeTransitionVariant }) {
  const { toggleTheme } = useThemeTransition({ variant, duration: 600 })
  return (
    <Button
      variant="ghost"
      type="button"
      onClick={(event) => toggleTheme(getTransitionOrigin(event))}
      className="h-9 cursor-pointer rounded-md border bg-background px-4 font-mono text-sm transition-colors hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
    >
      {variant}
    </Button>
  )
}

export function ThemeTransitionDemo() {
  const locale = useLocale() as keyof typeof texts
  const t = texts[locale] ?? texts.en
  const { resolvedTheme, setTheme } = useTheme()
  const [mounted, setMounted] = useState(false)
  useEffect(() => setMounted(true), [])

  return (
    <div className="flex flex-col items-center gap-6">
      <div className="flex flex-wrap justify-center gap-2">
        {variants.map((variant) => (
          <VariantButton key={variant} variant={variant} />
        ))}
      </div>
      <div className="flex items-center gap-3 text-sm text-muted-foreground">
        <span>{t.toggle}</span>
        <ThemeToggle
          theme={
            mounted ? (resolvedTheme === "dark" ? "dark" : "light") : undefined
          }
          onThemeChange={setTheme}
          transition="circle"
          duration={600}
          disabled={!mounted}
        />
      </div>
    </div>
  )
}
