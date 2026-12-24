"use client"

import { ChevronDown, Menu, X } from "lucide-react"
import * as React from "react"
import { cn } from "@/lib/utils"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuTrigger,
} from "@/registry/gooseui/ui/dropdown-menu"
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetTitle,
  SheetTrigger,
} from "@/registry/gooseui/ui/sheet"

export interface HeaderShopMenuProps {
  labels: { open: string; close: string; title: string; description: string }
  /** Brand text in the top row of the sheet */
  brand: React.ReactNode
  /** Navigation links, rendered on the server */
  children: React.ReactNode
  /** Bottom bar of the sheet, e.g. the phone link */
  footer?: React.ReactNode
  className?: string
}

const square =
  "inline-flex size-10 shrink-0 cursor-pointer items-center justify-center border-2 border-foreground bg-background text-foreground transition-colors hover:bg-foreground hover:text-background outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50 motion-reduce:transition-none"

/**
 * Client island of HeaderShop: the square burger and the left sheet. Escape
 * and a click on the backdrop close it (native dialog), so does a link click
 * and growing past the desktop breakpoint.
 */
export function HeaderShopMenu({
  labels,
  brand,
  children,
  footer,
  className,
}: HeaderShopMenuProps) {
  const [open, setOpen] = React.useState(false)
  const sheetId = `header-shop-${React.useId().replace(/[^a-zA-Z0-9_-]/g, "")}`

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
        className={cn(square, "lg:hidden", className)}
      >
        <Menu aria-hidden="true" className="size-5" strokeWidth={2.5} />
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
        side="left"
        showCloseButton={false}
        className="w-[85vw] max-w-sm gap-0 border-y-0 border-l-0 border-r-2 border-foreground bg-background p-0 sm:max-w-sm"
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
        <div className="flex items-center justify-between gap-4 border-b-2 border-foreground px-6 py-5">
          <span className="min-w-0 truncate text-lg font-black tracking-[-0.01em] text-foreground uppercase">
            {brand}
          </span>
          <SheetClose aria-label={labels.close} className={square}>
            <X aria-hidden="true" className="size-5" strokeWidth={2.5} />
          </SheetClose>
        </div>
        <div className="flex-1 overflow-y-auto">{children}</div>
        {footer}
      </SheetContent>
    </Sheet>
  )
}

export function HeaderShopServices({
  label,
  children,
}: {
  label: string
  children: React.ReactNode
}) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger className="inline-flex min-h-9 cursor-pointer items-center gap-1 text-[0.6875rem] font-bold uppercase tracking-[0.15em] hover:text-[var(--header-accent)] focus-visible:ring-2 focus-visible:ring-ring">
        {label}
        <ChevronDown aria-hidden="true" className="size-4" />
      </DropdownMenuTrigger>
      <DropdownMenuContent
        align="start"
        className="min-w-48"
        onClick={(event) => {
          if (event.target instanceof Element && event.target.closest("a"))
            event.currentTarget.hidePopover()
        }}
      >
        {children}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
