"use client"

import type * as React from "react"
import { cn } from "@/lib/utils"
import {
  type CartPopoverProps,
  fill,
  useCartPopover,
} from "@/registry/gooseui/lib/cart-popover"
import { BadgeCount } from "@/registry/gooseui/ui/badge"
import { Button, buttonVariants } from "@/registry/gooseui/ui/button"

export type {
  CartItem,
  CartLinkProps,
  CartPopoverLabels,
  CartPopoverProps,
} from "@/registry/gooseui/lib/cart-popover"

/**
 * Cart button with a counter; pressing it opens the cart right there. A popover
 * under the button on a wide screen, a bottom sheet on a phone.
 *
 * The whole file is a client component: the counter, the list and the subtotal
 * all follow the same cart. The behaviour is in lib/cart-popover.ts.
 */

// Not in a layer: the panel sits next to the button in the DOM, so utilities of the
// parent such as space-x-* must not move it
const STYLES = `
[data-slot=cart-popover-panel] {
  position: fixed;
  inset: auto;
  inset-block-start: var(--cart-top, 4rem);
  inset-inline-end: var(--cart-end, .5rem);
  margin: .75rem 0 0;
  inline-size: 22rem;
  max-inline-size: calc(100vw - 1rem);
  block-size: auto;
  max-block-size: min(36rem, 100dvh - 1.5rem);
  opacity: 0;
  scale: .97;
  translate: 0 -.25rem;
  transform-origin: top right;
  transition: opacity .15s, scale .15s, translate .15s, display .15s allow-discrete, overlay .15s allow-discrete;
}
[data-slot=cart-popover-panel]:is(:popover-open, [open]) {
  opacity: 1;
  scale: 1;
  translate: 0 0;
  transition-duration: .2s;
  transition-timing-function: cubic-bezier(.2, .8, .2, 1);
}
@starting-style {
  [data-slot=cart-popover-panel]:is(:popover-open, [open]) { opacity: 0; scale: .97; translate: 0 -.25rem; }
}
[data-slot=cart-popover-panel]::backdrop {
  background: color-mix(in oklab, black 50%, transparent);
  opacity: 0;
  transition: opacity .3s, display .3s allow-discrete, overlay .3s allow-discrete;
}
/* No overlay property (Safari, Firefox): a closed panel leaves the top layer at once and
   would fade out inside the header, so it goes away without a transition */
@supports not (overlay: auto) {
  [data-slot=cart-popover-panel], [data-slot=cart-popover-panel]::backdrop { transition-property: opacity, scale, translate; }
}
/* Under the button and aligned to its end; above it when there is more room above */
@supports (position-area: block-end) {
  [data-slot=cart-popover-panel] {
    inset: auto;
    margin: .75rem 0;
    max-block-size: min(36rem, 100% - 1.5rem);
    position-anchor: var(--cart-anchor);
    position-area: block-end span-inline-start;
    position-try-order: most-block-size;
    position-try-fallbacks: flip-block, flip-inline, flip-block flip-inline;
  }
  /* Safari looks at the other side only when the panel does not fit, so it needs a smallest height */
  @media (width >= 40rem) {
    [data-slot=cart-popover-panel] { min-block-size: min(15rem, 75dvh); }
    [data-slot=cart-popover-panel]:has(li + li) { min-block-size: min(20rem, 75dvh); }
  }
}
@media (width < 40rem) {
  [data-slot=cart-popover-panel] {
    position-area: none;
    inset: auto 0 0;
    margin: 0;
    inline-size: auto;
    max-inline-size: none;
    max-block-size: 85dvh;
    border-width: 1px 0 0;
    border-radius: 1rem 1rem 0 0;
    opacity: 1;
    scale: 1;
    translate: 0 100%;
    transition-duration: .25s;
  }
  [data-slot=cart-popover-panel]:is(:popover-open, [open]) {
    transition-duration: .4s;
    transition-timing-function: cubic-bezier(.32, .72, 0, 1);
  }
  @starting-style {
    [data-slot=cart-popover-panel]:is(:popover-open, [open]) { opacity: 1; scale: 1; translate: 0 100%; }
  }
  /* Keyframes and not @starting-style: Safari runs the latter again on ::backdrop and the page flashes */
  [data-slot=cart-popover-panel]:is(:popover-open, [open])::backdrop { opacity: 1; transition: none; animation: gooseui-cart-dim .3s; }
  html:has([data-slot=cart-popover-panel]:modal) { overflow: hidden; scrollbar-gutter: stable; }
}
@keyframes gooseui-cart-dim { from { opacity: 0; } }
/* A long list fades out at the bottom while there is more to scroll. The timeline is
   off when everything fits, so a short list has no fade */
@property --cart-fade { syntax: "<length>"; inherits: false; initial-value: 0; }
@keyframes gooseui-cart-more { 0%, 90% { --cart-fade: 2.5rem; } }
@supports (animation-timeline: scroll()) {
  [data-slot=cart-popover-lines] {
    mask: linear-gradient(black calc(100% - var(--cart-fade)), transparent);
    animation: gooseui-cart-more linear;
    animation-timeline: scroll(self);
  }
}
/* The counter covers a corner of the icon: cut a gap around it, on any background */
[data-slot=cart-popover-trigger][data-filled] > svg {
  mask: radial-gradient(circle at var(--cart-notch, 1.1875rem) .0625rem, transparent .59375rem, black .625rem);
}
[data-slot=cart-popover-trigger][data-filled=many] { --cart-notch: .875rem; }
@media (prefers-reduced-motion: reduce) {
  [data-slot=cart-popover-panel], [data-slot=cart-popover-panel]::backdrop { transition: none; }
  [data-slot=cart-popover-panel]:is(:popover-open, [open])::backdrop { animation: none; }
}
`

