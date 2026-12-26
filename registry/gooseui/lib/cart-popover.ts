"use client"

import * as React from "react"

/**
 * Behaviour of Cart Popover without its look: the cart itself (controlled or its
 * own), money, opening, focus and motion.
 *
 * The panel is one <dialog popover="auto">. On a wide screen the button opens it
 * natively as a popover: it does not block the page, and Escape or a click outside
 * closes it. On a phone the same element opens with showModal(): a sheet covers
 * the page, so the page behind has to be inert and focus has to stay inside.
 */

export type CartItem = {
  id: string
  title: string
  /** Price of one piece, e.g. 24.5 */
  price: number
  quantity: number
  /** Makes the title a link */
  href?: string
  /** Picture URL, or a ready element such as next/image */
  image?: React.ReactNode
  /** Small text under the title */
  note?: React.ReactNode
  /** Largest quantity. With max: 1 the stepper is not shown */
  max?: number
}

export type CartPopoverLabels = {
  title: string
  /** Plural forms of the locale. {count} is replaced */
  count: Partial<Record<Intl.LDMLPluralRule, string>>
  subtotal: string
  checkout: string
  viewCart: string
  emptyTitle: string
  emptyText: string
  close: string
  /** Names of the item buttons. {title} is replaced */
  decrease: string
  increase: string
  remove: string
  /** Read out by screen readers after a change. {title} and {count} are replaced */
  changed: string
  removed: string
}

export type CartLinkProps = {
  href: string
  className?: string
  children: React.ReactNode
}

export type CartPopoverProps = {
  /** Controlled cart. Leave it out to let the component keep the cart itself */
  items?: CartItem[]
  /** First items of a cart that keeps its own state */
  defaultItems?: CartItem[]
  onQuantityChange?: (id: string, quantity: number) => void
  onRemove?: (id: string) => void
  /** ISO 4217 code */
  currency?: string
  /** BCP 47 tag for prices and plural forms */
  locale?: string
  checkoutHref: string
  /** Adds a link to the full cart page */
  cartHref?: string
  labels?: Partial<CartPopoverLabels>
  /** Renders links, e.g. next/link */
  renderLink?: (props: CartLinkProps) => React.ReactNode
  /** Classes of the button wrapper: size, margin, text colour */
  className?: string
}

const defaultLabels: CartPopoverLabels = {
  title: "Cart",
  count: { one: "{count} item", other: "{count} items" },
  subtotal: "Subtotal",
  checkout: "Checkout",
  viewCart: "View full cart",
  emptyTitle: "Your cart is empty",
  emptyText: "Items you add will appear here.",
  close: "Close cart",
  decrease: "Decrease quantity of {title}",
  increase: "Increase quantity of {title}",
  remove: "Remove {title}",
  changed: "{title}, quantity {count}",
  removed: "{title} removed",
}

/** Puts values into a label: fill("{count} items", { count: 3 }) */
export function fill(text: string, values: Record<string, string | number>) {
  return text.replace(/\{(\w+)\}/g, (all, key) => String(values[key] ?? all))
}

/**
 * Prices are added up in whole cents (or yen, or fils), so 0.1 + 0.2 stays 0.3.
 * Cents are written for every price or for none, so the column stays even.
 */
function money(items: CartItem[], locale: string, currency: string) {
  const style = { style: "currency", currency } as const
  const digits =
    new Intl.NumberFormat(locale, style).resolvedOptions()
      .maximumFractionDigits ?? 2
  const unit = 10 ** digits
  const total = (item: CartItem) =>
    Math.round(item.price * unit) * item.quantity
  const whole = items.every(
    (item) => Math.round(item.price * unit) % unit === 0,
  )
  const format = new Intl.NumberFormat(locale, {
    ...style,
    minimumFractionDigits: whole ? 0 : digits,
    maximumFractionDigits: whole ? 0 : digits,
  })
  return {
    line: (item: CartItem) => format.format(total(item) / unit),
    subtotal: format.format(
      items.reduce((sum, item) => sum + total(item), 0) / unit,
    ),
  }
}

/** Same width as in the CSS: below it the panel is a sheet */
const PHONE = "(width < 40rem)"
const CALM = "(prefers-reduced-motion: reduce)"
const MOTION = "cart-popover"
const LEAVING = "cart-popover-leaving"

/** One short animation from the old look to the new one, off for reduced motion */
function glide(
  node: Element | null | undefined,
  from: Keyframe,
  to: Keyframe,
  duration = 260,
) {
  if (!node || matchMedia(CALM).matches) return
  const animation = node.animate([from, to], {
    id: MOTION,
    duration,
    easing: "cubic-bezier(.2, .8, .2, 1)",
    // Safari may show the first frame once more at the end, so the last one is held
    fill: "both",
  })
  animation.onfinish = () => animation.cancel()
}

