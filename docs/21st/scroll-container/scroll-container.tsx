"use client"

import * as React from "react"
import { cn } from "@/lib/utils"

export interface ScrollContainerProps
  extends React.HTMLAttributes<HTMLDivElement> {
  /** Fixed height of the scroll area, e.g. `320` or `"60vh"`. Default `"100%"`. */
  height?: string | number
  /** Maximum height: the area grows with its content up to this value. */
  maxHeight?: string | number
  /** Look of the scrollbar thumb and track. */
  variant?: "default" | "minimal" | "primary"
  /** Show the scrollbar only while the area is hovered or focused (always shown on touch screens). */
  autoHide?: boolean
  /** Reserve space for the scrollbar (`scrollbar-gutter: stable`), so content does not shift. */
  forceVisible?: boolean
  /**
   * Fade the edges that have more content behind them. `true` uses a 32px fade,
   * a number sets the fade size in px.
   */
  fadeEdges?: boolean | number
  /** Accessible name of the scroll region. The region is keyboard focusable either way. */
  label?: string
  ref?: React.Ref<HTMLDivElement>
}

const toSize = (value: string | number | undefined) =>
  typeof value === "number" ? `${value}px` : value

// One static stylesheet for every instance; the state lives in data attributes.
// scrollbar-width + scrollbar-color are the base (Chrome 121+, Firefox, Safari 26+),
// ::-webkit-scrollbar is a fallback for older Safari only.
// Edge fades are a mask driven by four registered custom properties, so they animate.
const css = `
@property --sc-fade-top{syntax:"<length>";inherits:false;initial-value:0px}
@property --sc-fade-bottom{syntax:"<length>";inherits:false;initial-value:0px}
@property --sc-fade-left{syntax:"<length>";inherits:false;initial-value:0px}
@property --sc-fade-right{syntax:"<length>";inherits:false;initial-value:0px}
[data-scroll-container]{
--sc-thumb:color-mix(in oklab,var(--color-muted-foreground) 45%,transparent);
--sc-thumb-hover:color-mix(in oklab,var(--color-muted-foreground) 70%,transparent);
--sc-track:transparent;
--sc-size:.5rem;
overflow:auto;
overscroll-behavior:contain;
scrollbar-width:thin;
scrollbar-color:var(--sc-thumb) var(--sc-track);
transition:scrollbar-color .25s ease,--sc-fade-top .2s ease,--sc-fade-bottom .2s ease,--sc-fade-left .2s ease,--sc-fade-right .2s ease}
[data-scroll-container][data-variant=minimal]{
--sc-thumb:color-mix(in oklab,var(--color-muted-foreground) 25%,transparent);
--sc-thumb-hover:color-mix(in oklab,var(--color-muted-foreground) 45%,transparent);
--sc-size:.25rem}
[data-scroll-container][data-variant=primary]{
--sc-thumb:var(--color-primary);
--sc-thumb-hover:color-mix(in oklab,var(--color-primary) 80%,var(--color-foreground));
--sc-track:color-mix(in oklab,var(--color-primary) 12%,transparent)}
[data-scroll-container][data-force-visible]{scrollbar-gutter:stable}
[data-scroll-container]:hover{scrollbar-color:var(--sc-thumb-hover) var(--sc-track)}
@media (hover:hover){
[data-scroll-container][data-auto-hide]{scrollbar-color:transparent transparent}
[data-scroll-container][data-auto-hide]:is(:hover,:focus-within){scrollbar-color:var(--sc-thumb) var(--sc-track)}
}
[data-scroll-container][data-fade]{
-webkit-mask-image:linear-gradient(to bottom,transparent,black var(--sc-fade-top),black calc(100% - var(--sc-fade-bottom)),transparent),linear-gradient(to right,transparent,black var(--sc-fade-left),black calc(100% - var(--sc-fade-right)),transparent);
mask-image:linear-gradient(to bottom,transparent,black var(--sc-fade-top),black calc(100% - var(--sc-fade-bottom)),transparent),linear-gradient(to right,transparent,black var(--sc-fade-left),black calc(100% - var(--sc-fade-right)),transparent);
-webkit-mask-composite:source-in;
mask-composite:intersect}
[data-scroll-container][data-fade]:focus-visible{-webkit-mask-image:none;mask-image:none}
[data-scroll-container][data-more-top]{--sc-fade-top:var(--sc-fade)}
[data-scroll-container][data-more-bottom]{--sc-fade-bottom:var(--sc-fade)}
[data-scroll-container][data-more-left]{--sc-fade-left:var(--sc-fade)}
[data-scroll-container][data-more-right]{--sc-fade-right:var(--sc-fade)}
@supports not (scrollbar-color:red blue){
[data-scroll-container]{scrollbar-width:auto}
[data-scroll-container]::-webkit-scrollbar{width:var(--sc-size);height:var(--sc-size)}
[data-scroll-container]::-webkit-scrollbar-track{background:var(--sc-track)}
[data-scroll-container]::-webkit-scrollbar-thumb{background:var(--sc-thumb);border-radius:9999px}
[data-scroll-container]:hover::-webkit-scrollbar-thumb{background:var(--sc-thumb-hover)}
[data-scroll-container]::-webkit-scrollbar-corner{background:transparent}
@media (hover:hover){
[data-scroll-container][data-auto-hide]::-webkit-scrollbar-thumb{background:transparent}
[data-scroll-container][data-auto-hide]:is(:hover,:focus-within)::-webkit-scrollbar-thumb{background:var(--sc-thumb)}
}
}
@media (prefers-reduced-motion:reduce){[data-scroll-container]{transition:none}}`

