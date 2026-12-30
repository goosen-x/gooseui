"use client"

import { useEffect } from "react"

/**
 * Closes the menu's <details> on Escape, outside click, focus leaving and link click.
 * Keeps the hovered category selected, so the links do not change while the menu closes.
 */
export function MegaMenuDismiss({ rootId }: { rootId: string }) {
  useEffect(() => {
    const root = document.getElementById(rootId)
    const details = root?.querySelector<HTMLDetailsElement>(":scope>details")
    if (!root || !details) return
    const close = (focus: boolean) => {
      if (!details.open) return
      details.open = false
      if (focus) details.querySelector("summary")?.focus()
    }
    const inside = (node: EventTarget | null) =>
      node instanceof Node && root.contains(node)
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close(inside(document.activeElement))
    }
    const onDown = (e: PointerEvent) => {
      if (!inside(e.target)) close(false)
    }
    const onClick = (e: MouseEvent) => {
      if (e.target instanceof Element && e.target.closest("a")) close(false)
    }
    const onFocusOut = (e: FocusEvent) => {
      if (e.relatedTarget && !inside(e.relatedTarget)) close(false)
    }
    let aim: ReturnType<typeof setTimeout>
    const onOver = (e: PointerEvent) => {
      clearTimeout(aim)
      if (e.pointerType !== "mouse" || !(e.target instanceof Element)) return
      const radio = e.target
        .closest(".gm-cat")
        ?.querySelector<HTMLInputElement>("input[type=radio]")
      if (!radio || radio.checked) return
      const delay = getComputedStyle(root).getPropertyValue("--mm-aim")
      aim = setTimeout(() => {
        radio.checked = true
      }, Number.parseFloat(delay) || 0)
    }
    document.addEventListener("keydown", onKey)
    document.addEventListener("pointerdown", onDown)
    root.addEventListener("click", onClick)
    root.addEventListener("pointerover", onOver)
    root.addEventListener("focusout", onFocusOut)
    return () => {
      clearTimeout(aim)
      document.removeEventListener("keydown", onKey)
      document.removeEventListener("pointerdown", onDown)
      root.removeEventListener("click", onClick)
      root.removeEventListener("pointerover", onOver)
      root.removeEventListener("focusout", onFocusOut)
    }
  }, [rootId])
  return null
}
