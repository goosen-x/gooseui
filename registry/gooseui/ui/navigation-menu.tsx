"use client"

import * as React from "react"
import { Slot } from "@/lib/slot"
import { cn } from "@/lib/utils"

type RootScope = {
  value: string
  change: (value: string) => void
  root: React.RefObject<HTMLElement | null>
}
type ItemScope = { value: string; triggerId: string; contentId: string }
const RootContext = React.createContext<RootScope | null>(null)
const ItemContext = React.createContext<ItemScope | null>(null)
function useNavigation() {
  const scope = React.useContext(RootContext)
  if (!scope)
    throw new Error("NavigationMenu parts must be inside NavigationMenu")
  return scope
}
function useItem() {
  const scope = React.useContext(ItemContext)
  if (!scope)
    throw new Error(
      "NavigationMenuTrigger and Content require NavigationMenuItem",
    )
  return scope
}
const focusable =
  'a[href],button:not(:disabled),input:not(:disabled),select:not(:disabled),textarea:not(:disabled),[tabindex]:not([tabindex="-1"])'

export type NavigationMenuProps = React.ComponentProps<"nav"> & {
  value?: string
  defaultValue?: string
  onValueChange?: (value: string) => void
}

/** A site navigation, with real links and button-operated dropdowns. */
export function NavigationMenu({
  value: controlled,
  defaultValue = "",
  onValueChange,
  className,
  children,
  onKeyDown,
  onBlur,
  ref: forwardedRef,
  ...props
}: NavigationMenuProps) {
  const root = React.useRef<HTMLElement>(null)
  React.useImperativeHandle(forwardedRef, () => root.current!, [root])
  const [inner, setInner] = React.useState(defaultValue)
  const value = controlled ?? inner
  const change = React.useCallback(
    (next: string) => {
      if (controlled === undefined) setInner(next)
      onValueChange?.(next)
    },
    [controlled, onValueChange],
  )
  React.useEffect(() => {
    if (!value) return
    const dismiss = (event: PointerEvent) => {
      if (event.target instanceof Node && !root.current?.contains(event.target))
        change("")
    }
    document.addEventListener("pointerdown", dismiss)
    return () => document.removeEventListener("pointerdown", dismiss)
  }, [value, change])

  const keyboard = (event: React.KeyboardEvent<HTMLElement>) => {
    onKeyDown?.(event)
    if (event.defaultPrevented) return
    const target = event.target as HTMLElement
    const currentTrigger = target.closest<HTMLButtonElement>(
      '[data-slot="navigation-menu-trigger"]',
    )
    if (event.key === "Escape" && value) {
      event.preventDefault()
      const selected = root.current?.querySelector<HTMLButtonElement>(
        `[data-slot="navigation-menu-trigger"][data-menu-value="${CSS.escape(value)}"]`,
      )
      change("")
      selected?.focus()
      return
    }
    const currentItem = target.closest<HTMLElement>(
      '[data-slot="navigation-menu-trigger"], [data-slot="navigation-menu-link"]',
    )
    const inPanel = !!target.closest('[data-slot="navigation-menu-content"]')
    if (!currentItem || inPanel) return
    if (
      currentTrigger &&
      (event.key === "ArrowDown" || event.key === "ArrowUp")
    ) {
      event.preventDefault()
      const next = currentTrigger.dataset.menuValue ?? ""
      change(next)
      requestAnimationFrame(() => {
        const panel = document.getElementById(
          currentTrigger.getAttribute("aria-controls") ?? "",
        )
        const items = [
          ...(panel?.querySelectorAll<HTMLElement>(focusable) ?? []),
        ].filter((node) => node.getClientRects().length > 0)
        const item = event.key === "ArrowUp" ? items.at(-1) : items[0]
        ;(item ?? panel)?.focus()
      })
      return
    }
    if (!["ArrowLeft", "ArrowRight", "Home", "End"].includes(event.key)) return
    event.preventDefault()
    const items = [
      ...(root.current?.querySelectorAll<HTMLElement>(
        '[data-slot="navigation-menu-trigger"]:not(:disabled), [data-slot="navigation-menu-link"][href]',
      ) ?? []),
    ].filter((node) => !node.closest('[data-slot="navigation-menu-content"]'))
    const index = items.indexOf(currentItem)
    if (!items.length || index < 0) return
    const rtl =
      root.current && getComputedStyle(root.current).direction === "rtl"
    const delta = (event.key === "ArrowRight" ? 1 : -1) * (rtl ? -1 : 1)
    const next =
      event.key === "Home"
        ? items[0]
        : event.key === "End"
          ? items.at(-1)!
          : items[(index + delta + items.length) % items.length]
    next.focus()
    if (value) change(next.dataset.menuValue ?? "")
  }

  return (
    <RootContext.Provider value={{ value, change, root }}>
      <nav
        {...props}
        ref={root}
        data-slot="navigation-menu"
        className={cn("relative max-w-full", className)}
        onKeyDown={keyboard}
        onBlur={(event) => {
          onBlur?.(event)
          if (
            !event.defaultPrevented &&
            !event.currentTarget.contains(event.relatedTarget as Node | null)
          )
            change("")
        }}
      >
        <style href="gooseui-navigation-menu" precedence="default">{`
        [data-slot=navigation-menu-content][hidden]{display:none!important}
        [data-slot=navigation-menu-content]{transition:opacity .15s}
        @starting-style{[data-slot=navigation-menu-content]:not([hidden]){opacity:0}}
        @media(prefers-reduced-motion:reduce){[data-slot=navigation-menu-content]{transition:none}}
      `}</style>
        {children}
      </nav>
    </RootContext.Provider>
  )
}