const linesOf = (panel: HTMLElement) => [
  ...panel.querySelectorAll<HTMLElement>("[data-cart-line]"),
]

/** Top of every line inside the panel */
function topsOf(panel: HTMLElement) {
  const { top } = panel.getBoundingClientRect()
  return new Map(
    linesOf(panel).map((line) => [
      line.dataset.cartLine,
      line.getBoundingClientRect().top - top,
    ]),
  )
}

/**
 * Safari and Firefox have no overlay property and take a closed dialog off the screen
 * at once. There the sheet slides down first and closes after that.
 */
const slidesFirst = () =>
  matchMedia(PHONE).matches &&
  !matchMedia(CALM).matches &&
  !CSS.supports("overlay", "auto")

function close(panel: HTMLDialogElement) {
  if (!panel.open) {
    if (panel.matches(":popover-open")) panel.hidePopover()
    return
  }
  if (!slidesFirst()) {
    panel.close()
    return
  }
  if (panel.getAnimations().some(({ id }) => id === LEAVING)) return
  const options: KeyframeAnimationOptions = {
    id: LEAVING,
    duration: 250,
    easing: "ease",
    fill: "forwards",
  }
  panel.animate({ opacity: 0 }, { ...options, pseudoElement: "::backdrop" })
  panel.animate({ translate: "0 100%" }, options).onfinish = () => panel.close()
}

function cancelAll(panel: HTMLElement, name: string) {
  for (const animation of panel.getAnimations({ subtree: true }))
    if (animation.id === name) animation.cancel()
}

