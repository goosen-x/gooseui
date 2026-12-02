"use client"

import { useTheme } from "next-themes"
import * as React from "react"
import {
  ThemeToggle,
  type ThemeToggleTransition,
} from "@/registry/gooseui/ui/theme-toggle"
import {
  ToggleGroup,
  ToggleGroupItem,
} from "@/registry/gooseui/ui/toggle-group"

const transitions: ThemeToggleTransition[] = [
  "none",
  "fade",
  "scale",
  "slide",
  "circle",
  "wipe",
  "blur",
  "diamond",
]

interface ThemeToggleDemoProps {
  withLabel?: boolean
  labels?: { light: string; dark: string }
  transition?: ThemeToggleTransition
}

export function ThemeToggleDemo({
  withLabel,
  labels = { light: "Light", dark: "Dark" },
  transition,
}: ThemeToggleDemoProps) {
  // Демо привязано к реальной теме сайта
  const { resolvedTheme, setTheme } = useTheme()
  const [mounted, setMounted] = React.useState(false)
  React.useEffect(() => setMounted(true), [])
  const theme = mounted && resolvedTheme === "dark" ? "dark" : "light"
  const toggle = (
    <ThemeToggle
      theme={theme}
      onThemeChange={setTheme}
      transition={transition}
      duration={transition === "none" ? undefined : 700}
      disabled={!mounted}
    />
  )
  if (!withLabel) return toggle
  return (
    <div className="flex items-center gap-2">
      {toggle}
      <span className="text-sm">
        {theme === "dark" ? labels.dark : labels.light}
      </span>
    </div>
  )
}

export function ThemeToggleTransitionDemo({
  groupLabel = "Transition",
}: {
  groupLabel?: string
}) {
  const [transition, setTransition] =
    React.useState<ThemeToggleTransition>("circle")
  return (
    <div className="flex max-w-full flex-col items-center gap-6">
      <ToggleGroup
        type="single"
        aria-label={groupLabel}
        value={transition}
        onValueChange={(value) => setTransition(value as ThemeToggleTransition)}
        className="max-w-full flex-wrap justify-center"
      >
        {transitions.map((name) => (
          <ToggleGroupItem
            key={name}
            value={name}
            className="font-mono text-xs"
          >
            {name}
          </ToggleGroupItem>
        ))}
      </ToggleGroup>
      <ThemeToggleDemo transition={transition} />
    </div>
  )
}
