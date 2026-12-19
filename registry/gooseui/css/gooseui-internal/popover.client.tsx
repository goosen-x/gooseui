"use client"

import * as React from "react"

type Side = "top" | "right" | "bottom" | "left"
type Align = "start" | "center" | "end"

const OPPOSITE: Record<Side, Side> = {
  top: "bottom",
  bottom: "top",
  left: "right",
  right: "left",
}
const FOCUSABLE =
  'a[href], button:not([disabled]), input:not([disabled]):not([type="hidden"]), select:not([disabled]), textarea:not([disabled]), [contenteditable="true"], [tabindex]:not([tabindex="-1"])'
const GAP = 8

/**
 * Client island of Popover. Renders nothing. Opening and closing stay native;
 * this keeps aria-expanded in sync, moves focus in and back, reports the state,
 * applies the controlled `open` prop and, only in browsers without CSS anchor
 * positioning, places the content next to its anchor with fixed coordinates.
 */
export function PopoverController({
  id,
  side,
  align,
  sideOffset,
  alignOffset,
  focusOnOpen,
  open,
  defaultOpen,
  onOpenChange,
}: {
  id: string
  side: Side
  align: Align
  sideOffset: number
  alignOffset: number
  focusOnOpen: boolean
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
}) {
  const report = React.useRef(onOpenChange)
  React.useEffect(() => {
    report.current = onOpenChange
  })

  React.useEffect(() => {
    const node = document.getElementById(id)
    if (!node) return
    const trigger = document.querySelector<HTMLElement>(
      `[data-slot="popover-trigger"][popovertarget="${CSS.escape(id)}"]`,
    )
    const anchor =
      document.querySelector<HTMLElement>(
        `[data-popover-anchor="${CSS.escape(id)}"]`,
      ) ?? trigger
    const native = CSS.supports("anchor-name: --a")
    trigger?.setAttribute(
      "aria-expanded",
      String(node.matches(":popover-open")),
    )

    // Fallback placement: same rules as position-area + flip in CSS
    const place = () => {
      if (native || !anchor || !node.matches(":popover-open")) return
      const a = anchor.getBoundingClientRect()
      const w = node.offsetWidth
      const h = node.offsetHeight
      const vertical = side === "top" || side === "bottom"
      const room = {
        top: a.top,
        bottom: innerHeight - a.bottom,
        left: a.left,
        right: innerWidth - a.right,
      }
      const need = (vertical ? h : w) + sideOffset + GAP
      const placed =
        room[side] < need && room[OPPOSITE[side]] > room[side]
          ? OPPOSITE[side]
          : side
      const shift =
        align === "start" ? alignOffset : align === "end" ? -alignOffset : 0
      let left: number
      let top: number
      if (vertical) {
        top = placed === "top" ? a.top - h - sideOffset : a.bottom + sideOffset
        left =
          (align === "start"
            ? a.left
            : align === "end"
              ? a.right - w
              : a.left + (a.width - w) / 2) + shift
      } else {
        left =
          placed === "left" ? a.left - w - sideOffset : a.right + sideOffset
        top =
          (align === "start"
            ? a.top
            : align === "end"
              ? a.bottom - h
              : a.top + (a.height - h) / 2) + shift
      }
      left = Math.max(GAP, Math.min(left, innerWidth - w - GAP))
      top = Math.max(GAP, Math.min(top, innerHeight - h - GAP))
      node.dataset.side = placed
      Object.assign(node.style, {
        position: "fixed",
        inset: "auto",
        margin: "0",
        left: `${left / Number.parseFloat(getComputedStyle(document.documentElement).fontSize)}rem`,
        top: `${top / Number.parseFloat(getComputedStyle(document.documentElement).fontSize)}rem`,
      })
    }

    const beforeToggle = (event: Event) => {
      // Keep the UA-centred box from flashing before it is placed
      if (!native && (event as ToggleEvent).newState === "open")
        node.style.visibility = "hidden"
    }
    const toggle = (event: Event) => {
      const isOpen = (event as ToggleEvent).newState === "open"
      trigger?.setAttribute("aria-expanded", String(isOpen))
      if (isOpen) {
        place()
        node.style.visibility = ""
        if (focusOnOpen && !node.contains(document.activeElement)) {
          const first = node.querySelector<HTMLElement>(FOCUSABLE)
          ;(first ?? node).focus({ preventScroll: true })
        }
      } else {
        node.dataset.side = side
        const active = document.activeElement
        if (!active || active === document.body || node.contains(active))
          trigger?.focus({ preventScroll: true })
      }
      report.current?.(isOpen)
    }
    node.addEventListener("beforetoggle", beforeToggle)
    node.addEventListener("toggle", toggle)
    if (!native) {
      window.addEventListener("resize", place)
      window.addEventListener("scroll", place, true)
    }
    return () => {
      node.removeEventListener("beforetoggle", beforeToggle)
      node.removeEventListener("toggle", toggle)
      window.removeEventListener("resize", place)
      window.removeEventListener("scroll", place, true)
    }
  }, [id, side, align, sideOffset, alignOffset, focusOnOpen])

  // Controlled and initial state
  const initial = React.useRef(defaultOpen)
  React.useEffect(() => {
    const node = document.getElementById(id)
    const wanted = open ?? initial.current
    initial.current = undefined
    if (!node || wanted === undefined || !node.isConnected) return
    const isOpen = node.matches(":popover-open")
    if (wanted && !isOpen) node.showPopover()
    else if (!wanted && isOpen) node.hidePopover()
  }, [id, open])

  return null
}