export function useCartPopover({
  items,
  defaultItems,
  onQuantityChange,
  onRemove,
  currency = "USD",
  locale = "en-US",
  labels,
}: CartPopoverProps) {
  const id = `cart-${React.useId().replace(/[^a-zA-Z0-9_-]/g, "")}`
  const trigger = React.useRef<HTMLButtonElement>(null)
  const panel = React.useRef<HTMLDialogElement>(null)
  const badge = React.useRef<HTMLSpanElement>(null)
  const [open, setOpen] = React.useState(false)
  const [own, setOwn] = React.useState(defaultItems ?? [])
  const lines = items ?? own
  const text = { ...defaultLabels, ...labels }

  const count = lines.reduce((sum, item) => sum + item.quantity, 0)
  const plural = new Intl.PluralRules(locale).select(count)
  const countText = fill(text.count[plural] ?? text.count.other ?? "{count}", {
    count,
  })

  // The message is built from the items on screen, so it is also right when the
  // app answers later or refuses the change
  const [touched, setTouched] = React.useState<CartItem | null>(null)
  const current = lines.find((item) => item.id === touched?.id)
  const status = !touched
    ? ""
    : current
      ? fill(text.changed, { title: current.title, count: current.quantity })
      : fill(text.removed, { title: touched.title })

  /** What the panel looked like when Remove was pressed */
  const leaving = React.useRef<{
    id: string
    index: number
    height: number
    tops: ReturnType<typeof topsOf>
  } | null>(null)

  function change(item: CartItem, quantity: number) {
    if (quantity < 1 || quantity > (item.max ?? Number.POSITIVE_INFINITY))
      return
    setTouched(item)
    if (!items)
      setOwn(own.map((it) => (it.id === item.id ? { ...it, quantity } : it)))
    onQuantityChange?.(item.id, quantity)
  }

  function remove(item: CartItem) {
    if (panel.current)
      leaving.current = {
        id: item.id,
        index: lines.indexOf(item),
        height: panel.current.offsetHeight,
        tops: topsOf(panel.current),
      }
    setTouched(item)
    if (!items) setOwn(own.filter((it) => it.id !== item.id))
    onRemove?.(item.id)
  }

  // The removed line has left the page, now or after the app's answer. Its button
  // had the focus: hand it to the next line, else to the panel. The panel and the
  // lines below glide from their old places.
  React.useLayoutEffect(() => {
    const node = panel.current
    const gone = leaving.current
    if (!node || !gone || lines.some((item) => item.id === gone.id)) return
    leaving.current = null
    cancelAll(node, MOTION)

    const rows = linesOf(node)
    const next = rows[Math.min(gone.index, rows.length - 1)]
    if (document.activeElement === document.body)
      (next?.querySelector<HTMLElement>("[data-cart-remove]") ?? node).focus()

    const tops = topsOf(node)
    glide(
      node,
      { height: `${gone.height}px` },
      { height: `${node.offsetHeight}px` },
    )
    for (const row of rows) {
      const key = row.dataset.cartLine
      const shift = (gone.tops.get(key) ?? 0) - (tops.get(key) ?? 0)
      if (shift) glide(row, { translate: `0 ${shift}px` }, { translate: "0 0" })
    }
    if (!rows.length)
      glide(
        node.querySelector("[data-cart-empty]"),
        { opacity: 0 },
        { opacity: 1 },
      )
  }, [lines])

  const shown = React.useRef(count)
  React.useEffect(() => {
    if (shown.current !== count)
      glide(badge.current, { scale: "1.3" }, { scale: "1" })
    shown.current = count
  }, [count])

  // The button works before hydration: the panel may already be open
  React.useEffect(() => {
    if (panel.current?.matches(":popover-open")) setOpen(true)
  }, [])

  // Browsers without anchor positioning: keep the panel under the button
  React.useEffect(() => {
    if (!open || CSS.supports("position-area", "block-end")) return
    const place = () => {
      const node = panel.current
      const box = trigger.current?.getBoundingClientRect()
      if (!node || !box) return
      const top = Math.min(box.bottom, innerHeight - node.offsetHeight - 24)
      const { clientWidth } = document.documentElement
      const rtl = getComputedStyle(node).direction === "rtl"
      const end = Math.min(
        rtl ? box.left : clientWidth - box.right,
        clientWidth - node.offsetWidth - 8,
      )
      node.style.setProperty("--cart-top", `${Math.max(0, top)}px`)
      node.style.setProperty("--cart-end", `${Math.max(8, end)}px`)
    }
    place()
    window.addEventListener("resize", place)
    window.addEventListener("scroll", place, true)
    return () => {
      window.removeEventListener("resize", place)
      window.removeEventListener("scroll", place, true)
    }
  }, [open])

  function opened(node: HTMLDialogElement) {
    setOpen(true)
    // The panel itself, not its first button: a screen reader starts with the name
    node.focus({ preventScroll: true })
  }

  function closed(node: HTMLDialogElement) {
    setOpen(false)
    cancelAll(node, LEAVING)
    const active = document.activeElement
    if (!active || active === document.body || node.contains(active))
      trigger.current?.focus({ preventScroll: true })
  }

  return {
    lines,
    count,
    countText,
    text,
    status,
    badge,
    titleId: `${id}-title`,
    money: money(lines, locale, currency),
    canChange: !items || Boolean(onQuantityChange),
    canRemove: !items || Boolean(onRemove),
    change,
    remove,
    close: () => panel.current && close(panel.current),
    triggerProps: {
      ref: trigger,
      type: "button",
      popoverTarget: id,
      "aria-label": `${text.title}, ${countText}`,
      "aria-haspopup": "dialog",
      "aria-expanded": open,
      "aria-controls": id,
      style: { anchorName: `--${id}` } as React.CSSProperties,
      onClick(event: React.MouseEvent) {
        const node = panel.current
        if (!node || node.matches(":popover-open")) return
        if (!matchMedia(PHONE).matches) return
        event.preventDefault()
        node.showModal()
        opened(node)
      },
    } as const,
    panelProps: {
      ref: panel,
      id,
      popover: "auto",
      closedby: "any",
      tabIndex: -1,
      "aria-labelledby": `${id}-title`,
      style: { "--cart-anchor": `--${id}` } as React.CSSProperties,
      onToggle(event: React.ToggleEvent<HTMLDialogElement>) {
        if (event.newState === "open") opened(event.currentTarget)
        else closed(event.currentTarget)
      },
      onCancel(event: React.SyntheticEvent<HTMLDialogElement>) {
        // Escape or a tap outside the sheet
        if (!slidesFirst()) return
        event.preventDefault()
        close(event.currentTarget)
      },
      onClose(event: React.SyntheticEvent<HTMLDialogElement>) {
        closed(event.currentTarget)
      },
      onClick(event: React.MouseEvent<HTMLDialogElement>) {
        const node = event.currentTarget
        const target = event.target as Element
        // A click on the backdrop of the sheet has the dialog as its target. A link
        // changes the page, so the panel closes even when a router keeps the header
        if (
          (target === node && node.open) ||
          (target.closest("a[href]") && !event.metaKey && !event.ctrlKey)
        )
          close(node)
      },
      onBlur(event: React.FocusEvent<HTMLDialogElement>) {
        // Tab has left the popover: do not cover what is focused now
        const next = event.relatedTarget
        if (
          next &&
          next !== trigger.current &&
          !event.currentTarget.contains(next)
        )
          close(event.currentTarget)
      },
    } as const,
  }
}