export function NavigationMenuList({
  className,
  ...props
}: React.ComponentProps<"ul">) {
  return (
    <ul
      data-slot="navigation-menu-list"
      className={cn("flex flex-wrap items-center gap-1", className)}
      {...props}
    />
  )
}

export type NavigationMenuItemProps = React.ComponentProps<"li"> & {
  value: string
}
export function NavigationMenuItem({
  value,
  className,
  children,
  ...props
}: NavigationMenuItemProps) {
  const id = `navigation-${React.useId().replace(/[^a-zA-Z0-9_-]/g, "")}`
  return (
    <ItemContext.Provider
      value={{ value, triggerId: `${id}-trigger`, contentId: `${id}-content` }}
    >
      <li
        {...props}
        data-slot="navigation-menu-item"
        className={cn("relative list-none", className)}
      >
        {children}
      </li>
    </ItemContext.Provider>
  )
}

export function NavigationMenuTrigger({
  className,
  onClick,
  children,
  ...props
}: React.ComponentProps<"button">) {
  const root = useNavigation()
  const item = useItem()
  const open = root.value === item.value
  return (
    <button
      {...props}
      type="button"
      id={item.triggerId}
      data-slot="navigation-menu-trigger"
      data-menu-value={item.value}
      aria-expanded={open}
      aria-controls={item.contentId}
      className={cn(
        "inline-flex h-9 cursor-pointer items-center justify-center gap-1.5 rounded-md px-3 text-sm font-medium outline-none transition-colors motion-reduce:transition-none hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50",
        open && "bg-accent",
        className,
      )}
      onClick={(event) => {
        onClick?.(event)
        if (!event.defaultPrevented) root.change(open ? "" : item.value)
      }}
    >
      {children}
      <svg
        aria-hidden="true"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        className={cn(
          "size-3 transition-transform motion-reduce:transition-none",
          open && "rotate-180",
        )}
      >
        <path d="m6 9 6 6 6-6" />
      </svg>
    </button>
  )
}

export function NavigationMenuContent({
  className,
  style,
  ref: forwardedRef,
  ...props
}: React.ComponentProps<"div">) {
  const root = useNavigation()
  const item = useItem()
  const open = root.value === item.value
  const ref = React.useRef<HTMLDivElement>(null)
  React.useImperativeHandle(forwardedRef, () => ref.current!, [ref])
  React.useLayoutEffect(() => {
    if (!open || !ref.current) return
    const node = ref.current
    const navigation =
      root.root.current ??
      node.closest<HTMLElement>("nav[data-slot=navigation-menu]")
    const place = () => {
      node.style.setProperty("--nav-shift", "0rem")
      const bounds = navigation?.getBoundingClientRect()
      const itemBounds = node.parentElement?.getBoundingClientRect()
      const rem =
        Number.parseFloat(
          getComputedStyle(document.documentElement).fontSize,
        ) || 16
      // Place panels below the entire navigation, including wrapped links.
      node.style.setProperty(
        "--nav-offset",
        `${Math.max(0, (bounds?.bottom ?? 0) - (itemBounds?.bottom ?? 0)) / rem}rem`,
      )
      node.style.setProperty(
        "--nav-width",
        `${(bounds?.width ?? innerWidth - 2 * rem) / rem}rem`,
      )
      const box = node.getBoundingClientRect()
      const start = Math.max(rem, bounds?.left ?? rem)
      const end = Math.min(innerWidth - rem, bounds?.right ?? innerWidth - rem)
      const shift =
        box.left < start
          ? start - box.left
          : box.right > end
            ? end - box.right
            : 0
      node.style.setProperty("--nav-shift", `${shift / rem}rem`)
    }
    place()
    const observer =
      typeof ResizeObserver === "function" ? new ResizeObserver(place) : null
    if (navigation) observer?.observe(navigation)
    if (node.parentElement) observer?.observe(node.parentElement)
    window.addEventListener("resize", place)
    return () => {
      observer?.disconnect()
      window.removeEventListener("resize", place)
    }
  }, [open, root.root])
  return (
    <div
      {...props}
      ref={ref}
      id={item.contentId}
      data-slot="navigation-menu-content"
      aria-labelledby={item.triggerId}
      tabIndex={-1}
      hidden={!open}
      className={cn(
        "absolute start-0 top-[calc(100%+var(--nav-offset,0rem))] z-50 mt-2 w-72 max-w-[min(calc(100dvw-2rem),var(--nav-width,18rem))] rounded-lg border bg-popover p-2 text-popover-foreground shadow-lg outline-none",
        className,
      )}
      style={{ transform: "translateX(var(--nav-shift,0rem))", ...style }}
    />
  )
}

export type NavigationMenuLinkProps = React.ComponentProps<"a"> & {
  active?: boolean
  asChild?: boolean
}
export function NavigationMenuLink({
  active,
  asChild = false,
  className,
  onClick,
  ...props
}: NavigationMenuLinkProps) {
  const root = useNavigation()
  const Comp = asChild ? Slot : "a"
  return (
    <Comp
      {...props}
      data-slot="navigation-menu-link"
      aria-current={active ? "page" : props["aria-current"]}
      className={cn(
        "block cursor-pointer rounded-md px-3 py-2 text-sm outline-none transition-colors motion-reduce:transition-none hover:bg-accent focus-visible:bg-accent focus-visible:ring-2 focus-visible:ring-ring",
        active && "bg-accent font-medium",
        className,
      )}
      onClick={(event) => {
        onClick?.(event)
        if (!event.defaultPrevented) root.change("")
      }}
    />
  )
}
