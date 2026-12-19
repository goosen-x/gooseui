"use client"

import { useEffect, useRef } from "react"

/**
 * Client island of BurgerButton for the popoverTarget mode. Renders nothing.
 * The button opens the popover natively; this mirrors the popover's open state
 * into data-state on the button so the icon morphs (the expanded state itself
 * is exposed natively for popovertarget buttons) (CSS Modules cannot target
 * a per-instance id the way the inline style of the public version did).
 */
export function BurgerPopoverState({ target }: { target: string }) {
  const ref = useRef<HTMLSpanElement>(null)
  useEffect(() => {
    const button = ref.current?.parentElement
    const popover = document.getElementById(target)
    if (!button || !popover) return
    const sync = () => {
      const open = popover.matches(":popover-open")
      button.dataset.state = open ? "open" : "closed"
    }
    sync()
    popover.addEventListener("toggle", sync)
    return () => popover.removeEventListener("toggle", sync)
  }, [target])
  return <span ref={ref} hidden />
}
