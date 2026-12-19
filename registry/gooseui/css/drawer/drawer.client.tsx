"use client"

import * as React from "react"

const CLOSE_DISTANCE = 100
const CLOSE_VELOCITY = 0.5

/**
 * Client island of Drawer. Renders nothing. Opening, closing, Escape and the
 * backdrop click (closedby="any") stay native; this adds the swipe down on the
 * handle and the header, reports the state, applies the controlled `open` prop
 * and, only in browsers without Invoker Commands or `closedby`, wires the
 * trigger, the close buttons and the backdrop click.
 */
export function DrawerController({
  id,
  open,
  defaultOpen,
  onOpenChange,
}: {
  id: string
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
}) {
  const report = React.useRef(onOpenChange)
  React.useEffect(() => {
    report.current = onOpenChange
  })

  React.useEffect(() => {
    const dialog = document.getElementById(id)
    if (!(dialog instanceof HTMLDialogElement)) return

    // The open attribute changes for showModal() and close() alike
    let wasOpen = dialog.open
    const observer = new MutationObserver(() => {
      if (dialog.open === wasOpen) return
      wasOpen = dialog.open
      report.current?.(dialog.open)
    })
    observer.observe(dialog, { attributes: true, attributeFilter: ["open"] })

    // Fallbacks for Invoker Commands and closedby
    const nativeCommands = "commandForElement" in HTMLButtonElement.prototype
    const nativeClosedBy = "closedBy" in HTMLDialogElement.prototype
    const onClick = (event: MouseEvent) => {
      if (event.defaultPrevented) return
      const target = event.target as Element | null
      if (!nativeClosedBy && target === dialog) {
        const rect = dialog.getBoundingClientRect()
        const outside =
          event.clientX < rect.left ||
          event.clientX > rect.right ||
          event.clientY < rect.top ||
          event.clientY > rect.bottom
        if (outside) dialog.close()
        return
      }
      if (nativeCommands) return
      const button = target?.closest<HTMLElement>("button[command]")
      if (!button || button.getAttribute("commandfor") !== id) return
      const command = button.getAttribute("command")
      if (command === "show-modal" && !dialog.open) dialog.showModal()
      else if (command === "close" && dialog.open) dialog.close()
    }
    document.addEventListener("click", onClick)

    // Swipe down on the handle and the header
    let startY = 0
    let lastY = 0
    let lastTime = 0
    let velocity = 0
    let dragging = false
    const onPointerDown = (event: PointerEvent) => {
      if (event.pointerType === "mouse" && event.button !== 0) return
      const zone = (event.target as Element).closest("[data-drawer-drag]")
      if (!zone || !dialog.contains(zone)) return
      // Leave buttons, links and fields inside the header to themselves
      if (
        (event.target as Element).closest("a, button, input, select, textarea")
      )
        return
      dragging = true
      startY = lastY = event.clientY
      lastTime = event.timeStamp
      velocity = 0
      dialog.style.transition = "none"
      ;(event.target as Element).setPointerCapture?.(event.pointerId)
    }
    const onPointerMove = (event: PointerEvent) => {
      if (!dragging) return
      const dy = Math.max(0, event.clientY - startY)
      const dt = event.timeStamp - lastTime
      if (dt > 0) velocity = (event.clientY - lastY) / dt
      lastY = event.clientY
      lastTime = event.timeStamp
      dialog.style.translate = `0 ${dy}px`
    }
    const end = (event: PointerEvent) => {
      if (!dragging) return
      dragging = false
      const dy = Math.max(0, event.clientY - startY)
      const close = dy > CLOSE_DISTANCE || velocity > CLOSE_VELOCITY
      // Hand the current offset over to the CSS transition: back to 0 or down to 100%
      dialog.style.transition = ""
      dialog.style.translate = ""
      if (close && event.type === "pointerup") dialog.close()
    }
    dialog.addEventListener("pointerdown", onPointerDown)
    dialog.addEventListener("pointermove", onPointerMove)
    dialog.addEventListener("pointerup", end)
    dialog.addEventListener("pointercancel", end)

    return () => {
      observer.disconnect()
      document.removeEventListener("click", onClick)
      dialog.removeEventListener("pointerdown", onPointerDown)
      dialog.removeEventListener("pointermove", onPointerMove)
      dialog.removeEventListener("pointerup", end)
      dialog.removeEventListener("pointercancel", end)
    }
  }, [id])

  // Controlled and initial state
  const initial = React.useRef(defaultOpen)
  React.useEffect(() => {
    const dialog = document.getElementById(id)
    const wanted = open ?? initial.current
    initial.current = undefined
    if (!(dialog instanceof HTMLDialogElement) || wanted === undefined) return
    if (wanted && !dialog.open) dialog.showModal()
    else if (!wanted && dialog.open) dialog.close()
  }, [id, open])

  return null
}
