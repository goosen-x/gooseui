"use client"

import { Menu } from "lucide-react"
import { useTheme } from "next-themes"
import * as React from "react"
import { Sheet, SheetContent, SheetTitle } from "@/registry/gooseui/ui/sheet"
import { ThemeToggle } from "@/registry/gooseui/ui/theme-toggle"

const squareButton =
  "flex size-10 shrink-0 cursor-pointer items-center justify-center rounded-xl border border-border/60 bg-background/60 text-muted-foreground transition-colors outline-none hover:bg-muted hover:text-foreground focus-visible:ring-[3px] focus-visible:ring-ring/50"

const noopSubscribe = () => () => {}

/** Theme toggle and the mobile sheet; links come pre-rendered from the server. */
export function HeaderCenteredControls({
  labels,
  sheetContent,
}: {
  labels: { openMenu: string; menuTitle: string }
  sheetContent: React.ReactNode
}) {
  const [open, setOpen] = React.useState(false)
  const mounted = React.useSyncExternalStore(
    noopSubscribe,
    () => true,
    () => false,
  )
  const { resolvedTheme, setTheme } = useTheme()
  const menuId = React.useId()

  return (
    <div className="flex items-center gap-2">
      <ThemeToggle
        theme={
          mounted && (resolvedTheme === "dark" || resolvedTheme === "light")
            ? resolvedTheme
            : undefined
        }
        onThemeChange={setTheme}
        size={20}
        className={squareButton}
      />
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label={labels.openMenu}
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-controls={menuId}
        className={`${squareButton} md:hidden`}
      >
        <Menu aria-hidden="true" className="size-5" />
      </button>

      <Sheet open={open} onOpenChange={setOpen}>
        <SheetContent
          id={menuId}
          side="right"
          className="w-[85vw] max-w-sm gap-1 overflow-y-auto px-3 pt-12 pb-6"
          onClick={(event) => {
            // Close after a link click (links are rendered on the server)
            if ((event.target as HTMLElement).closest("a")) setOpen(false)
          }}
        >
          <SheetTitle className="sr-only">{labels.menuTitle}</SheetTitle>
          {sheetContent}
        </SheetContent>
      </Sheet>
    </div>
  )
}
