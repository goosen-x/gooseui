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
import { SlidingNumber } from "@/registry/gooseui/ui/sliding-number"

const focusRing =
  "outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50"

/* -------------------------------------------------------------------------- */
/* Promo bar                                                                  */
/* -------------------------------------------------------------------------- */

export interface HeaderTwoTierPromoProps {
  /** Deadline as a timestamp. Omitted: a demo deadline two days after load */
  endsAt?: number
  /** Remember the dismissal in localStorage under this key */
  storageKey?: string
  labels: {
    region: string
    close: string
    days: string
    hours: string
    minutes: string
    seconds: string
  }
  /** Server-rendered headline */
  headline: React.ReactNode
  /** Server-rendered discount badge */
  badge?: React.ReactNode
  /** Server-rendered call to action link */
  cta?: React.ReactNode
  className?: string
}

const DEMO_DURATION = ((2 * 24 + 4) * 60 + 41) * 60 * 1000

function split(ms: number) {
  const total = Math.max(0, Math.floor(ms / 1000))
  return [
    Math.floor(total / 86400),
    Math.floor((total % 86400) / 3600),
    Math.floor((total % 3600) / 60),
    total % 60,
  ]
}

/**
 * Promo bar with a countdown. The server and the first client render show a
 * stable placeholder; the numbers appear after mount, so there is no
 * hydration mismatch. The bar hides on close and when the time is up.
 */
export function HeaderTwoTierPromo({
  endsAt,
  storageKey,
  labels,
  headline,
  badge,
  cta,
  className,
}: HeaderTwoTierPromoProps) {
  const [deadline, setDeadline] = React.useState<number | null>(null)
  const [now, setNow] = React.useState<number | null>(null)
  const [hidden, setHidden] = React.useState(false)

  React.useEffect(() => {
    if (hidden) return
    try {
      if (storageKey && localStorage.getItem(storageKey) === "true")
        setHidden(true)
    } catch {
      // Storage can be blocked: the bar then shows again on the next visit
    }
    const start = Date.now()
    const end = endsAt ?? start + DEMO_DURATION
    setDeadline(end)
    let timer = 0
    const tick = () => {
      const current = Date.now()
      setNow(current)
      // Align ticks with the wall clock second
      if (current < end)
        timer = window.setTimeout(
          tick,
          Math.min(end - current, 1000 - (current % 1000)),
        )
    }
    tick()
    return () => window.clearTimeout(timer)
  }, [endsAt, storageKey, hidden])

  const remaining = deadline !== null && now !== null ? deadline - now : null
  if (hidden || (remaining !== null && remaining <= 0)) return null

  const close = () => {
    setHidden(true)
    try {
      if (storageKey) localStorage.setItem(storageKey, "true")
    } catch {
      // Ignore blocked storage
    }
  }

  const parts =
    remaining === null || Number.isNaN(remaining) ? null : split(remaining)
  const units = [labels.days, labels.hours, labels.minutes, labels.seconds]

  return (
    <section
      aria-label={labels.region}
      className={cn(
        "bg-[linear-gradient(90deg,color-mix(in_oklab,var(--header-accent)_78%,black),var(--header-accent))] text-[var(--header-accent-foreground)]",
        className,
      )}
    >
      <div className="mx-auto flex min-h-16 max-w-[90rem] items-center gap-3 px-4 py-2 sm:gap-6 lg:min-h-20 lg:px-8">
        <div className="min-w-0 flex-1 text-[0.9375rem] leading-tight font-semibold tracking-[-0.01em] text-balance sm:text-lg lg:max-w-[28rem] lg:flex-none lg:text-[1.625rem] lg:leading-[1.1]">
          {headline}
        </div>
        {badge && <div className="hidden shrink-0 lg:block">{badge}</div>}

        <div
          role="timer"
          className="ml-auto hidden shrink-0 items-start gap-1.5 md:flex"
        >
          {units.map((unit, index) => (
            <React.Fragment key={unit}>
              {index > 0 && (
                <span
                  aria-hidden="true"
                  className="pt-0.5 text-base leading-none font-semibold opacity-70"
                >
                  :
                </span>
              )}
              <span className="flex min-w-[2.25rem] flex-col items-center">
                <span className="text-[1.375rem] leading-none font-semibold">
                  {parts ? (
                    <SlidingNumber
                      value={parts[index] ?? 0}
                      padStart={2}
                      className="font-semibold"
                    />
                  ) : (
                    <span
                      aria-hidden="true"
                      className="inline-block w-[1.3em] text-center tabular-nums opacity-60"
                    >
                      --
                    </span>
                  )}
                </span>
                <span className="mt-1 text-[0.5625rem] leading-none opacity-80">
                  {unit}
                </span>
              </span>
            </React.Fragment>
          ))}
        </div>

        <div className="flex shrink-0 items-center gap-2 sm:gap-4 md:ml-6">
          {cta}
          <button
            type="button"
            onClick={close}
            aria-label={labels.close}
            className={cn(
              "inline-flex size-7 shrink-0 cursor-pointer items-center justify-center rounded-full bg-[var(--header-accent-foreground)]/20 text-[var(--header-accent-foreground)] transition-colors hover:bg-[var(--header-accent-foreground)]/35",
              focusRing,
            )}
          >
            <X aria-hidden="true" className="size-3.5" strokeWidth={3} />
          </button>
        </div>
      </div>
    </section>
  )
}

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
