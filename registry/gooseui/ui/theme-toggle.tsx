"use client"

import * as React from "react"
import { cn } from "@/lib/utils"
import {
  getTransitionOrigin,
  startThemeTransition,
  type ThemeTransitionVariant,
} from "@/registry/gooseui/lib/theme-view-transition"
import { Button } from "@/registry/gooseui/ui/button"

const iconProps = {
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 2,
  strokeLinecap: "round",
  strokeLinejoin: "round",
} as const

interface IconState {
  className?: string
  animate: boolean
  visible: boolean
  pending: boolean
  rotate: string
}

function Sun({ className, animate, visible, pending, rotate }: IconState) {
  return (
    <svg
      className={cn("gooseui-theme-toggle-icon", className)}
      data-icon="sun"
      data-animate={animate}
      data-visible={visible}
      data-pending={pending || undefined}
      style={{ "--gooseui-tt-rotate": rotate } as React.CSSProperties}
      {...iconProps}
    >
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41" />
    </svg>
  )
}

function Moon({ className, animate, visible, pending, rotate }: IconState) {
  return (
    <svg
      className={cn("gooseui-theme-toggle-icon", className)}
      data-icon="moon"
      data-animate={animate}
      data-visible={visible}
      data-pending={pending || undefined}
      style={{ "--gooseui-tt-rotate": rotate } as React.CSSProperties}
      {...iconProps}
    >
      <path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z" />
    </svg>
  )
}

// Keyframes instead of a transition: next-themes (disableTransitionOnChange)
// injects `* { transition: none !important }`, which does not stop animations.
// The rotate/scale properties (Tailwind v4) are animated so the last frame
// matches the static classes.
const styles = `
@keyframes gooseui-theme-toggle-in {
  from { rotate: var(--gooseui-tt-rotate); scale: 0; opacity: 0; }
  to { rotate: 0deg; scale: 1; opacity: 1; }
}
@keyframes gooseui-theme-toggle-out {
  from { rotate: 0deg; scale: 1; opacity: 1; }
  to { rotate: var(--gooseui-tt-rotate); scale: 0; opacity: 0; }
}
.gooseui-theme-toggle-icon[data-animate="true"][data-visible="true"] {
  animation: gooseui-theme-toggle-in 300ms ease both;
}
.gooseui-theme-toggle-icon[data-animate="true"][data-visible="false"] {
  animation: gooseui-theme-toggle-out 300ms ease both;
}
/* No theme yet (before mount): the icon follows the .dark class on an ancestor */
.gooseui-theme-toggle-icon[data-pending][data-icon="moon"] { display: none; }
.dark .gooseui-theme-toggle-icon[data-pending][data-icon="moon"] { display: block; }
.dark .gooseui-theme-toggle-icon[data-pending][data-icon="sun"] { display: none; }
@media (prefers-reduced-motion: reduce) {
  .gooseui-theme-toggle-icon { animation: none !important; }
}
`

type Theme = "light" | "dark"
type ThemeToggleTransition = "none" | ThemeTransitionVariant
interface ThemeToggleProps
  extends Omit<React.ComponentProps<typeof Button>, "onChange" | "size"> {
  /** May be omitted before mount: the icon then follows the .dark class. */
  theme?: Theme
  onThemeChange: (theme: Theme) => void
  size?: number
  /**
   * How the theme changes. "none" switches instantly; the other values
   * use the View Transitions API, and without it (or with
   * prefers-reduced-motion) the theme changes at once.
   */
  transition?: ThemeToggleTransition
  /** Transition duration in ms (when transition is not "none"). */
  duration?: number
  /** CSS easing function of the transition (when transition is not "none"). */
  easing?: string
}

function ThemeToggle({
  theme,
  onThemeChange,
  size = 24,
  transition = "none",
  duration,
  easing,
  className,
  onClick,
  ...props
}: ThemeToggleProps) {
  const pending = theme === undefined
  const dark = theme === "dark"
  // Animate only after a user click: the first render and the
  // undefined -> real theme change stay static.
  const [animate, setAnimate] = React.useState(false)
  return (
    <Button
      type="button"
      variant="ghost"
      size="icon"
      className={cn("cursor-pointer text-muted-foreground", className)}
      aria-label={
        pending
          ? "Toggle theme"
          : dark
            ? "Switch to light mode"
            : "Switch to dark mode"
      }
      onClick={(event) => {
        onClick?.(event)
        if (event.defaultPrevented) return
        setAnimate(true)
        const isDark = pending
          ? document.documentElement.classList.contains("dark")
          : dark
        const next: Theme = isDark ? "light" : "dark"
        if (transition === "none") {
          onThemeChange(next)
          return
        }
        startThemeTransition(() => onThemeChange(next), {
          variant: transition,
          duration,
          easing,
          origin: getTransitionOrigin(event),
        })
      }}
      {...props}
    >
      <style href="gooseui-theme-toggle" precedence="default">
        {styles}
      </style>
      <span
        className="relative block shrink-0"
        style={{ width: size, height: size }}
        aria-hidden="true"
      >
        <Sun
          animate={animate}
          visible={!dark}
          pending={pending}
          rotate="90deg"
          className={cn(
            "absolute inset-0 size-full",
            !pending &&
              (dark
                ? "rotate-90 scale-0 opacity-0"
                : "rotate-0 scale-100 opacity-100"),
          )}
        />
        <Moon
          animate={animate}
          visible={dark}
          pending={pending}
          rotate="-90deg"
          className={cn(
            "absolute inset-0 size-full",
            !pending &&
              (dark
                ? "rotate-0 scale-100 opacity-100"
                : "-rotate-90 scale-0 opacity-0"),
          )}
        />
      </span>
    </Button>
  )
}

export { ThemeToggle, type ThemeToggleProps, type ThemeToggleTransition }
