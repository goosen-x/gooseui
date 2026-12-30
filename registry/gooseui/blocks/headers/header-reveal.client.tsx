"use client"

import { useEffect } from "react"

/** A native popover stays open after a click on an in-page link, this closes it. */
export function HeaderRevealDismiss({ menuId }: { menuId: string }) {
  useEffect(() => {
    const menu = document.getElementById(menuId)
    const onClick = (event: MouseEvent) => {
      if (event.target instanceof Element && event.target.closest("a"))
        menu?.hidePopover()
    }
    menu?.addEventListener("click", onClick)
    return () => menu?.removeEventListener("click", onClick)
  }, [menuId])
  return null
}
