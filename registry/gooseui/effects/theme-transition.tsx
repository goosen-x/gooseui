"use client"

import { useTheme } from "next-themes"
import { useCallback } from "react"
import {
  getTransitionOrigin,
  startThemeTransition,
  type ThemeTransitionOptions,
  type ThemeTransitionOrigin,
  type ThemeTransitionVariant,
} from "@/registry/gooseui/lib/theme-view-transition"
import {
  ThemeToggle,
  type ThemeToggleProps,
} from "@/registry/gooseui/ui/theme-toggle"

export {
  getTransitionOrigin,
  startThemeTransition,
  type ThemeTransitionOptions,
  type ThemeTransitionOrigin,
  type ThemeTransitionVariant,
}

/** `useTheme` from next-themes with a View Transition around every theme change. */
export function useThemeTransition({
  variant = "circle",
  duration = 500,
  easing = "ease-in-out",
}: ThemeTransitionOptions = {}) {
  const themeState = useTheme()
  const { setTheme: applyTheme, resolvedTheme } = themeState

  const setTheme = useCallback(
    (theme: string, origin?: ThemeTransitionOrigin) => {
      startThemeTransition(() => applyTheme(theme), {
        variant,
        duration,
        easing,
        origin,
      })
    },
    [applyTheme, variant, duration, easing],
  )

  const toggleTheme = useCallback(
    (origin?: ThemeTransitionOrigin) => {
      setTheme(resolvedTheme === "dark" ? "light" : "dark", origin)
    },
    [resolvedTheme, setTheme],
  )

  return { ...themeState, setTheme, toggleTheme }
}

export type ThemeTransitionToggleProps = Omit<
  ThemeToggleProps,
  "theme" | "onThemeChange" | "transition" | "children" | "variant"
> &
  ThemeTransitionOptions & {
    labels?: { toLight?: string; toDark?: string }
  }

/**
 * @deprecated Use `<ThemeToggle transition="circle" />` from
 * `@gooseui/theme-toggle` with next-themes instead. This wrapper is kept for
 * backward compatibility and only wires ThemeToggle to next-themes.
 */
export function ThemeTransitionToggle({
  variant = "circle",
  duration,
  easing,
  labels,
  ...props
}: ThemeTransitionToggleProps) {
  const { resolvedTheme, setTheme } = useTheme()
  const theme =
    resolvedTheme === undefined
      ? undefined
      : resolvedTheme === "dark"
        ? "dark"
        : "light"
  const label = labels
    ? theme === "dark"
      ? (labels.toLight ?? "Switch to light theme")
      : (labels.toDark ?? "Switch to dark theme")
    : undefined

  return (
    <ThemeToggle
      theme={theme}
      onThemeChange={setTheme}
      transition={variant}
      duration={duration}
      easing={easing}
      {...(label ? { "aria-label": label, title: label } : {})}
      {...props}
    />
  )
}