/** Marks the edges that still have content behind them: data-more-top/bottom/left/right. */
function useEdgeState(
  node: HTMLDivElement | null,
  enabled: boolean,
): void {
  React.useEffect(() => {
    if (!node || !enabled) return
    let frame = 0
    const update = () => {
      frame = 0
      const { scrollTop, scrollLeft, scrollHeight, scrollWidth } = node
      const { clientHeight, clientWidth } = node
      const flags: Record<string, boolean> = {
        moreTop: scrollTop > 1,
        moreBottom: scrollTop + clientHeight < scrollHeight - 1,
        moreLeft: Math.abs(scrollLeft) > 1,
        moreRight: Math.abs(scrollLeft) + clientWidth < scrollWidth - 1,
      }
      for (const key in flags) {
        if (flags[key]) node.dataset[key] = ""
        else delete node.dataset[key]
      }
    }
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update)
    }
    update()
    node.addEventListener("scroll", schedule, { passive: true })
    const resize = new ResizeObserver(schedule)
    resize.observe(node)
    for (const child of Array.from(node.children)) resize.observe(child)
    const mutation = new MutationObserver(schedule)
    mutation.observe(node, { childList: true, subtree: true })
    return () => {
      if (frame) cancelAnimationFrame(frame)
      node.removeEventListener("scroll", schedule)
      resize.disconnect()
      mutation.disconnect()
      for (const key of ["moreTop", "moreBottom", "moreLeft", "moreRight"]) {
        delete node.dataset[key]
      }
    }
  }, [node, enabled])
}

/**
 * Scroll Container
 *
 * A scroll area with a themed, thin scrollbar (default, minimal or primary),
 * optional auto-hide, a stable gutter and soft fades on the edges that have
 * more content. The scrollbar is pure CSS; the fades use a tiny scroll listener.
 * The region is focusable, so it scrolls with the arrow keys.
 */
export function ScrollContainer({
  children,
  className,
  style,
  height = "100%",
  maxHeight,
  variant = "default",
  autoHide = false,
  forceVisible = false,
  fadeEdges = false,
  label,
  ref,
  ...props
}: ScrollContainerProps) {
  const [node, setNode] = React.useState<HTMLDivElement | null>(null)
  const fade = fadeEdges === true ? 32 : fadeEdges || 0
  useEdgeState(node, fade > 0)

  const setRef = React.useCallback(
    (el: HTMLDivElement | null) => {
      setNode(el)
      if (typeof ref === "function") ref(el)
      else if (ref) (ref as { current: HTMLDivElement | null }).current = el
    },
    [ref],
  )

  return (
    <div
      ref={setRef}
      role={label ? "region" : undefined}
      aria-label={label}
      tabIndex={0}
      data-scroll-container=""
      data-variant={variant}
      data-auto-hide={autoHide || undefined}
      data-force-visible={forceVisible || undefined}
      data-fade={fade > 0 || undefined}
      className={cn(
        "relative overflow-auto outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring",
        className,
      )}
      style={
        {
          height: toSize(height),
          maxHeight: toSize(maxHeight),
          "--sc-fade": `${fade}px`,
          ...style,
        } as React.CSSProperties
      }
      {...props}
    >
      <style>{css}</style>
      {children}
    </div>
  )
}

export default ScrollContainer
