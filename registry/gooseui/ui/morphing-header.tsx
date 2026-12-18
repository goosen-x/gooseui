"use client"

import * as React from "react"
import { cn } from "@/lib/utils"

// Two ways to drive the shrinking, both with the same end state:
// 1. Chromium: scroll-driven CSS animations on the nearest scroller (no JS work per frame).
// 2. Everything else (Safari, Firefox) or an explicit `scrollContainer`: a tiny passive
//    scroll listener sets `data-compact` on the header and CSS transitions do the rest.
// With prefers-reduced-motion the header stays full size.
const css = `
[data-gooseui-morphing-logo]{height:var(--mh-logo-full);flex-shrink:0}
[data-gooseui-morphing-logo="box"]{width:var(--mh-logo-full);font-size:calc(var(--mh-logo-full)*.45)}
[data-gooseui-morphing-logo][data-compact]{height:var(--mh-logo-compact)}
[data-gooseui-morphing-logo="box"][data-compact]{width:var(--mh-logo-compact);font-size:calc(var(--mh-logo-compact)*.45)}
[data-gooseui-morphing-edge]{opacity:0}
@keyframes gooseui-mh-header{to{padding-block:.5rem}}
@keyframes gooseui-mh-logo-img{to{height:var(--mh-logo-compact)}}
@keyframes gooseui-mh-logo-box{to{width:var(--mh-logo-compact);height:var(--mh-logo-compact);font-size:calc(var(--mh-logo-compact)*.45)}}
@keyframes gooseui-mh-nav{to{gap:1rem;font-size:.875rem}}
@keyframes gooseui-mh-edge{to{opacity:1}}
@media (prefers-reduced-motion:no-preference){
@supports (animation-timeline:scroll()){
[data-gooseui-morphing-header]:not([data-mh-mode="js"]),
[data-gooseui-morphing-header]:not([data-mh-mode="js"]) [data-gooseui-morphing-logo]:not([data-compact]),
[data-gooseui-morphing-header]:not([data-mh-mode="js"]) [data-gooseui-morphing-nav]:not([data-compact]),
[data-gooseui-morphing-header]:not([data-mh-mode="js"]) [data-gooseui-morphing-edge]{
animation-timing-function:linear;animation-fill-mode:both;animation-timeline:scroll(nearest);animation-range:0px var(--mh-threshold,100px)}
[data-gooseui-morphing-header]:not([data-mh-mode="js"]){animation-name:gooseui-mh-header}
[data-gooseui-morphing-header]:not([data-mh-mode="js"]) [data-gooseui-morphing-logo="img"]:not([data-compact]){animation-name:gooseui-mh-logo-img}
[data-gooseui-morphing-header]:not([data-mh-mode="js"]) [data-gooseui-morphing-logo="box"]:not([data-compact]){animation-name:gooseui-mh-logo-box}
[data-gooseui-morphing-header]:not([data-mh-mode="js"]) [data-gooseui-morphing-nav]:not([data-compact]){animation-name:gooseui-mh-nav}
[data-gooseui-morphing-header]:not([data-mh-mode="js"]) [data-gooseui-morphing-edge]{animation-name:gooseui-mh-edge}
}
[data-gooseui-morphing-header][data-mh-mode="js"]{transition:padding-block .3s ease}
[data-mh-mode="js"] [data-gooseui-morphing-logo]{transition:width .3s ease,height .3s ease,font-size .3s ease}
[data-mh-mode="js"] [data-gooseui-morphing-nav]{transition:gap .3s ease,font-size .3s ease}
[data-mh-mode="js"] [data-gooseui-morphing-edge]{transition:opacity .3s ease}
}
[data-gooseui-morphing-header][data-mh-mode="js"][data-compact]{padding-block:.5rem}
[data-mh-mode="js"][data-compact] [data-gooseui-morphing-logo]:not([data-compact]){height:var(--mh-logo-compact)}
[data-mh-mode="js"][data-compact] [data-gooseui-morphing-logo="box"]:not([data-compact]){width:var(--mh-logo-compact);font-size:calc(var(--mh-logo-compact)*.45)}
[data-mh-mode="js"][data-compact] [data-gooseui-morphing-nav]:not([data-compact]){gap:1rem;font-size:.875rem}
[data-mh-mode="js"][data-compact] [data-gooseui-morphing-edge]{opacity:1}
`

