"use client"

import * as React from "react"
import { cn } from "@/lib/utils"

/* -------------------------------------------------------------------------- */
/* useScrollSpy                                                               */
/* -------------------------------------------------------------------------- */

export type ScrollSpyRoot =
  | HTMLElement
  | null
  | React.RefObject<HTMLElement | null>

export type ScrollSpyOffset = number | `${number}%`

export interface UseScrollSpyOptions {
  /** Scroll container. Defaults to the window. */
  root?: ScrollSpyRoot
  /**
   * Activation line measured from the top of the root: pixels or a percentage
   * of the root height. A section becomes active once its top crosses it.
   */
  offset?: ScrollSpyOffset
  /** Custom IntersectionObserver rootMargin. By default a 1px band at `offset`. */
  rootMargin?: string
  /** Distance from the bottom (px) at which the last section is forced active. */
  bottomThreshold?: number
  /** Return the first id when no section has reached the line yet. */
  fallbackToFirst?: boolean
  /** Watch the DOM for sections that mount later. */
  watchDom?: boolean
  enabled?: boolean
}

function resolveRoot(root: ScrollSpyRoot | undefined): HTMLElement | null {
  if (!root) return null
  if (root instanceof HTMLElement) return root
  return root.current
}

function resolveOffset(offset: ScrollSpyOffset, height: number): number {
  if (typeof offset === "number") return offset
  const value = Number.parseFloat(offset)
  return Number.isFinite(value) ? (value / 100) * height : 0
}

/**
 * Returns the id of the section currently under the activation line.
 * Sections are found with `document.getElementById`, in the order of `ids`.
 * An IntersectionObserver band does the work; a passive scroll listener covers
 * fast jumps and the bottom edge.
 */
export function useScrollSpy(
  ids: readonly string[],
  options: UseScrollSpyOptions = {},
): string | null {
  const {
    root,
    offset = 0,
    rootMargin,
    bottomThreshold = 4,
    fallbackToFirst = true,
    watchDom = true,
    enabled = true,
  } = options

  const [activeId, setActiveId] = React.useState<string | null>(null)
  const idsKey = ids.join("\u0000")

  React.useEffect(() => {
    if (!enabled || ids.length === 0) {
      setActiveId(null)
      return
    }

    const rootEl = resolveRoot(root)
    const scrollTarget: HTMLElement | Window = rootEl ?? window
    let elements: HTMLElement[] = []
    let observer: IntersectionObserver | null = null
    let frame = 0
    let pending = 0

    const metrics = () => {
      if (rootEl) {
        return {
          top: rootEl.getBoundingClientRect().top,
          height: rootEl.clientHeight,
          scrollTop: rootEl.scrollTop,
          scrollHeight: rootEl.scrollHeight,
        }
      }
      return {
        top: 0,
        height: window.innerHeight,
        scrollTop: window.scrollY,
        scrollHeight: document.documentElement.scrollHeight,
      }
    }

    const pick = () => {
      frame = 0
      if (elements.length === 0) {
        setActiveId(null)
        return
      }
      const m = metrics()
      const line = m.top + resolveOffset(offset, m.height)
      let current: string | null = null
      for (const el of elements) {
        if (el.getBoundingClientRect().top <= line + 1) current = el.id
      }
      const scrollable = m.scrollHeight - m.height > 1
      if (
        scrollable &&
        m.scrollTop + m.height >= m.scrollHeight - bottomThreshold
      ) {
        current = elements[elements.length - 1].id
      }
      if (!current && fallbackToFirst) current = elements[0].id
      setActiveId(current)
    }

    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(pick)
    }

    const observe = () => {
      observer?.disconnect()
      elements = ids
        .map((id) => document.getElementById(id))
        .filter((el): el is HTMLElement => el !== null)
      const m = metrics()
      const line = Math.round(resolveOffset(offset, m.height))
      const margin =
        rootMargin ??
        `${-line}px 0px ${-Math.max(0, Math.round(m.height) - line - 1)}px 0px`
      observer = new IntersectionObserver(schedule, {
        root: rootEl,
        rootMargin: margin,
        threshold: [0, 1],
      })
      for (const el of elements) observer.observe(el)
      schedule()
    }

    observe()
    scrollTarget.addEventListener("scroll", schedule, { passive: true })
    window.addEventListener("resize", observe)

    let mutation: MutationObserver | null = null
    if (watchDom) {
      mutation = new MutationObserver(() => {
        if (pending) return
        pending = requestAnimationFrame(() => {
          pending = 0
          const found = ids.filter((id) => document.getElementById(id)).length
          if (
            found !== elements.length ||
            elements.some((el) => !el.isConnected)
          ) {
            observe()
          }
        })
      })
      mutation.observe(rootEl ?? document.body, {
        childList: true,
        subtree: true,
      })
    }

    return () => {
      observer?.disconnect()
      mutation?.disconnect()
      scrollTarget.removeEventListener("scroll", schedule)
      window.removeEventListener("resize", observe)
      if (frame) cancelAnimationFrame(frame)
      if (pending) cancelAnimationFrame(pending)
    }
    // ids are compared through idsKey
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    idsKey,
    root,
    enabled,
    offset,
    rootMargin,
    bottomThreshold,
    fallbackToFirst,
    watchDom,
  ])

  return activeId
}

