"use client"

import * as React from "react"
import { cn } from "@/lib/utils"
import { BurgerButton } from "@/registry/gooseui/ui/burger-button"
import { NavigationMenu } from "@/registry/gooseui/ui/navigation-menu"

// Keep the full bar at the top and leave room for every control when compact.
export function HeaderFloatingRoot(props: React.ComponentProps<"header">) {
  const ref = React.useRef<HTMLElement>(null)
  React.useEffect(() => {
    const header = ref.current
    if (!header) return
    const update = () => {
      if (window.scrollY > 80) header.setAttribute("data-compact", "")
      else if (window.scrollY < 32) header.removeAttribute("data-compact")
    }
    update()
    window.addEventListener("scroll", update, { passive: true })
    return () => window.removeEventListener("scroll", update)
  }, [])
  return <header {...props} ref={ref} />
}

/**
 * Desktop navigation of HeaderFloating: a NavigationMenu that also closes its
 * panel when a link inside it is clicked. Links come from the server as plain
 * children, so no `asChild` crosses the server/client boundary.
 */
export function HeaderFloatingNav({
  children,
  ...props
}: Omit<
  React.ComponentProps<typeof NavigationMenu>,
  "value" | "defaultValue" | "onValueChange"
>) {
  const [value, setValue] = React.useState("")
  return (
    <NavigationMenu
      {...props}
      value={value}
      onValueChange={setValue}
      onClick={(event) => {
        if (
          event.target instanceof Element &&
          event.target.closest("[data-slot=navigation-menu-content] a[href]")
        )
          setValue("")
      }}
    >
      {children}
    </NavigationMenu>
  )
}

export interface HeaderFloatingMenuProps {
  labels: { open: string; close: string }
  /** Panel content, rendered on the server. */
  children: React.ReactNode
  className?: string
  panelClassName?: string
}

/**
 * Client island of HeaderFloating: the burger and the panel that drops out of
 * the capsule. Closes on Escape, on a click outside, on a link click and when
 * the viewport grows past the desktop breakpoint.
 */
export function HeaderFloatingMenu({
  labels,
  children,
  className,
  panelClassName,
}: HeaderFloatingMenuProps) {
  const [open, setOpen] = React.useState(false)
  const root = React.useRef<HTMLDivElement>(null)
  const panel = React.useRef<HTMLDivElement>(null)
  const panelId = `header-floating-${React.useId().replace(/[^a-zA-Z0-9_-]/g, "")}`

  React.useEffect(() => {
    if (!open) return
    const burger = () =>
      root.current?.querySelector<HTMLElement>(
        "[data-slot=header-floating-burger]",
      )
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return
      setOpen(false)
      burger()?.focus()
    }
    const onPointer = (event: PointerEvent) => {
      if (event.target instanceof Node && !root.current?.contains(event.target))
        setOpen(false)
    }
    const onClick = (event: MouseEvent) => {
      if (event.target instanceof Element && event.target.closest("a"))
        setOpen(false)
    }
    const desktop = window.matchMedia("(min-width: 64rem)")
    const onResize = () => {
      if (desktop.matches) setOpen(false)
    }
    const node = panel.current
    document.addEventListener("keydown", onKey)
    document.addEventListener("pointerdown", onPointer)
    node?.addEventListener("click", onClick)
    desktop.addEventListener("change", onResize)
    return () => {
      document.removeEventListener("keydown", onKey)
      document.removeEventListener("pointerdown", onPointer)
      node?.removeEventListener("click", onClick)
      desktop.removeEventListener("change", onResize)
    }
  }, [open])

  return (
    <div ref={root} className={cn("flex lg:hidden", className)}>
      <BurgerButton
        open={open}
        onOpenChange={setOpen}
        aria-controls={panelId}
        data-slot="header-floating-burger"
        size="md"
        appearance="ghost"
        labels={labels}
        className="rounded-full text-muted-foreground hover:bg-transparent hover:text-foreground"
      />
      <div
        ref={panel}
        onSubmit={() => setOpen(false)}
        id={panelId}
        inert={!open}
        data-state={open ? "open" : "closed"}
        className={cn(
          "absolute inset-x-0 top-[calc(100%+0.75rem)] max-h-[calc(100dvh-7rem)] overflow-y-auto rounded-2xl border bg-background p-4 text-foreground shadow-lg transition-[opacity,translate,visibility] duration-300 ease-in-out motion-reduce:transition-none sm:p-6",
          open
            ? "visible translate-y-0 opacity-100"
            : "invisible -translate-y-4 opacity-0",
          panelClassName,
        )}
      >
        {children}
      </div>
    </div>
  )
}
