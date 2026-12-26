"use client"

import { X } from "lucide-react"
import * as React from "react"
import { cn } from "@/lib/utils"
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetTitle,
  SheetTrigger,
} from "@/registry/gooseui/ui/sheet"

const focusRing =
  "outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50"

/* -------------------------------------------------------------------------- */
/* Mobile menu                                                                */
/* -------------------------------------------------------------------------- */

export interface HeaderTwoTierMenuProps {
  labels: { open: string; close: string; title: string; description: string }
  /** Top row of the sheet, e.g. the logo */
  top: React.ReactNode
  /** Sheet body, rendered on the server */
  children: React.ReactNode
  className?: string
}

/**
 * Burger and the right sheet. Escape and a click on the backdrop close it
 * (native dialog), so do a link click and growing past the desktop breakpoint.
 */
export function HeaderTwoTierMenu({
  labels,
  top,
  children,
  className,
}: HeaderTwoTierMenuProps) {
  const [open, setOpen] = React.useState(false)
  const sheetId = `header-two-tier-${React.useId().replace(/[^a-zA-Z0-9_-]/g, "")}`

  React.useEffect(() => {
    if (!open) return
    const desktop = window.matchMedia("(min-width: 64rem)")
    const onChange = () => {
      if (desktop.matches) setOpen(false)
    }
    desktop.addEventListener("change", onChange)
    return () => desktop.removeEventListener("change", onChange)
  }, [open])

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger
        id={sheetId + "-trigger"}
        aria-label={labels.open}
        aria-haspopup="dialog"
        aria-controls={sheetId}
        className={cn(
          "inline-flex size-10 shrink-0 cursor-pointer flex-col items-center justify-center gap-[0.3125rem] rounded-lg text-foreground transition-colors hover:bg-accent lg:hidden",
          focusRing,
          className,
        )}
      >
        <span
          aria-hidden="true"
          className="h-0.5 w-6 rounded-full bg-current"
        />
        <span
          aria-hidden="true"
          className="h-0.5 w-6 rounded-full bg-current"
        />
        <span
          aria-hidden="true"
          className="h-0.5 w-6 rounded-full bg-current"
        />
      </SheetTrigger>
      <SheetContent
        id={sheetId}
        onClose={(event) => {
          // WebKit can move focus back inside the exiting dialog after Escape.
          const dialog = event.currentTarget
          const doc = dialog.ownerDocument
          if (
            !dialog.open &&
            (doc.activeElement === doc.body ||
              dialog.contains(doc.activeElement))
          )
            doc
              .getElementById(sheetId + "-trigger")
              ?.focus({ preventScroll: true })
        }}
        side="right"
        showCloseButton={false}
        className="w-[88vw] max-w-sm gap-0 border-y-0 border-r-0 bg-background p-0 sm:max-w-sm"
        onSubmit={() => setOpen(false)}
        onClick={(event) => {
          // Server-rendered links close the sheet on navigation
          if (event.target instanceof Element && event.target.closest("a"))
            setOpen(false)
        }}
      >
        <SheetTitle className="sr-only">{labels.title}</SheetTitle>
        <SheetDescription className="sr-only">
          {labels.description}
        </SheetDescription>
        <div className="flex items-center justify-between gap-4 border-b px-4 py-3">
          <div className="min-w-0">{top}</div>
          <SheetClose
            aria-label={labels.close}
            className={cn(
              "inline-flex size-10 shrink-0 cursor-pointer items-center justify-center rounded-lg text-foreground transition-colors hover:bg-accent",
              focusRing,
            )}
          >
            <X aria-hidden="true" className="size-5" />
          </SheetClose>
        </div>
        <div className="flex-1 overflow-y-auto overscroll-contain">
          {children}
        </div>
      </SheetContent>
    </Sheet>
  )
}
