"use client"

import * as React from "react"
import { Button } from "@/components/ui/button"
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

/* -------------------------------------------------------------------------- */
/* Ready-made header                                                          */
/* -------------------------------------------------------------------------- */

export interface MorphingHeaderLink {
  label: string
  href: string
}

export interface MorphingHeaderProps {
  /** Brand name next to the logo. */
  brand?: string
  /** Custom logo (svg, img, text). By default a mark with the brand's first letter. */
  logo?: React.ReactNode
  links?: MorphingHeaderLink[]
  /** Label of the main button. */
  cta?: string
  ctaHref?: string
  /** Scroll distance in px over which the header becomes compact. */
  compactThreshold?: number
  /** Scroll element to follow. By default the nearest scrolling ancestor (or the page). */
  scrollContainer?: React.RefObject<HTMLElement | null>
  className?: string
}

const DEFAULT_LINKS: MorphingHeaderLink[] = [
  { label: "Features", href: "#features" },
  { label: "Pricing", href: "#pricing" },
  { label: "About", href: "#about" },
]

export default function MorphingHeader({
  brand = "Acme",
  logo,
  links = DEFAULT_LINKS,
  cta = "Get started",
  ctaHref = "#",
  compactThreshold = 80,
  scrollContainer,
  className,
}: MorphingHeaderProps) {
  const ref = React.useRef<HTMLElement>(null)
  useCompactOnScroll(ref, compactThreshold, scrollContainer)

  return (
    <header
      ref={ref}
      data-gooseui-morphing-header=""
      aria-label="Site header"
      className={cn("sticky top-0 z-50 w-full bg-background py-5", className)}
      style={
        { "--mh-threshold": `${compactThreshold}px` } as React.CSSProperties
      }
    >
      <style>{css}</style>
      <span
        aria-hidden="true"
        data-gooseui-morphing-edge=""
        className="pointer-events-none absolute inset-0 border-b bg-background shadow-md"
      />
      <div className="relative mx-auto flex max-w-screen-xl items-center justify-between gap-4 px-4">
        <a href="#" className="flex cursor-pointer items-center gap-3">
          <span
            data-gooseui-morphing-logo="box"
            style={
              {
                "--mh-logo-full": "48px",
                "--mh-logo-compact": "32px",
              } as React.CSSProperties
            }
            className={cn(
              "inline-flex items-center justify-center overflow-hidden font-semibold [&>img]:size-full [&>img]:object-contain [&>svg]:size-full",
              !logo && "rounded-lg bg-primary text-primary-foreground",
            )}
          >
            {logo ?? brand.charAt(0).toUpperCase()}
          </span>
          <span className="font-semibold text-foreground">{brand}</span>
        </a>

        <div className="flex items-center gap-4">
          <nav
            data-gooseui-morphing-nav=""
            className="hidden items-center gap-6 whitespace-nowrap text-base sm:flex"
          >
            {links.map((link) => (
              <a
                key={link.href + link.label}
                href={link.href}
                className="cursor-pointer text-muted-foreground transition-colors hover:text-foreground"
              >
                {link.label}
              </a>
            ))}
          </nav>
          <Button size="sm" asChild className="cursor-pointer">
            <a href={ctaHref}>{cta}</a>
          </Button>
        </div>
      </div>
    </header>
  )
}
