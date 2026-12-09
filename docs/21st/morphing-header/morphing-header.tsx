"use client"

import * as React from "react"
import { cn } from "@/lib/utils"

// Two ways to drive the shrinking, both with the same end state:
// 1. Browsers with scroll-driven animations (Chromium): CSS animations on the
//    nearest scroller, no JavaScript work per frame.
// 2. Everything else, or an explicit `scrollContainer`: a passive scroll
//    listener sets `data-compact` on the header and CSS transitions do the rest.
// With prefers-reduced-motion the header switches state without animation.
const css = `
[data-morphing-header]{--mh-pad-full:1.25rem;--mh-pad-compact:.5rem;padding-block:var(--mh-pad-full)}
[data-morphing-logo]{height:var(--mh-logo-full);flex-shrink:0}
[data-morphing-logo="box"]{width:var(--mh-logo-full);font-size:calc(var(--mh-logo-full)*.45)}
[data-morphing-logo][data-compact]{height:var(--mh-logo-compact)}
[data-morphing-logo="box"][data-compact]{width:var(--mh-logo-compact);font-size:calc(var(--mh-logo-compact)*.45)}
[data-morphing-edge]{opacity:0}
@keyframes morphing-header-pad{to{padding-block:var(--mh-pad-compact)}}
@keyframes morphing-header-logo-img{to{height:var(--mh-logo-compact)}}
@keyframes morphing-header-logo-box{to{width:var(--mh-logo-compact);height:var(--mh-logo-compact);font-size:calc(var(--mh-logo-compact)*.45)}}
@keyframes morphing-header-nav{to{gap:1rem;font-size:.875rem}}
@keyframes morphing-header-edge{to{opacity:1}}
@supports (animation-timeline:scroll()){
[data-morphing-header]:not([data-mh-mode="js"]),
[data-morphing-header]:not([data-mh-mode="js"]) [data-morphing-logo]:not([data-compact]),
[data-morphing-header]:not([data-mh-mode="js"]) [data-morphing-nav]:not([data-compact]),
[data-morphing-header]:not([data-mh-mode="js"]) [data-morphing-edge]{
animation-timing-function:linear;animation-fill-mode:both;animation-timeline:scroll(nearest);animation-range:0px var(--mh-threshold,100px)}
[data-morphing-header]:not([data-mh-mode="js"]){animation-name:morphing-header-pad}
[data-morphing-header]:not([data-mh-mode="js"]) [data-morphing-logo="img"]:not([data-compact]){animation-name:morphing-header-logo-img}
[data-morphing-header]:not([data-mh-mode="js"]) [data-morphing-logo="box"]:not([data-compact]){animation-name:morphing-header-logo-box}
[data-morphing-header]:not([data-mh-mode="js"]) [data-morphing-nav]:not([data-compact]){animation-name:morphing-header-nav}
[data-morphing-header]:not([data-mh-mode="js"]) [data-morphing-edge]{animation-name:morphing-header-edge}
}
@media (prefers-reduced-motion:no-preference){
[data-morphing-header][data-mh-mode="js"]{transition:padding-block .3s ease}
[data-mh-mode="js"] [data-morphing-logo]{transition:width .3s ease,height .3s ease,font-size .3s ease}
[data-mh-mode="js"] [data-morphing-nav]{transition:gap .3s ease,font-size .3s ease}
[data-mh-mode="js"] [data-morphing-edge]{transition:opacity .3s ease}
}
[data-morphing-header][data-mh-mode="js"][data-compact]{padding-block:var(--mh-pad-compact)}
[data-mh-mode="js"][data-compact] [data-morphing-logo]:not([data-compact]){height:var(--mh-logo-compact)}
[data-mh-mode="js"][data-compact] [data-morphing-logo="box"]:not([data-compact]){width:var(--mh-logo-compact);font-size:calc(var(--mh-logo-compact)*.45)}
[data-mh-mode="js"][data-compact] [data-morphing-nav]:not([data-compact]){gap:1rem;font-size:.875rem}
[data-mh-mode="js"][data-compact] [data-morphing-edge]{opacity:1}
`

function findScroller(el: HTMLElement): HTMLElement | Window {
  let node = el.parentElement
  while (node && node !== document.body && node !== document.documentElement) {
    if (/(auto|scroll|overlay)/.test(getComputedStyle(node).overflowY)) {
      return node
    }
    node = node.parentElement
  }
  return window
}

/**
 * Fallback for browsers without `animation-timeline`: toggles `data-compact`
 * on the header from a passive scroll listener (rAF-throttled, with hysteresis).
 */
function useCompactOnScroll(
  ref: React.RefObject<HTMLElement | null>,
  threshold: number,
  scrollContainer?: React.RefObject<HTMLElement | null>,
  onCompactChange?: (compact: boolean) => void,
) {
  const onChange = React.useRef(onCompactChange)
  onChange.current = onCompactChange

  React.useEffect(() => {
    const el = ref.current
    if (!el) return
    const scroller = scrollContainer?.current ?? findScroller(el)
    const native =
      !scrollContainer &&
      !onChange.current &&
      typeof CSS !== "undefined" &&
      CSS.supports("animation-timeline", "scroll()")
    if (native) return

    el.dataset.mhMode = "js"
    let frame = 0
    const update = () => {
      frame = 0
      const top =
        scroller instanceof Window ? scroller.scrollY : scroller.scrollTop
      const compact = el.hasAttribute("data-compact")
      const next = compact ? top > threshold * 0.25 : top > threshold * 0.5
      if (next !== compact) {
        el.toggleAttribute("data-compact", next)
        onChange.current?.(next)
      }
    }
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update)
    }

    update()
    scroller.addEventListener("scroll", onScroll, { passive: true })
    return () => {
      if (frame) cancelAnimationFrame(frame)
      scroller.removeEventListener("scroll", onScroll)
      delete el.dataset.mhMode
      el.removeAttribute("data-compact")
    }
  }, [ref, threshold, scrollContainer])
}

