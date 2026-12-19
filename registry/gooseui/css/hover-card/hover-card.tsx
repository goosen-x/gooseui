"use client"

import * as React from "react"
import { Slot } from "@/lib/slot"
import styles from "./hover-card.module.css"

type Side = "top" | "right" | "bottom" | "left"
type Align = "start" | "center" | "end"
type Scope = {
  id: string
  anchor: string
  trigger: React.RefObject<HTMLElement | null>
  content: React.RefObject<HTMLDivElement | null>
  open: boolean
  enter: () => void
  leave: () => void
  focus: () => void
  blur: (next: EventTarget | null) => void
  change: (open: boolean) => void
}
const Context = React.createContext<Scope | null>(null)

/** Forward the actual host, including keyed Slot replacements and ref cleanup. */
function useHostRef<T extends HTMLElement>(
  inner: React.RefObject<T | null>,
  outer?: React.Ref<T>,
) {
  const cleanup = React.useRef<(() => void) | undefined>(undefined)
  return React.useCallback(
    (node: T | null) => {
      cleanup.current?.()
      cleanup.current = undefined
      inner.current = node
      if (!node) return
      if (typeof outer === "function") {
        const dispose = outer(node)
        cleanup.current =
          typeof dispose === "function"
            ? dispose
            : () => {
                outer(null)
              }
      } else if (outer) {
        outer.current = node
        cleanup.current = () => {
          outer.current = null
        }
      }
    },
    [inner, outer],
  )
}
function useHoverCard() {
  const context = React.useContext(Context)
  if (!context) throw new Error("HoverCard parts must be inside HoverCard")
  return context
}

export type HoverCardProps = {
  children?: React.ReactNode
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
  openDelay?: number
  closeDelay?: number
  disabled?: boolean
}

/** Native top-layer preview. Hover never takes focus away from the reader. */
export function HoverCard({
  children,
  open: controlled,
  defaultOpen = false,
  onOpenChange,
  openDelay = 500,
  closeDelay = 150,
  disabled = false,
}: HoverCardProps) {
  const uid = React.useId().replace(/[^a-zA-Z0-9_-]/g, "")
  const id = `hover-card-${uid}`
  const trigger = React.useRef<HTMLElement>(null)
  const content = React.useRef<HTMLDivElement>(null)
  const timer = React.useRef<ReturnType<typeof setTimeout> | null>(null)
  const suppressFocus = React.useRef(false)
  const [inner, setInner] = React.useState(defaultOpen)
  const open = !disabled && (controlled ?? inner)
  const cancel = React.useCallback(() => {
    if (timer.current !== null) clearTimeout(timer.current)
    timer.current = null
  }, [])
  const change = React.useCallback(
    (next: boolean) => {
      cancel()
      if (next && disabled) return
      if (controlled === undefined) setInner(next)
      onOpenChange?.(next)
    },
    [cancel, controlled, disabled, onOpenChange],
  )
  const enter = () => {
    cancel()
    if (!disabled && !open)
      timer.current = setTimeout(() => change(true), Math.max(0, openDelay))
  }
  const leave = () => {
    cancel()
    const active = document.activeElement
    if (trigger.current?.contains(active) || content.current?.contains(active))
      return
    timer.current = setTimeout(() => change(false), Math.max(0, closeDelay))
  }
  const focus = () => {
    cancel()
    if (suppressFocus.current) {
      suppressFocus.current = false
      return
    }
    change(true)
  }
  const blur = (next: EventTarget | null) => {
    if (
      next instanceof Node &&
      (content.current?.contains(next) || trigger.current?.contains(next))
    )
      return
    cancel()
    timer.current = setTimeout(() => change(false), Math.max(0, closeDelay))
  }
  React.useEffect(() => cancel, [cancel])
  React.useEffect(() => {
    if (disabled) {
      cancel()
      if (controlled === undefined) setInner(false)
    }
  }, [disabled, controlled, cancel])
  React.useEffect(() => {
    const node = content.current
    if (!node?.isConnected) return
    if (open && !node.matches(":popover-open")) node.showPopover()
    else if (!open && node.matches(":popover-open")) node.hidePopover()
  }, [open])
  React.useEffect(() => {
    if (!open) return
    const escape = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return
      event.preventDefault()
      const restore = content.current?.contains(document.activeElement)
      change(false)
      if (restore) {
        suppressFocus.current = true
        trigger.current?.focus({ preventScroll: true })
      }
    }
    document.addEventListener("keydown", escape, true)
    return () => document.removeEventListener("keydown", escape, true)
  }, [open, change])

  return (
    <Context.Provider
      value={{
        id,
        anchor: `--${id}`,
        trigger,
        content,
        open,
        enter,
        leave,
        focus,
        blur,
        change,
      }}
    >
      {children}
    </Context.Provider>
  )
}

export type HoverCardTriggerProps = Omit<
  React.ComponentProps<"button">,
  "ref"
