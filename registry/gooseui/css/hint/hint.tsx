"use client"

import * as React from "react"
import styles from "./hint.module.css"

type HintSide = "top" | "bottom" | "left" | "right"

type HintProps = {
  /** The hint text. Plain text only, nothing interactive. */
  content: string
  /** The element that gets the hint. One element, ideally a button or a link. */
  children: React.ReactElement<Record<string, unknown>>
  /** Which side of the element the hint appears on. */
  side?: HintSide
  /** Delay before the hint appears, in ms. A system tooltip waits about 500. */
  delay?: number
  /** Extra classes for the hint bubble. */
  className?: string
}

/**
 * Hint: a small text-only label next to an element, shown on hover and keyboard
 * focus. The modern replacement for the `title` attribute.
 *
 * On a button or link in a browser with `interestfor` and `popover="hint"`
 * the browser opens the hint itself: top layer, ~500 ms delay, Escape and long
 * press included, no script runs. For any other element (a truncated span) or
 * an older browser a few lines of script open the same popover. Without the
 * Popover API or anchor positioning it is plain CSS on `:hover` and
 * `:focus-visible`. The `title` attribute is never used, so the browser never
 * shows two tooltips.
 */
function Hint({
  content,
  children,
  side = "top",
  delay = 500,
  className,
}: HintProps) {
  const id = React.useId().replace(/[^a-zA-Z0-9_-]/g, "")
  const tipId = `goose-hint-${id}`
  const root = React.useRef<HTMLSpanElement>(null)

  const tip = React.useRef<HTMLSpanElement>(null)

  React.useEffect(() => {
    const node = root.current
    const bubble = tip.current
    const target = node?.querySelector<HTMLElement>(
      ":scope > :not([data-goose-hint])",
    )
    if (!node || !bubble || !target) return

    // 1. Native: the browser opens the hint itself, Escape included.
    const native =
      CSS.supports("interest-delay", "0s") &&
      target.matches("button, a[href], area")
    if (native) return

    const reset = () => node.removeAttribute("data-dismissed")

    // 2. Popover opened by a few lines of script: a span, a div or an older
    // browser. Still the top layer, so no clipping by overflow or masks.
    if (
      typeof bubble.showPopover === "function" &&
      CSS.supports("anchor-name", "--a")
    ) {
      node.setAttribute("data-mode", "popover")
      let timer: ReturnType<typeof setTimeout> | undefined
      const show = () => {
        clearTimeout(timer)
        timer = setTimeout(() => {
          if (!bubble.matches(":popover-open")) bubble.showPopover()
        }, delay)
      }
      const hide = () => {
        clearTimeout(timer)
        if (bubble.matches(":popover-open")) bubble.hidePopover()
      }
      const enter = (event: PointerEvent) => {
        if (event.pointerType !== "touch") show()
      }
      const focus = () => {
        if (target.matches(":focus-visible")) show()
      }
      const escape = (event: KeyboardEvent) => {
        if (event.key === "Escape") hide()
      }
      target.addEventListener("pointerenter", enter)
      target.addEventListener("pointerleave", hide)
      target.addEventListener("focus", focus)
      target.addEventListener("blur", hide)
      document.addEventListener("keydown", escape)
      return () => {
        clearTimeout(timer)
        node.removeAttribute("data-mode")
        target.removeEventListener("pointerenter", enter)
        target.removeEventListener("pointerleave", hide)
        target.removeEventListener("focus", focus)
        target.removeEventListener("blur", hide)
        document.removeEventListener("keydown", escape)
      }
    }

    // 3. Plain CSS (no Popover API or anchor positioning). The only script is
    // Escape, so the hint can be dismissed without moving the pointer.
    const dismiss = (event: KeyboardEvent) => {
      if (
        event.key === "Escape" &&
        (node.matches(":hover") || node.matches(":has(:focus-visible)"))
      )
        node.setAttribute("data-dismissed", "")
    }
    document.addEventListener("keydown", dismiss)
    node.addEventListener("pointerleave", reset)
    node.addEventListener("focusout", reset)
    return () => {
      document.removeEventListener("keydown", dismiss)
      node.removeEventListener("pointerleave", reset)
      node.removeEventListener("focusout", reset)
    }
  }, [delay])

  const trigger = React.cloneElement(children, {
    interestfor: tipId,
    "aria-describedby": [children.props["aria-describedby"], tipId]
      .filter(Boolean)
      .join(" "),
  })

  return (
    <span
      ref={root}
      data-goose-hint-root=""
      data-slot="hint"
      className={styles.root}
      style={
        {
          "--goose-hint-anchor": `--${tipId}`,
          "--goose-hint-delay": `${delay}ms`,
        } as React.CSSProperties
      }
    >
      {trigger}
      <span
        ref={tip}
        id={tipId}
        role="tooltip"
        data-goose-hint=""
        data-side={side}
        {...({ popover: "hint" } as object)}
        className={[styles.tip, className].filter(Boolean).join(" ")}
      >
        {content}
      </span>
    </span>
  )
}

export { Hint }
export type { HintProps, HintSide }
