"use client"

import * as React from "react"
import { Slot } from "@/lib/slot"
import { cn } from "@/lib/utils"

type RootScope = {
  value: string
  /** The panel that is still on screen while it closes or gives way to the next one */
  leaving: string
  change: (value: string) => void
  /** Opens, switches or closes ("") with a short delay. null keeps the menu as it is */
  hover: (value: string | null) => void
  /** True once after a hover opened the item: the click that follows must not close it */
  takeHover: () => boolean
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

// Milliseconds: a hover opens the menu, moves it to the next item, leaves it
const OPEN = 150
const SWITCH = 50
const CLOSE = 200
const EASE = "cubic-bezier(.2,.8,.2,1)"

const content = (panel: HTMLElement) => panel.firstElementChild as HTMLElement

/** Keeps the lines of text as they are while the panel changes its size */
function hold(panel: HTMLElement) {
  content(panel).style.width = `${content(panel).offsetWidth}px`
  panel.style.overflow = "hidden"
}

function release(panel: HTMLElement) {
  content(panel).style.width = ""
  panel.style.overflow = ""
}

function reset(panel: HTMLElement) {
  for (const run of panel.getAnimations()) run.cancel()
  for (const run of content(panel).getAnimations()) run.cancel()
  release(panel)
}

function unfold(panel: HTMLElement) {
  reset(panel)
  const { height } = panel.getBoundingClientRect()
  hold(panel)
  const timing = { duration: 220, easing: EASE }
  return [
    panel.animate(
      [
        { height: `${height * 0.4}px`, opacity: 0 },
        { opacity: 1, offset: 0.5 },
        { height: `${height}px`, opacity: 1 },
      ],
      timing,
    ),
    content(panel).animate(
      [{ translate: "0 -.75rem" }, { translate: "0 0" }],
      timing,
    ),
  ]
}

function fold(panel: HTMLElement) {
  const { height } = panel.getBoundingClientRect()
  hold(panel)
  return [
    panel.animate([{ height: `${height * 0.6}px`, opacity: 0 }], {
      duration: 150,
      easing: "ease-in",
      fill: "forwards",
    }),
  ]
}

/** One popover for all items: the next panel grows out of the last one and the contents pass each other */
function swap(last: HTMLElement, next: HTMLElement) {
  reset(next)
  const from = last.getBoundingClientRect()
  const to = next.getBoundingClientRect()
  const middle = (panel: HTMLElement) => {
    const item = panel.parentElement?.getBoundingClientRect()
    return item ? item.left + item.width / 2 : 0
  }
  const side = middle(next) > middle(last) ? 1 : -1
  const move = (panel: HTMLElement, own: DOMRect) => {
    const { left, top } = getComputedStyle(panel)
    return [from, to].map((box) => ({
      left: `${Number.parseFloat(left) + box.left - own.left}px`,
      top: `${Number.parseFloat(top) + box.top - own.top}px`,
      width: `${box.width}px`,
      height: `${box.height}px`,
    }))
  }
  const paths = [move(last, from), move(next, to)]
  hold(last)
  hold(next)
  const timing = { duration: 260, easing: EASE }
  return [
    last.animate(paths[0], { ...timing, fill: "forwards" }),
    next.animate(paths[1], timing),
    content(last).animate([{ opacity: 0, translate: `${side * -4}rem 0` }], {
      ...timing,
      duration: 110,
      fill: "forwards",
    }),
    content(next).animate(
      [
        { opacity: 0, translate: `${side * 4}rem 0` },
        { opacity: 0, offset: 0.2 },
        { opacity: 1, translate: "0 0" },
      ],
      timing,
    ),
  ]
}

export type NavigationMenuProps = React.ComponentProps<"nav"> & {
  value?: string
  defaultValue?: string
  onValueChange?: (value: string) => void
  /** Open under a mouse. A click, a tap and the keyboard work either way */
  openOnHover?: boolean
}

/** A site navigation, with real links and button-operated dropdowns. */
export function NavigationMenu({
  value: controlled,
  defaultValue = "",
  onValueChange,
  openOnHover = true,
  className,
  children,
  onClick,
  onKeyDown,
  onBlur,
  ref: forwardedRef,
  ...props
}: NavigationMenuProps) {
  const root = React.useRef<HTMLElement>(null)
  React.useImperativeHandle(forwardedRef, () => root.current!, [root])
  const [inner, setInner] = React.useState(defaultValue)
  const value = controlled ?? inner
  const [shown, setShown] = React.useState(value)
  const [leaving, setLeaving] = React.useState("")
  if (value !== shown) {
    setShown(value)
    setLeaving(shown)
  }
  const change = React.useCallback(
    (next: string) => {
      if (controlled === undefined) setInner(next)
      onValueChange?.(next)
    },
    [controlled, onValueChange],
  )

  const previous = React.useRef(value)
  React.useLayoutEffect(() => {
    const from = previous.current
    previous.current = value
    if (from === value) return
    const find = (item: string) =>
      item
        ? root.current?.querySelector<HTMLElement>(
            `[data-slot="navigation-menu-content"][data-menu-value="${CSS.escape(item)}"]`,
          )
        : null
    const last = find(from)
    const next = find(value)
    if (
      (!last && !next) ||
      matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      setLeaving("")
      return
    }
    const runs = next
      ? last
        ? swap(last, next)
        : unfold(next)
      : last
        ? fold(last)
        : []
    let current = true
    Promise.allSettled(runs.map((run) => run.finished)).then(() => {
      if (!current) return
      if (next) release(next)
      setLeaving("")
    })
    return () => {
      current = false
    }
  }, [value])

  const timer = React.useRef<ReturnType<typeof setTimeout>>(undefined)
  const hovered = React.useRef(false)
  React.useEffect(() => () => clearTimeout(timer.current), [])
  const hover = (next: string | null) => {
    clearTimeout(timer.current)
    if (!openOnHover || next === null || next === value) return
    timer.current = setTimeout(
      () => {
        hovered.current = next !== ""
        change(next)
      },
      next ? (value ? SWITCH : OPEN) : CLOSE,
    )
  }
  const takeHover = () => {
    clearTimeout(timer.current)
    const taken = hovered.current
    hovered.current = false
    return taken
  }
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
    <RootContext.Provider
      value={{ value, leaving, change, hover, takeHover, root }}
    >
      <nav
        {...props}
        ref={root}
        data-slot="navigation-menu"
        className={cn("relative max-w-full", className)}
        onClick={(event) => {
          onClick?.(event)
          // Links rendered on the server cannot be NavigationMenuLink
          if (
            event.target instanceof Element &&
            event.target.closest("[data-slot=navigation-menu-content] a[href]")
          )
            change("")
        }}
        onKeyDown={keyboard}
        onBlur={(event) => {
          onBlur?.(event)
          // Safari does not focus a clicked button: then there is no next element
          if (
            !event.defaultPrevented &&
            event.relatedTarget instanceof Node &&
            !event.currentTarget.contains(event.relatedTarget)
          )
            change("")
        }}
      >
        <style href="gooseui-navigation-menu" precedence="default">{`
        [data-slot=navigation-menu-content][hidden]{display:none!important}
        /* The angle is animated, not the arrow itself: a moving layer makes the browser redraw the labels next to it */
        @property --gooseui-navigation-turn{syntax:"<angle>";inherits:false;initial-value:0deg}
        [data-slot=navigation-menu-trigger]>svg{rotate:var(--gooseui-navigation-turn);transition:--gooseui-navigation-turn .2s}
        [data-slot=navigation-menu-trigger][aria-expanded=true]>svg{--gooseui-navigation-turn:180deg}
        @media(prefers-reduced-motion:reduce){[data-slot=navigation-menu-trigger]>svg{transition:none}}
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
  onPointerEnter,
  onPointerLeave,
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
        if (event.defaultPrevented) return
        const hovered = root.takeHover()
        root.change(open && !hovered ? "" : item.value)
      }}
      onPointerEnter={(event) => {
        onPointerEnter?.(event)
        if (event.pointerType === "mouse") root.hover(open ? null : item.value)
      }}
      onPointerLeave={(event) => {
        onPointerLeave?.(event)
        if (event.pointerType === "mouse") root.hover("")
      }}
    >
      {children}
      <svg
        aria-hidden="true"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        className="size-3"
      >
        <path d="m6 9 6 6 6-6" />
      </svg>
    </button>
  )
}

export function NavigationMenuContent({
  className,
  children,
  onPointerEnter,
  onPointerLeave,
  ref: forwardedRef,
  ...props
}: React.ComponentProps<"div">) {
  const root = useNavigation()
  const item = useItem()
  const open = root.value === item.value
  const leaving = !open && root.leaving === item.value
  const ref = React.useRef<HTMLDivElement>(null)
  React.useImperativeHandle(forwardedRef, () => ref.current!, [ref])
  React.useLayoutEffect(() => {
    if (!open || !ref.current) return
    const node = ref.current
    const navigation =
      root.root.current ??
      node.closest<HTMLElement>("nav[data-slot=navigation-menu]")
    let placed = true
    const place = () => {
      const runs = node.getAnimations()
      if (runs.length) {
        // The size is on its way: measure when it arrives
        Promise.allSettled(runs.map((run) => run.finished)).then(
          () => placed && place(),
        )
        return
      }
      const bounds = navigation?.getBoundingClientRect()
      const itemBounds = node.parentElement?.getBoundingClientRect()
      const css = getComputedStyle(document.documentElement)
      const rem = Number.parseFloat(css.fontSize) || 16
      const itemLeft = itemBounds?.left ?? 0
      // Place panels below the entire navigation, including wrapped links.
      node.style.setProperty(
        "--nav-offset",
        `${Math.max(0, (bounds?.bottom ?? 0) - (itemBounds?.bottom ?? 0)) / rem}rem`,
      )
      node.style.setProperty(
        "--nav-width",
        `${(bounds?.width ?? innerWidth - 2 * rem) / rem}rem`,
      )
      const width = node.offsetWidth
      const start = Math.max(rem, bounds?.left ?? rem)
      const end = Math.min(innerWidth - rem, bounds?.right ?? innerWidth - rem)
      const wanted =
        getComputedStyle(node).direction === "rtl"
          ? (itemBounds?.right ?? 0) - width
          : itemLeft
      const left = Math.max(start, Math.min(wanted, end - width))
      node.style.left = `${(left - itemLeft) / rem}rem`
      node.style.right = "auto"
    }
    place()
    const observer =
      typeof ResizeObserver === "function" ? new ResizeObserver(place) : null
    if (navigation) observer?.observe(navigation)
    if (node.parentElement) observer?.observe(node.parentElement)
    window.addEventListener("resize", place)
    return () => {
      placed = false
      observer?.disconnect()
      window.removeEventListener("resize", place)
    }
  }, [open, root.root])
  const gone = !open && !leaving
  React.useLayoutEffect(() => {
    if (gone && ref.current) reset(ref.current)
  }, [gone])
  return (
    <div
      {...props}
      ref={ref}
      id={item.contentId}
      data-slot="navigation-menu-content"
      data-menu-value={item.value}
      aria-labelledby={item.triggerId}
      tabIndex={-1}
      hidden={gone}
      inert={!open}
      onPointerEnter={(event) => {
        onPointerEnter?.(event)
        root.hover(null)
      }}
      onPointerLeave={(event) => {
        onPointerLeave?.(event)
        if (event.pointerType === "mouse") root.hover("")
      }}
      className={cn(
        "absolute start-0 top-[calc(100%+var(--nav-offset,0rem))] z-50 mt-2 w-72 max-w-[min(calc(100dvw-2rem),var(--nav-width,18rem))] rounded-lg border bg-popover p-2 text-popover-foreground shadow-lg outline-none",
        className,
        // The next panel has taken over the frame, only the text is left to fade
        leaving &&
          root.value &&
          "z-[51] border-transparent bg-transparent shadow-none",
      )}
    >
      <div>{children}</div>
    </div>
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