const PATHS = {
  cart: "M9 21a1 1 0 1 1-2 0 1 1 0 0 1 2 0M20 21a1 1 0 1 1-2 0 1 1 0 0 1 2 0M2.05 2.05h2l2.66 12.42a2 2 0 0 0 2 1.58h9.78a2 2 0 0 0 1.95-1.57l1.65-7.43H5.12",
  trash:
    "M3 6h18M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M10 11v6M14 11v6",
  close: "M18 6 6 18M6 6l12 12",
  minus: "M5 12h14",
  plus: "M5 12h14M12 5v14",
}

function Icon({
  name,
  className,
}: {
  name: keyof typeof PATHS
  className?: string
}) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={cn("size-4", className)}
    >
      <path d={PATHS[name]} />
    </svg>
  )
}

/** Small square button of the panel. On a phone it grows to 2.75rem */
function IconButton({
  icon,
  className,
  ...props
}: React.ComponentProps<typeof Button> & { icon: keyof typeof PATHS }) {
  return (
    <Button
      type="button"
      variant="ghost"
      size="icon"
      className={cn(
        "size-7 text-muted-foreground focus-visible:z-10 aria-disabled:cursor-not-allowed aria-disabled:opacity-40 aria-disabled:hover:bg-transparent aria-disabled:hover:text-muted-foreground max-sm:size-11",
        className,
      )}
      {...props}
    >
      <Icon name={icon} className="size-3.5 max-sm:size-4" />
    </Button>
  )
}

// The frame of the stepper is a part of its height, and its corners are nested
const step =
  "h-6.5 rounded-[calc(var(--radius)-0.1875rem)] max-sm:h-10.5 max-sm:w-11"