> & {
  asChild?: boolean
  ref?: React.Ref<HTMLElement>
}
export function HoverCardTrigger({
  asChild = false,
  className,
  style,
  onPointerEnter,
  onPointerLeave,
  onFocus,
  onBlur,
  children,
  ref: forwardedRef,
  ...props
}: HoverCardTriggerProps) {
  const scope = useHoverCard()
  const hostRef = useHostRef(scope.trigger, forwardedRef)
  const Comp = asChild ? Slot : "button"
  return (
    <Comp
      {...props}
      type={asChild ? undefined : (props.type ?? "button")}
      ref={hostRef}
      data-slot="hover-card-trigger"
      aria-controls={scope.id}
      aria-expanded={scope.open}
      className={[styles.trigger, className].filter(Boolean).join(" ")}
      style={{ anchorName: scope.anchor, ...style } as React.CSSProperties}
      onPointerEnter={(event) => {
        onPointerEnter?.(event)
        if (!event.defaultPrevented && event.pointerType !== "touch")
          scope.enter()
      }}
      onPointerLeave={(event) => {
        onPointerLeave?.(event)
        if (!event.defaultPrevented) scope.leave()
      }}
      onFocus={(event) => {
        onFocus?.(event)
        if (!event.defaultPrevented) scope.focus()
      }}
      onBlur={(event) => {
        onBlur?.(event)
        if (!event.defaultPrevented) scope.blur(event.relatedTarget)
      }}
    >
      {children}
    </Comp>
  )
}

export type HoverCardContentProps = React.ComponentProps<"div"> & {
  side?: Side
  align?: Align
  /** Gap in rem. */
  sideOffset?: number
}

export function HoverCardContent({
  side = "bottom",
  align = "start",
  sideOffset = 0.5,
  className,
  style,
  onPointerEnter,
  onPointerLeave,
  onFocus,
  onBlur,
  onToggle,
  ref: forwardedRef,
  ...props
}: HoverCardContentProps) {
  const scope = useHoverCard()
  const { content, trigger, open, change } = scope
  const hostRef = useHostRef(content, forwardedRef)
  const gap = Math.max(0, sideOffset)
  const vertical = side === "top" || side === "bottom"
  const area = `${side}${align === "center" ? "" : vertical ? ` span-inline-${align === "start" ? "end" : "start"}` : ` span-block-${align === "start" ? "end" : "start"}`}`
  React.useEffect(() => {
    const node = content.current
    const anchor = trigger.current
    if (!node || !anchor || !open) return
    const native =
      CSS.supports("position-area", area) && CSS.supports("anchor-name", "--a")
    const place = () => {
      if (native || !node.matches(":popover-open")) return
      const box = anchor.getBoundingClientRect()
      const rem =
        Number.parseFloat(
          getComputedStyle(document.documentElement).fontSize,
        ) || 16
      const offset = gap * rem
      const rtl = getComputedStyle(anchor).direction === "rtl"
      const start = rtl ? box.right - node.offsetWidth : box.left
      const end = rtl ? box.left : box.right - node.offsetWidth
      let left = vertical
        ? align === "start"
          ? start
          : align === "end"
            ? end
            : box.left + (box.width - node.offsetWidth) / 2
        : side === "left"
          ? box.left - node.offsetWidth - offset
          : box.right + offset
      let top = vertical
        ? side === "top"
          ? box.top - node.offsetHeight - offset
          : box.bottom + offset
        : align === "start"
          ? box.top
          : align === "end"
            ? box.bottom - node.offsetHeight
            : box.top + (box.height - node.offsetHeight) / 2
      if (vertical && top + node.offsetHeight > innerHeight - rem)
        top = box.top - node.offsetHeight - offset
      if (vertical && top < rem) top = box.bottom + offset
      left = Math.max(rem, Math.min(left, innerWidth - node.offsetWidth - rem))
      top = Math.max(rem, Math.min(top, innerHeight - node.offsetHeight - rem))
      Object.assign(node.style, {
        positionArea: "none",
        left: `${left / rem}rem`,
        top: `${top / rem}rem`,
        margin: "0rem",
      })
    }
    place()
    node.addEventListener("toggle", place)
    window.addEventListener("resize", place)
    window.addEventListener("scroll", place, true)
    return () => {
      node.removeEventListener("toggle", place)
      window.removeEventListener("resize", place)
      window.removeEventListener("scroll", place, true)
    }
  }, [area, content, trigger, open, gap, vertical, align, side])

  return (
    <div
      {...props}
      ref={hostRef}
      id={scope.id}
      popover="auto"
      data-slot="hover-card-content"
      data-side={side}
      className={[styles.content, className].filter(Boolean).join(" ")}
      style={
        {
          "--hover-anchor": scope.anchor,
          "--hover-area": area,
          "--hover-gap": `${gap}rem`,
          ...style,
        } as React.CSSProperties
      }
      onPointerEnter={(event) => {
        onPointerEnter?.(event)
        if (!event.defaultPrevented) scope.enter()
      }}
      onPointerLeave={(event) => {
        onPointerLeave?.(event)
        if (!event.defaultPrevented) scope.leave()
      }}
      onFocus={(event) => {
        onFocus?.(event)
        if (!event.defaultPrevented) scope.focus()
      }}
      onBlur={(event) => {
        onBlur?.(event)
        if (!event.defaultPrevented) scope.blur(event.relatedTarget)
      }}
      onToggle={(event) => {
        onToggle?.(event)
        const shown = (event.nativeEvent as ToggleEvent).newState === "open"
        if (shown !== open) change(shown)
      }}
    />
  )
}
