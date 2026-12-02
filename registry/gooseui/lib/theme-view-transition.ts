import type { MouseEvent } from "react"
import { flushSync } from "react-dom"

export type ThemeTransitionVariant =
  | "fade"
  | "scale"
  | "slide"
  | "circle"
  | "wipe"
  | "blur"
  | "diamond"

export type ThemeTransitionOptions = {
  variant?: ThemeTransitionVariant
  /** Transition duration in ms. */
  duration?: number
  /** CSS easing function. */
  easing?: string
}

/** Viewport point the circle and diamond grow from. */
export type ThemeTransitionOrigin = { x: number; y: number }

const STYLE_ATTR = "data-gooseui-theme-transition"

function buildCss(
  variant: ThemeTransitionVariant,
  duration: number,
  easing: string,
  origin: ThemeTransitionOrigin,
) {
  const timing = `${duration}ms ${easing} both`
  const base = `::view-transition-old(root),::view-transition-new(root){animation:none;mix-blend-mode:normal;}`

  switch (variant) {
    case "fade":
      return `::view-transition-old(root),::view-transition-new(root){animation-duration:${duration}ms;animation-timing-function:${easing};}`
    case "scale":
      return `${base}
@keyframes gooseui-tt-scale{from{opacity:0;transform:scale(1.06)}to{opacity:1;transform:scale(1)}}
::view-transition-new(root){animation:gooseui-tt-scale ${timing};}`
    case "slide":
      return `${base}
@keyframes gooseui-tt-slide{from{clip-path:inset(0 0 100% 0)}to{clip-path:inset(0 0 0 0)}}
::view-transition-new(root){animation:gooseui-tt-slide ${timing};}`
    case "wipe":
      return `${base}
@keyframes gooseui-tt-wipe{from{clip-path:inset(0 100% 0 0)}to{clip-path:inset(0 0 0 0)}}
::view-transition-new(root){animation:gooseui-tt-wipe ${timing};}`
    case "blur":
      return `${base}
@keyframes gooseui-tt-blur{from{opacity:1;filter:blur(0)}to{opacity:0;filter:blur(24px)}}
::view-transition-old(root){z-index:1;animation:gooseui-tt-blur ${timing};}
::view-transition-new(root){z-index:0;}`
    case "circle": {
      const { x, y } = origin
      const r = Math.hypot(
        Math.max(x, window.innerWidth - x),
        Math.max(y, window.innerHeight - y),
      )
      return `${base}
@keyframes gooseui-tt-circle{from{clip-path:circle(0px at ${x}px ${y}px)}to{clip-path:circle(${Math.ceil(r)}px at ${x}px ${y}px)}}
::view-transition-new(root){animation:gooseui-tt-circle ${timing};}`
    }
    case "diamond": {
      const { x, y } = origin
      // The diamond must reach the farthest corner: |dx| + |dy| <= r
      const r = Math.ceil(
        Math.max(x, window.innerWidth - x) +
          Math.max(y, window.innerHeight - y),
      )
      return `${base}
@keyframes gooseui-tt-diamond{from{clip-path:polygon(${x}px ${y}px,${x}px ${y}px,${x}px ${y}px,${x}px ${y}px)}to{clip-path:polygon(${x}px ${y - r}px,${x + r}px ${y}px,${x}px ${y + r}px,${x - r}px ${y}px)}}
::view-transition-new(root){animation:gooseui-tt-diamond ${timing};}`
    }
  }
}

function canAnimate() {
  return (
    typeof document !== "undefined" &&
    typeof document.startViewTransition === "function" &&
    !window.matchMedia("(prefers-reduced-motion: reduce)").matches
  )
}

/**
 * Runs `apply` (the function that actually changes the theme) inside a View
 * Transition. Without the API, or with `prefers-reduced-motion: reduce`, it
 * just calls `apply` right away.
 */
export function startThemeTransition(
  apply: () => void,
  {
    variant = "circle",
    duration = 500,
    easing = "ease-in-out",
    origin,
  }: ThemeTransitionOptions & { origin?: ThemeTransitionOrigin } = {},
) {
  if (!canAnimate()) {
    apply()
    return
  }
  const point = origin ?? {
    x: window.innerWidth / 2,
    y: window.innerHeight / 2,
  }
  const style = document.createElement("style")
  style.setAttribute(STYLE_ATTR, "")
  style.textContent = buildCss(variant, duration, easing, point)
  document.head.appendChild(style)

  const transition = document.startViewTransition(() => {
    // Commit the theme change synchronously so the new snapshot sees it
    flushSync(apply)
  })
  // A skipped transition rejects these promises; the theme is applied anyway
  transition.ready.catch(() => {})
  transition.finished.finally(() => style.remove()).catch(() => {})
}

/** Click point, or the element center for keyboard activation. */
export function getTransitionOrigin(
  event: MouseEvent<HTMLElement>,
): ThemeTransitionOrigin {
  if (event.detail > 0) return { x: event.clientX, y: event.clientY }
  const rect = event.currentTarget.getBoundingClientRect()
  return { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 }
}