/* -------------------------------------------------------------------------- */
/* ScrollSpy                                                                  */
/* -------------------------------------------------------------------------- */

export interface ScrollSpyItem {
  /** Id of the section element on the page. */
  id: string
  /** Section title, shown when the panel expands and used as the link name. */
  label: string
  /** Icon shown in the collapsed rail. Without it the item number is shown. */
  icon?: React.ReactNode
}

export interface ScrollSpyProps
  extends Omit<React.ComponentProps<"nav">, "children"> {
  /** Sections to track, in page order. */
  items: ScrollSpyItem[]
  /** Scroll distance in px after which the panel slides in. `0` shows it right away. */
  showAfter?: number
  /** Edge the panel sticks to. */
  side?: "left" | "right"
  /** `position: fixed` to the viewport. Set to false to place it inside a relative parent. */
  fixed?: boolean
  /** Scroll container to track. Defaults to the window. */
  root?: ScrollSpyRoot
  /** Activation line and scroll offset, in px or % of the root height. */
  offset?: ScrollSpyOffset
  /**
   * `"hover"` (default): an icon rail that expands with labels on hover or focus.
   * `"always"`: labels are always visible.
   */
  expand?: "hover" | "always"
  /** Show a thin progress bar of the whole scroll at the bottom of the panel. */
  showProgress?: boolean
  labels?: { nav?: string }
  /** Called after a click scrolled to a section. */
  onNavigate?: (id: string) => void
  /** Called whenever the active section changes. */
  onActiveChange?: (id: string | null) => void
}

const STYLES = `
@keyframes scroll-spy-ping{75%,100%{transform:scale(2);opacity:0}}
.scroll-spy-ring{animation:scroll-spy-ping 1.2s cubic-bezier(0,0,.2,1) infinite}
@media (prefers-reduced-motion:reduce){.scroll-spy-ring{animation:none}}
`

/**
 * Scroll Spy
 *
 * A floating section navigator. It tracks which section is under the
 * activation line, highlights it with a pulsing marker, scrolls smoothly on
 * click (respecting reduced motion) and moves focus to the section for
 * keyboard and screen reader users. Works with the window or any scroll container.
 */