function findScroller(el: HTMLElement): HTMLElement | Window {
  let node = el.parentElement
  while (node && node !== document.body && node !== document.documentElement) {
    if (/(auto|scroll|overlay|hidden)/.test(getComputedStyle(node).overflowY)) {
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
) {
  React.useEffect(() => {
    const el = ref.current
    if (!el) return
    const native =
      !scrollContainer &&
      typeof CSS !== "undefined" &&
      CSS.supports("animation-timeline", "scroll()")
    if (native) return

    const scroller = scrollContainer?.current ?? findScroller(el)
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)")
    el.dataset.mhMode = "js"

    let frame = 0
    const update = () => {
      frame = 0
      const top =
        scroller instanceof Window ? scroller.scrollY : scroller.scrollTop
      const compact = el.hasAttribute("data-compact")
      const next =
        !reduce.matches &&
        (compact ? top > threshold * 0.25 : top > threshold * 0.5)
      if (next !== compact) el.toggleAttribute("data-compact", next)
    }
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update)
    }

    update()
    scroller.addEventListener("scroll", onScroll, { passive: true })
    reduce.addEventListener("change", onScroll)
    return () => {
      if (frame) cancelAnimationFrame(frame)
      scroller.removeEventListener("scroll", onScroll)
      reduce.removeEventListener("change", onScroll)
      delete el.dataset.mhMode
      el.removeAttribute("data-compact")
    }
  }, [ref, threshold, scrollContainer])
}

interface MorphingHeaderProps {
  children: React.ReactNode
  as?: "header" | "div"
  className?: string
  /** Scroll distance in px over which the header becomes compact */
  compactThreshold?: number
  /** Scroll element to follow. By default the nearest scrolling ancestor (or the page). */
  scrollContainer?: React.RefObject<HTMLElement | null>
}

/**
 * Morphing Header
 *
 * Sticky header that shrinks while the page scrolls: padding, logo, nav spacing
 * and a border with shadow follow the scroll position. Chromium uses scroll-driven
 * CSS animations; other browsers get a small scroll listener with CSS transitions.
 */
export function MorphingHeader({
  children,
  as: Tag = "header",
  className,
  compactThreshold = 100,
  scrollContainer,
}: MorphingHeaderProps) {
  const ref = React.useRef<HTMLElement>(null)
  useCompactOnScroll(ref, compactThreshold, scrollContainer)
  const Root = Tag as React.ElementType

  return (
    <Root
      ref={ref}
      data-gooseui-morphing-header=""
      className={cn("sticky top-0 z-50 w-full bg-background py-5", className)}
      style={
        { "--mh-threshold": `${compactThreshold}px` } as React.CSSProperties
      }
      aria-label={Tag === "header" ? "Site header" : undefined}
    >
      <style href="gooseui-morphing-header" precedence="default">
        {css}
      </style>
      <span
        aria-hidden="true"
        data-gooseui-morphing-edge=""
        className="pointer-events-none absolute inset-0 border-b bg-background shadow-md"
      />
      <div className="relative mx-auto max-w-screen-xl px-4">{children}</div>
    </Root>
  )
}

interface MorphingLogoProps {
  /** Image URL. Without it `children` are rendered inside a square box. */
  src?: string
  alt?: string
  /** Custom mark (text, svg, img) when `src` is not set */
  children?: React.ReactNode
  className?: string
  /** Compact size */
  compactSize?: number
  /** Full size */
  fullSize?: number
  /** Always show the compact size, without the scroll animation */
  isCompact?: boolean
}

/**
 * Morphing Logo
 *
 * Logo that shrinks from `fullSize` to `compactSize` together with the header.
 * Pass `src` for an image or `children` for a custom mark.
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
        data-gooseui-morphing-logo="img"
        data-compact={isCompact || undefined}
        className={cn("w-auto", className)}
        style={style}
      />
    )
  }

  return (
    <span
      data-gooseui-morphing-logo="box"
      data-compact={isCompact || undefined}
      className={cn(
        "inline-flex items-center justify-center overflow-hidden font-semibold [&>img]:size-full [&>img]:object-contain [&>svg]:size-full",
        className,
      )}
      style={style}
    >
      {children}
    </span>
  )
}

interface MorphingNavProps {
  children: React.ReactNode
  className?: string
  /** Always show the compact spacing, without the scroll animation */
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
  isCompact = false,
}: MorphingNavProps) {
  return (
    <nav
      data-gooseui-morphing-nav=""
      data-compact={isCompact || undefined}
      className={cn(
        "flex items-center",
        isCompact ? "gap-4 text-sm" : "gap-6 text-base",
        className,
      )}
    >
      {children}
    </nav>
  )
}
