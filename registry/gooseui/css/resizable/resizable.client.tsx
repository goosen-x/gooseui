"use client"

import * as React from "react"

const KEY_STEP = 5

/**
 * Client island of Resizable. Renders nothing. Panels are flex children whose
 * `flex-grow` is their size; dragging a separator moves size between its two
 * neighbours by rewriting those two values directly on the DOM (no React state,
 * no re-render). It also keeps the separator ARIA values in sync and handles
 * the keyboard.
 */
export function ResizableController({ id }: { id: string }) {
  React.useEffect(() => {
    const group = document.getElementById(id)
    if (!group) return
    const horizontal = group.dataset.direction !== "vertical"

    const panels = () =>
      Array.from(
        group.querySelectorAll<HTMLElement>(
          ':scope > [data-slot="resizable-panel"]',
        ),
      )
    const handles = () =>
      Array.from(
        group.querySelectorAll<HTMLElement>(
          ':scope > [data-slot="resizable-handle"]',
        ),
      )
    const grow = (el: HTMLElement) =>
      Number.parseFloat(getComputedStyle(el).flexGrow) || 0
    const total = () => panels().reduce((sum, p) => sum + grow(p), 0) || 1
    const pct = (el: HTMLElement) => (grow(el) / total()) * 100
    const bound = (el: HTMLElement, name: "minSize" | "maxSize", d: number) => {
      const value = Number.parseFloat(el.dataset[name] ?? "")
      return Number.isNaN(value) ? d : value
    }
    const neighbours = (handle: HTMLElement) => {
      // Events from a nested group bubble up here too: only own handles count
      if (handle.parentElement !== group) return null
      const a = handle.previousElementSibling as HTMLElement | null
      const b = handle.nextElementSibling as HTMLElement | null
      if (
        a?.dataset.slot !== "resizable-panel" ||
        b?.dataset.slot !== "resizable-panel"
      )
        return null
      return { a, b }
    }
    /** Allowed size of the first panel, percent of the whole group */
    const limits = (a: HTMLElement, b: HTMLElement) => {
      const pair = pct(a) + pct(b)
      return {
        min: Math.max(bound(a, "minSize", 0), pair - bound(b, "maxSize", 100)),
        max: Math.min(bound(a, "maxSize", 100), pair - bound(b, "minSize", 0)),
      }
    }

    const sync = () => {
      for (const handle of handles()) {
        const pair = neighbours(handle)
        if (!pair) continue
        const { min, max } = limits(pair.a, pair.b)
        handle.setAttribute("aria-valuenow", String(Math.round(pct(pair.a))))
        handle.setAttribute("aria-valuemin", String(Math.round(min)))
        handle.setAttribute("aria-valuemax", String(Math.round(max)))
        handle.setAttribute(
          "aria-orientation",
          horizontal ? "vertical" : "horizontal",
        )
      }
    }

    /** Sets the first panel of the pair to `size` percent, the second takes the rest */
    const resize = (handle: HTMLElement, size: number) => {
      const pair = neighbours(handle)
      if (!pair) return
      const { a, b } = pair
      const { min, max } = limits(a, b)
      const next = Math.min(Math.max(size, min), Math.max(min, max))
      const sum = total()
      const both = grow(a) + grow(b)
      const growA = (next / 100) * sum
      a.style.flexGrow = String(growA)
      b.style.flexGrow = String(both - growA)
      sync()
    }

    const onPointerDown = (event: PointerEvent) => {
      const handle = (event.target as HTMLElement).closest<HTMLElement>(
        '[data-slot="resizable-handle"]',
      )
      if (!handle || event.button !== 0 || !neighbours(handle)) return
      const pair = neighbours(handle)
      if (!pair) return
      event.preventDefault()
      handle.focus({ preventScroll: true })
      handle.setPointerCapture(event.pointerId)
      const rect = group.getBoundingClientRect()
      const handleSpace = handles().reduce(
        (sum, h) => sum + (horizontal ? h.offsetWidth : h.offsetHeight),
        0,
      )
      const available = Math.max(
        1,
        (horizontal ? rect.width : rect.height) - handleSpace,
      )
      const flip = horizontal && getComputedStyle(group).direction === "rtl"
      const start = horizontal ? event.clientX : event.clientY
      const startSize = pct(pair.a)
      handle.dataset.dragging = ""
      group.dataset.resizing = ""

      const move = (e: PointerEvent) => {
        const delta = (horizontal ? e.clientX : e.clientY) - start
        resize(handle, startSize + ((flip ? -delta : delta) / available) * 100)
      }
      const end = () => {
        handle.removeEventListener("pointermove", move)
        handle.removeEventListener("pointerup", end)
        handle.removeEventListener("pointercancel", end)
        delete handle.dataset.dragging
        delete group.dataset.resizing
      }
      handle.addEventListener("pointermove", move)
      handle.addEventListener("pointerup", end)
      handle.addEventListener("pointercancel", end)
    }

    const onKeyDown = (event: KeyboardEvent) => {
      const handle = (event.target as HTMLElement).closest<HTMLElement>(
        '[data-slot="resizable-handle"]',
      )
      const pair = handle && neighbours(handle)
      if (!handle || !pair) return
      const back = horizontal ? "ArrowLeft" : "ArrowUp"
      const forward = horizontal ? "ArrowRight" : "ArrowDown"
      const step = event.shiftKey ? KEY_STEP * 2 : KEY_STEP
      const rtl = horizontal && getComputedStyle(group).direction === "rtl"
      const { min, max } = limits(pair.a, pair.b)
      let size: number | null = null
      if (event.key === back) size = pct(pair.a) - (rtl ? -step : step)
      else if (event.key === forward) size = pct(pair.a) + (rtl ? -step : step)
      else if (event.key === "Home") size = min
      else if (event.key === "End") size = max
      if (size === null) return
      event.preventDefault()
      resize(handle, size)
    }

    sync()
    group.addEventListener("pointerdown", onPointerDown)
    group.addEventListener("keydown", onKeyDown)
    return () => {
      group.removeEventListener("pointerdown", onPointerDown)
      group.removeEventListener("keydown", onKeyDown)
    }
  }, [id])

  return null
}