export function ScrollSpy({
  items,
  showAfter = 200,
  side = "left",
  fixed = true,
  root,
  offset = 120,
  expand = "hover",
  showProgress = false,
  labels,
  onNavigate,
  onActiveChange,
  className,
  ...props
}: ScrollSpyProps) {
  const ids = React.useMemo(() => items.map((item) => item.id), [items])
  const activeId = useScrollSpy(ids, { root, offset })
  const [visible, setVisible] = React.useState(showAfter <= 0)
  const progressRef = React.useRef<HTMLSpanElement>(null)
  const always = expand === "always"

  React.useEffect(() => {
    onActiveChange?.(activeId)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeId])

  // Visibility flips only when the threshold is crossed; progress is written
  // straight to the DOM, so scrolling does not re-render the panel.
  React.useEffect(() => {
    const rootEl = resolveRoot(root)
    const target: HTMLElement | Window = rootEl ?? window
    let frame = 0
    const read = () => {
      frame = 0
      const top = rootEl ? rootEl.scrollTop : window.scrollY
      const max = rootEl
        ? rootEl.scrollHeight - rootEl.clientHeight
        : document.documentElement.scrollHeight - window.innerHeight
      setVisible(showAfter <= 0 || top > showAfter)
      progressRef.current?.style.setProperty(
        "--spy-progress",
        String(max > 0 ? Math.min(1, top / max) : 0),
      )
    }
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(read)
    }
    read()
    target.addEventListener("scroll", onScroll, { passive: true })
    return () => {
      if (frame) cancelAnimationFrame(frame)
      target.removeEventListener("scroll", onScroll)
    }
  }, [root, showAfter])

  const go = (event: React.MouseEvent<HTMLAnchorElement>, id: string) => {
    const el = document.getElementById(id)
    // Without the section, or with a modifier key, the plain link does its job
    if (
      !el ||
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey ||
      event.button !== 0
    ) {
      return
    }
    event.preventDefault()
    const behavior: ScrollBehavior = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches
      ? "auto"
      : "smooth"
    const rootEl = resolveRoot(root)
    const height = rootEl ? rootEl.clientHeight : window.innerHeight
    const line = resolveOffset(offset, height)
    if (rootEl) {
      rootEl.scrollTo({
        top:
          el.getBoundingClientRect().top -
          rootEl.getBoundingClientRect().top +
          rootEl.scrollTop -
          line +
          1,
        behavior,
      })
    } else {
      window.scrollTo({
        top: el.getBoundingClientRect().top + window.scrollY - line + 1,
        behavior,
      })
    }
    // Move focus for keyboard and screen reader users without a jump
    if (!el.hasAttribute("tabindex")) el.setAttribute("tabindex", "-1")
    el.focus({ preventScroll: true })
    onNavigate?.(id)
  }

  return (
    <nav
      aria-label={labels?.nav ?? "Page sections"}
      data-visible={visible || undefined}
      {...props}
      className={cn(
        "group/spy top-1/2 z-50 -translate-y-1/2",
        fixed ? "fixed" : "absolute",
        side === "left" ? "left-4 -translate-x-4" : "right-4 translate-x-4",
        "invisible opacity-0 transition-[opacity,translate,visibility] duration-300 ease-out motion-reduce:transition-none",
        "data-[visible]:visible data-[visible]:translate-x-0 data-[visible]:opacity-100",
        className,
      )}
    >
      <style>{STYLES}</style>
      <div
        className={cn(
          "overflow-hidden rounded-2xl border border-border bg-background/90 shadow-lg backdrop-blur-md",
          "transition-[padding] duration-300 motion-reduce:transition-none",
          always
            ? "p-2"
            : "p-1.5 group-hover/spy:p-2 group-focus-within/spy:p-2",
        )}
      >
        <ul className="space-y-0.5">
          {items.map((item, index) => {
            const active = item.id === activeId
            return (
              <li key={item.id}>
                <a
                  href={`#${item.id}`}
                  onClick={(event) => go(event, item.id)}
                  aria-current={active ? "location" : undefined}
                  title={always ? undefined : item.label}
                  className={cn(
                    "group/item flex cursor-pointer items-center rounded-lg text-sm outline-none",
                    "transition-[gap,padding,background-color] duration-300 motion-reduce:transition-none",
                    "hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring",
                    active && "bg-primary/10 hover:bg-primary/15",
                    always
                      ? "gap-3 px-2.5 py-2"
                      : "gap-0 p-2 group-hover/spy:gap-3 group-hover/spy:px-2.5 group-focus-within/spy:gap-3 group-focus-within/spy:px-2.5",
                  )}
                >
                  <span
                    aria-hidden
                    className={cn(
                      "flex size-5 shrink-0 items-center justify-center text-xs font-semibold tabular-nums transition-colors duration-300 motion-reduce:transition-none [&_svg]:size-4",
                      active
                        ? "text-primary"
                        : "text-muted-foreground group-hover/item:text-foreground",
                    )}
                  >
                    {item.icon ?? String(index + 1).padStart(2, "0")}
                  </span>
                  <span
                    className={cn(
                      "block overflow-hidden whitespace-nowrap text-left",
                      "transition-[max-width,opacity] duration-300 motion-reduce:transition-none",
                      always
                        ? "max-w-60 flex-1"
                        : "max-w-0 opacity-0 group-hover/spy:max-w-60 group-hover/spy:flex-1 group-hover/spy:opacity-100 group-focus-within/spy:max-w-60 group-focus-within/spy:flex-1 group-focus-within/spy:opacity-100",
                      active
                        ? "font-medium text-foreground"
                        : "text-muted-foreground group-hover/item:text-foreground",
                    )}
                  >
                    {item.label}
                  </span>
                  <span
                    aria-hidden
                    className={cn(
                      "relative flex h-3 shrink-0 items-center justify-center",
                      "transition-[width,opacity] duration-300 motion-reduce:transition-none",
                      always
                        ? "w-3"
                        : "w-0 opacity-0 group-hover/spy:w-3 group-hover/spy:opacity-100 group-focus-within/spy:w-3 group-focus-within/spy:opacity-100",
                    )}
                  >
                    <span
                      className={cn(
                        "size-1.5 rounded-full transition-colors duration-300",
                        active ? "bg-primary" : "bg-transparent",
                      )}
                    />
                    {active && (
                      <span className="scroll-spy-ring absolute size-3 rounded-full border-2 border-primary/40" />
                    )}
                  </span>
                </a>
              </li>
            )
          })}
        </ul>
        {showProgress && (
          <span
            aria-hidden
            className="mx-1 mt-2 block h-1 overflow-hidden rounded-full bg-muted"
          >
            <span
              ref={progressRef}
              className="block h-full origin-left rounded-full bg-primary transition-transform duration-150 ease-out motion-reduce:transition-none"
              style={{ transform: "scaleX(var(--spy-progress, 0))" }}
            />
          </span>
        )}
      </div>
    </nav>
  )
}

export default ScrollSpy
