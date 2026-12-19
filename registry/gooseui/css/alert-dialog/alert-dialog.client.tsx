"use client"

import * as React from "react"

/**
 * Client island of AlertDialog. Renders nothing. Opening, closing, Escape, the
 * backdrop and focus return stay native; this moves focus to Cancel on open,
 * reports the state, applies the controlled `open` prop and, only in browsers
 * without Invoker Commands, wires the trigger and the close buttons.
 */
export function AlertDialogController({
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
      if (dialog.open) {
        dialog
          .querySelector<HTMLElement>('[data-slot="alert-dialog-cancel"]')
          ?.focus()
      }
      report.current?.(dialog.open)
    })
    observer.observe(dialog, { attributes: true, attributeFilter: ["open"] })

    // Fallback without Invoker Commands
    const native = "commandForElement" in HTMLButtonElement.prototype
    const onClick = (event: MouseEvent) => {
      if (native || event.defaultPrevented) return
      const button = (event.target as Element | null)?.closest<HTMLElement>(
        "button[command]",
      )
      if (!button || button.getAttribute("commandfor") !== id) return
      const command = button.getAttribute("command")
      if (command === "show-modal" && !dialog.open) dialog.showModal()
      else if (command === "close" && dialog.open) dialog.close()
    }
    document.addEventListener("click", onClick)

    return () => {
      observer.disconnect()
      document.removeEventListener("click", onClick)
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
