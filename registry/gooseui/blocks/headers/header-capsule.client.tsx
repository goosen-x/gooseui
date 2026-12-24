"use client"

import { Monitor, Moon, Sun } from "lucide-react"
import { useTheme } from "next-themes"
import * as React from "react"
import { cn } from "@/lib/utils"

/** Hides the mobile menu popover when a link inside it is clicked. */
export function HeaderCapsuleMenuDismiss({ menuId }: { menuId: string }) {
  React.useEffect(() => {
    const menu = document.getElementById(menuId)
    if (!menu) return
    const onClick = (event: MouseEvent) => {
      if (
        event.target instanceof Element &&
        event.target.closest("a[href]") &&
        menu.matches(":popover-open")
      )
        menu.hidePopover()
    }
    // Leaving the burger layout closes the menu.
    const desktop = window.matchMedia("(min-width: 80rem)")
    const onResize = () => {
      if (desktop.matches && menu.matches(":popover-open")) menu.hidePopover()
    }
    menu.addEventListener("click", onClick)
    desktop.addEventListener("change", onResize)
    return () => {
      menu.removeEventListener("click", onClick)
      desktop.removeEventListener("change", onResize)
    }
  }, [menuId])
  return null
}

export interface HeaderCapsuleThemeLabels {
  theme: string
  light: string
  dark: string
  system: string
}

const subscribe = () => () => {}

/** Segmented Light / Dark / System control wired to next-themes. */
export function HeaderCapsuleTheme({
  labels,
  className,
}: {
  labels: HeaderCapsuleThemeLabels
  className?: string
}) {
  const { theme, setTheme } = useTheme()
  const mounted = React.useSyncExternalStore(
    subscribe,
    () => true,
    () => false,
  )
  const name = `header-capsule-theme-${React.useId().replace(/[^a-zA-Z0-9_-]/g, "")}`
  const current = mounted ? (theme ?? "system") : undefined
  const options = [
    { value: "light", label: labels.light, icon: Sun },
    { value: "dark", label: labels.dark, icon: Moon },
    { value: "system", label: labels.system, icon: Monitor },
  ]
  return (
    <fieldset className={cn("min-w-0", className)}>
      <legend className="mb-2 text-xs font-medium text-muted-foreground">
        {labels.theme}
      </legend>
      <div className="grid grid-cols-3 gap-1 rounded-lg bg-muted p-1">
        {options.map(({ value, label, icon: Icon }) => (
          <label
            key={value}
            className="flex cursor-pointer items-center justify-center gap-1.5 rounded-md px-2 py-1.5 text-xs font-medium text-muted-foreground transition-colors hover:text-foreground has-checked:bg-background has-checked:text-foreground has-checked:shadow-xs has-focus-visible:ring-[3px] has-focus-visible:ring-ring/50 motion-reduce:transition-none"
          >
            <input
              type="radio"
              name={name}
              value={value}
              checked={current === value}
              onChange={() => setTheme(value)}
              className="sr-only"
            />
            <Icon aria-hidden="true" className="size-3.5" />
            {label}
          </label>
        ))}
      </div>
    </fieldset>
  )
}