export function CartPopover(props: CartPopoverProps) {
  const { checkoutHref, cartHref, className } = props
  const link = props.renderLink ?? ((rest) => <a {...rest} />)
  const cart = useCartPopover(props)
  const { lines, text, money } = cart
  const hasPictures = lines.some((item) => item.image)

  return (
    <div
      data-slot="cart-popover"
      className={cn("inline-flex size-10 shrink-0", className)}
    >
      <style href="gooseui-cart-popover" precedence="default">
        {STYLES}
      </style>

      <Button
        {...cart.triggerProps}
        data-slot="cart-popover-trigger"
        data-filled={cart.count > 99 ? "many" : cart.count > 0 || undefined}
        variant="ghost"
        size="icon"
        // The panel is anchored to the button: with the scale of Button it would shift too
        className="relative size-full [direction:ltr] hover:scale-100 active:scale-100 aria-expanded:bg-accent aria-expanded:text-accent-foreground"
      >
        <Icon name="cart" className="size-5" />
        <BadgeCount
          ref={cart.badge}
          count={cart.count}
          aria-hidden="true"
          data-empty={cart.count === 0 || undefined}
          className={cn(
            "absolute bottom-[calc(50%+0.0625rem)] block h-4 min-w-4 content-center bg-[color-mix(in_oklab,var(--primary)_78%,black)] px-0.75 text-center text-[0.625rem] leading-4 tracking-normal text-primary-foreground ring-0 [text-box:trim-both_cap_alphabetic] transition-[opacity,scale] data-empty:scale-50 data-empty:opacity-0 motion-reduce:transition-none dark:bg-primary",
            // 99+ is wider than half of the button and must not stick out of it
            cart.count > 99 ? "end-0" : "start-[calc(50%+0.0625rem)]",
          )}
        />
      </Button>

      <dialog
        {...cart.panelProps}
        data-slot="cart-popover-panel"
        className="flex-col overflow-hidden rounded-lg border bg-popover p-0 text-start text-sm leading-normal font-normal tracking-normal whitespace-normal text-popover-foreground normal-case shadow-lg outline-none open:flex"
      >
        <div className="flex h-13 shrink-0 items-center justify-between px-4 max-sm:h-15">
          <div className="flex items-baseline gap-2">
            <h2 id={cart.titleId} className="text-base font-semibold">
              {text.title}
            </h2>
            {lines.length > 0 && (
              <span className="text-muted-foreground">{cart.countText}</span>
            )}
          </div>
          <IconButton
            icon="close"
            aria-label={text.close}
            onClick={cart.close}
            className="-me-3.5 rounded-full sm:hidden"
          />
        </div>

        {lines.length > 0 ? (
          <>
            <ul
              data-slot="cart-popover-lines"
              className="min-h-0 flex-auto divide-y overflow-y-auto overscroll-contain border-t px-4 [scrollbar-width:thin]"
            >
              {lines.map((item) => (
                <li
                  key={item.id}
                  data-cart-line={item.id}
                  className="relative flex gap-3 py-4"
                >
                  {hasPictures && (
                    <div className="grid size-18 shrink-0 place-items-center overflow-hidden rounded-md bg-muted text-muted-foreground max-sm:size-22 [&>img]:size-full [&>img]:object-cover">
                      {typeof item.image === "string" ? (
                        <img
                          src={item.image}
                          alt=""
                          loading="lazy"
                          decoding="async"
                        />
                      ) : (
                        (item.image ?? <Icon name="cart" className="size-5" />)
                      )}
                    </div>
                  )}
                  <div className="flex min-w-0 flex-1 flex-col">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0 leading-5 font-medium wrap-anywhere">
                        {item.href
                          ? link({
                              href: item.href,
                              // The picture belongs to the link too, without a second tab stop
                              className: cn(
                                "cursor-pointer rounded-xs underline-offset-4 outline-none hover:underline focus-visible:ring-[3px] focus-visible:ring-ring/50",
                                item.image &&
                                  "after:absolute after:start-0 after:top-4 after:size-18 after:rounded-md max-sm:after:size-22",
                              ),
                              children: item.title,
                            })
                          : item.title}
                      </div>
                      {cart.canRemove && (
                        <IconButton
                          icon="trash"
                          data-cart-remove=""
                          aria-label={fill(text.remove, { title: item.title })}
                          onClick={() => cart.remove(item)}
                          className="-my-1 -me-1.75 max-sm:-my-3 max-sm:-me-3.5"
                        />
                      )}
                    </div>
                    {item.note && (
                      <div className="text-xs leading-4.5 text-muted-foreground">
                        {item.note}
                      </div>
                    )}
                    <div className="mt-auto flex min-h-7 flex-wrap items-center gap-x-3 gap-y-1 pt-1.5">
                      {item.max === 1 ? null : cart.canChange ? (
                        <div className="flex items-center rounded-md border">
                          <IconButton
                            icon="minus"
                            className={step}
                            aria-label={fill(text.decrease, {
                              title: item.title,
                            })}
                            aria-disabled={item.quantity <= 1 || undefined}
                            onClick={() => cart.change(item, item.quantity - 1)}
                          />
                          <span className="min-w-7 text-center text-[0.8125rem] tabular-nums max-sm:min-w-8 max-sm:text-sm">
                            {item.quantity}
                          </span>
                          <IconButton
                            icon="plus"
                            className={step}
                            aria-label={fill(text.increase, {
                              title: item.title,
                            })}
                            aria-disabled={
                              (item.max !== undefined &&
                                item.quantity >= item.max) ||
                              undefined
                            }
                            onClick={() => cart.change(item, item.quantity + 1)}
                          />
                        </div>
                      ) : (
                        <span className="text-muted-foreground tabular-nums">
                          × {item.quantity}
                        </span>
                      )}
                      {/* Browsers write some currencies differently than Node */}
                      <span
                        suppressHydrationWarning
                        className="ms-auto font-medium tabular-nums"
                      >
                        {money.line(item)}
                      </span>
                    </div>
                  </div>
                </li>
              ))}
            </ul>

            <div className="flex shrink-0 flex-col border-t p-4 max-sm:pb-[max(1rem,env(safe-area-inset-bottom))]">
              <div className="mb-3 flex items-baseline justify-between">
                <span className="text-muted-foreground">{text.subtotal}</span>
                <span
                  suppressHydrationWarning
                  className="text-base font-semibold tabular-nums"
                >
                  {money.subtotal}
                </span>
              </div>
              {link({
                href: checkoutHref,
                className: cn(
                  buttonVariants({ size: "lg" }),
                  "w-full max-sm:h-12",
                ),
                children: text.checkout,
              })}
              {cartHref &&
                link({
                  href: cartHref,
                  className: cn(
                    buttonVariants({ variant: "ghost" }),
                    "mt-1 -mb-2 w-full text-muted-foreground max-sm:h-11",
                  ),
                  children: text.viewCart,
                })}
            </div>
          </>
        ) : (
          <div
            data-cart-empty=""
            className="flex flex-auto flex-col items-center border-t px-6 pt-10 pb-12 text-center text-balance"
          >
            <span className="mb-4 grid size-12 place-items-center rounded-full bg-muted text-muted-foreground">
              <Icon name="cart" className="size-5" />
            </span>
            <p className="font-medium">{text.emptyTitle}</p>
            <p className="mt-1 text-muted-foreground">{text.emptyText}</p>
          </div>
        )}

        <span role="status" className="sr-only">
          {cart.status}
        </span>
      </dialog>
    </div>
  )
}
