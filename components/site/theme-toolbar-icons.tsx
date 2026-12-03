"use client"

import { useTheme } from "next-themes"
import * as React from "react"
import { cn } from "@/lib/utils"
import { AnimatedIcon } from "@/registry/gooseui/ui/animated-icon"

const subscribeNoop = () => () => {}

function useMounted() {
  return React.useSyncExternalStore(
    subscribeNoop,
    () => true,
    () => false,
  )
}

/**
 * Sun / moon for the floating toolbar: shows the current theme and morphs on
 * switch. Before mount the theme is unknown, so both poses are rendered and
 * the .dark class picks one, no hydration mismatch and no flash.
 *
 * next-themes runs with disableTransitionOnChange and blocks all transitions
 * for a moment while the theme class changes, so the icon state follows the
 * theme a bit later, when transitions work again.
 */
export function ThemeSunMoonIcon({ className }: { className?: string }) {
  const { resolvedTheme } = useTheme()
  const mounted = useMounted()
  const dark = resolvedTheme === "dark"
  const [shownDark, setShownDark] = React.useState<boolean | null>(null)

  React.useEffect(() => {
    if (!mounted || resolvedTheme === undefined) return
    if (shownDark === null) {
      setShownDark(dark)
      return
    }
    if (shownDark === dark) return
    const id = window.setTimeout(() => setShownDark(dark), 40)
    return () => window.clearTimeout(id)
  }, [mounted, resolvedTheme, dark, shownDark])

  if (shownDark === null) {
    return (
      <>
        <AnimatedIcon
          name="sun-moon"
          active={false}
          className={cn("dark:hidden", className)}
        />
        <AnimatedIcon
          name="sun-moon"
          active
          className={cn("hidden dark:block", className)}
        />
      </>
    )
  }
  return (
    <AnimatedIcon name="sun-moon" active={shownDark} className={className} />
  )
}

export function BrushIcon({ className }: { className?: string }) {
  return <AnimatedIcon name="brush-cleaning" className={className} />
}
