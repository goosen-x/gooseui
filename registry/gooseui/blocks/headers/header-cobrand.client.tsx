"use client"

import * as React from "react"

/**
 * The mobile menu is a native popover and works without JavaScript. This
 * island only closes it after a link click (client-side routers keep the page)
 * and when the viewport grows past the breakpoint that hides the burger.
 */
export function HeaderCobrandMenuCloser({
  menuId,
  query = "(min-width: 1024px)",
}: {
  menuId: string
  query?: string
}) {
  React.useEffect(() => {
    const menu = document.getElementById(menuId)
    if (!menu) return
    const hide = () => {
      if (menu.matches(":popover-open")) menu.hidePopover()
    }
    const onClick = (event: MouseEvent) => {
      if ((event.target as Element).closest("a")) hide()
    }
    const media = window.matchMedia(query)
    const onChange = () => {
      if (media.matches) hide()
    }
    menu.addEventListener("click", onClick)
    media.addEventListener("change", onChange)
    return () => {
      menu.removeEventListener("click", onClick)
      media.removeEventListener("change", onChange)
    }
  }, [menuId, query])
  return null
}