/* -------------------------------------------------------------------------- */
/* MorphingHeader                                                             */
/* -------------------------------------------------------------------------- */

export interface MorphingHeaderProps {
  children: React.ReactNode
  /** Render as a landmark `header` (default) or a plain `div`. */
  as?: "header" | "div"
  className?: string
  /** Classes for the inner row that holds the content (max width, padding). */
  innerClassName?: string
  /** Scroll distance in px over which the header becomes compact. */
  compactThreshold?: number
  /** Scroll element to follow. By default the nearest scrolling ancestor, or the page. */
  scrollContainer?: React.RefObject<HTMLElement | null>
  /**
   * Called when the header switches between full and compact.
   * Passing it switches the header to the scroll-listener mode.
   */
  onCompactChange?: (compact: boolean) => void
  /** Accessible name of the header landmark. */
  label?: string
}

/**
 * Morphing Header
 *
 * A sticky header that shrinks while the page scrolls: vertical padding, the
 * logo and the nav spacing follow the scroll position, and a frosted background
 * with a border and shadow fades in. Compose it with `MorphingLogo` and
 * `MorphingNav`. Chromium uses scroll-driven CSS animations; other browsers
 * get a small scroll listener with CSS transitions.
 */
export function MorphingHeader({
  children,
  as: Tag = "header",
  className,
  innerClassName,
  compactThreshold = 100,
  scrollContainer,
  onCompactChange,
  label = "Site header",
}: MorphingHeaderProps) {
  const ref = React.useRef<HTMLElement>(null)
  useCompactOnScroll(ref, compactThreshold, scrollContainer, onCompactChange)
  const Root = Tag as React.ElementType

  return (
    <Root
      ref={ref}
      data-morphing-header=""
      aria-label={Tag === "header" ? label : undefined}
      className={cn("sticky top-0 z-50 w-full", className)}
      style={
        { "--mh-threshold": `${compactThreshold}px` } as React.CSSProperties
      }
    >
      <style>{css}</style>
      <span
        aria-hidden="true"
        data-morphing-edge=""
        className="pointer-events-none absolute inset-0 border-b border-border bg-background/80 shadow-sm backdrop-blur-md"
      />
      <div
        className={cn(
          "relative mx-auto flex max-w-screen-xl items-center justify-between gap-4 px-4",
          innerClassName,
        )}
      >
        {children}
      </div>
    </Root>
  )
}

/* -------------------------------------------------------------------------- */
/* MorphingLogo                                                               */
/* -------------------------------------------------------------------------- */

export interface MorphingLogoProps {
  /** Image URL. Without it `children` are rendered inside a square box. */
  src?: string
  alt?: string
  /** Custom mark (text, svg, img) when `src` is not set. */
  children?: React.ReactNode
  className?: string
  /** Size in px when the header is compact. */
  compactSize?: number
  /** Size in px when the header is at the top. */
  fullSize?: number
  /** Always show the compact size, without the scroll animation. */
  isCompact?: boolean
}

/**
 * Morphing Logo
 *
 * A logo that shrinks from `fullSize` to `compactSize` together with the
 * header. Pass `src` for an image or `children` for a custom mark.
 */
export function MorphingLogo({
  src,
  alt = "",
  children,
  className,
  compactSize = 32,
  fullSize = 48,
  isCompact = false,
}: MorphingLogoProps) {
  const style = {
    "--mh-logo-full": `${fullSize}px`,
    "--mh-logo-compact": `${compactSize}px`,
  } as React.CSSProperties

  if (src) {
    return (
      <img
        src={src}
        alt={alt}
        data-morphing-logo="img"
        data-compact={isCompact || undefined}
        className={cn("w-auto", className)}
        style={style}
      />
    )
  }

  return (
    <span
      data-morphing-logo="box"
      data-compact={isCompact || undefined}
      className={cn(
        "inline-flex items-center justify-center overflow-hidden rounded-[28%] bg-primary font-semibold text-primary-foreground [&>img]:size-full [&>img]:object-contain [&>svg]:size-[60%]",
        className,
      )}
      style={style}
    >
      {children}
    </span>
  )
}

/* -------------------------------------------------------------------------- */
/* MorphingNav                                                                */
/* -------------------------------------------------------------------------- */

export interface MorphingNavProps {
  children: React.ReactNode
  className?: string
  /** Accessible name of the navigation landmark. */
  label?: string
  /** Always show the compact spacing, without the scroll animation. */
  isCompact?: boolean
}

/**
 * Morphing Nav
 *
 * Navigation whose gap and font size shrink together with the header.
 */
export function MorphingNav({
  children,
  className,
  label = "Main",
  isCompact = false,
}: MorphingNavProps) {
  return (
    <nav
      aria-label={label}
      data-morphing-nav=""
      data-compact={isCompact || undefined}
      className={cn(
        "flex items-center whitespace-nowrap",
        isCompact ? "gap-4 text-sm" : "gap-6 text-base",
        className,
      )}
    >
      {children}
    </nav>
  )
}

export default MorphingHeader
