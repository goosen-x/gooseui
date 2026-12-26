"use client"

import { ChevronDown, X } from "lucide-react"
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

const focusRing =
  "outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50"

/* -------------------------------------------------------------------------- */
/* Nav dropdown                                                               */
/* -------------------------------------------------------------------------- */

export interface HeaderTwoTierDropdownProps {
  label: string
  /** Server-rendered links with role="menuitem" */
  children: React.ReactNode
  /** Marks the trigger when one of its links is the current page */
  active?: boolean
}

/** GooseUI DropdownMenu that also closes when one of its links is clicked */
export function HeaderTwoTierDropdown({
  label,
  children,
  active,
}: HeaderTwoTierDropdownProps) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        data-active={active || undefined}
        className={cn(
          "group/dd inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-lg px-3 text-sm text-foreground transition-colors hover:bg-accent aria-expanded:bg-accent data-active:font-semibold",
          focusRing,
        )}
      >
        {label}
        <ChevronDown
          aria-hidden="true"
          className="size-4 transition-[rotate,color] duration-200 group-aria-expanded/dd:rotate-180 group-aria-expanded/dd:text-[var(--header-accent)] motion-reduce:transition-none"
        />
      </DropdownMenuTrigger>
      <DropdownMenuContent
        align="start"
        sideOffset={6}
        className="min-w-56 rounded-2xl border bg-popover p-2 shadow-lg"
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
