"use client"

import * as React from "react"
import styles from "./theme-toggle.module.css"

const cx = (...names: (string | false | null | undefined)[]) =>
  names.filter(Boolean).join(" ")

import {
  getTransitionOrigin,
  startThemeTransition,
  type ThemeTransitionVariant,
} from "@/registry/gooseui/lib/theme-view-transition"
import { Button } from "../button/button"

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
      className={cx(styles.icon, className)}
      data-icon="sun"
      data-animate={animate}
      data-visible={visible}
      data-pending={pending || undefined}
      style={{ "--tt-rotate": rotate } as React.CSSProperties}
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
      className={cx(styles.icon, className)}
      data-icon="moon"
      data-animate={animate}
      data-visible={visible}
      data-pending={pending || undefined}
      style={{ "--tt-rotate": rotate } as React.CSSProperties}
      {...iconProps}
    >
      <path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z" />
    </svg>
  )
}

// Keyframes instead of a transition: next-themes (disableTransitionOnChange)
// injects `* { transition: none !important }`, which does not stop animations.
// The individual rotate/scale properties are animated so the last frame
// matches the static state in theme-toggle.module.css.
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
      data-slot="theme-toggle"
      className={cx(styles.toggle, className)}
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
      <span
        className={styles.icons}
        style={{ inlineSize: `${size / 16}rem`, blockSize: `${size / 16}rem` }}
        aria-hidden="true"
      >
        <Sun
          animate={animate}
          visible={!dark}
          pending={pending}
          rotate="90deg"
        />
        <Moon
          animate={animate}
          visible={dark}
          pending={pending}
          rotate="-90deg"
        />
      </span>
    </Button>
  )
}

export { ThemeToggle, type ThemeToggleProps, type ThemeToggleTransition }
