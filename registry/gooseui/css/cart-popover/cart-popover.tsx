"use client"

import type * as React from "react"
import {
  type CartPopoverProps,
  fill,
  useCartPopover,
} from "@/registry/gooseui/lib/cart-popover"
import styles from "./cart-popover.module.css"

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

const PATHS = {
  cart: "M9 21a1 1 0 1 1-2 0 1 1 0 0 1 2 0M20 21a1 1 0 1 1-2 0 1 1 0 0 1 2 0M2.05 2.05h2l2.66 12.42a2 2 0 0 0 2 1.58h9.78a2 2 0 0 0 1.95-1.57l1.65-7.43H5.12",
  trash:
    "M3 6h18M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M10 11v6M14 11v6",
  close: "M18 6 6 18M6 6l12 12",
  minus: "M5 12h14",
  plus: "M5 12h14M12 5v14",
}

function Icon({ name }: { name: keyof typeof PATHS }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={styles.icon}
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
}: React.ComponentProps<"button"> & { icon: keyof typeof PATHS }) {
  return (
    <button
      type="button"
      className={[styles.square, className].filter(Boolean).join(" ")}
      {...props}
    >
      <Icon name={icon} />
    </button>
  )
}

export function CartPopover(props: CartPopoverProps) {
  const { checkoutHref, cartHref, className } = props
  const link = props.renderLink ?? ((rest) => <a {...rest} />)
  const cart = useCartPopover(props)
  const { lines, text, money } = cart
  const hasPictures = lines.some((item) => item.image)

  return (
    <div
      data-slot="cart-popover"
      className={[styles.root, className].filter(Boolean).join(" ")}
    >
      <button
        {...cart.triggerProps}
        data-slot="cart-popover-trigger"
        className={styles.trigger}
      >
        <Icon name="cart" />
        <span
          ref={cart.badge}
          aria-hidden="true"
          data-empty={cart.count === 0 || undefined}
          data-many={cart.count > 99 || undefined}
          className={styles.badge}
        >
          {cart.count > 99 ? "99+" : cart.count}
        </span>
      </button>

      <dialog
        {...cart.panelProps}
        data-slot="cart-popover-panel"
        className={styles.panel}
      >
        <div className={styles.header}>
          <div className={styles.heading}>
            <h2 id={cart.titleId} className={styles.title}>
              {text.title}
            </h2>
            {lines.length > 0 && (
              <span className={styles.count}>{cart.countText}</span>
            )}
          </div>
          <IconButton
            icon="close"
            aria-label={text.close}
            onClick={cart.close}
            className={styles.close}
          />
        </div>

        {lines.length > 0 ? (
          <>
            <ul className={styles.lines}>
              {lines.map((item) => (
                <li
                  key={item.id}
                  data-cart-line={item.id}
                  className={styles.line}
                >
                  {hasPictures && (
                    <div className={styles.picture}>
                      {typeof item.image === "string" ? (
                        <img
                          src={item.image}
                          alt=""
                          loading="lazy"
                          decoding="async"
                        />
                      ) : (
                        (item.image ?? <Icon name="cart" />)
                      )}
                    </div>
                  )}
                  <div className={styles.info}>
                    <div className={styles.name}>
                      <div className={styles.itemTitle}>
                        {item.href
                          ? link({
                              href: item.href,
                              className: item.image
                                ? `${styles.link} ${styles.linkPicture}`
                                : styles.link,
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
                          className={styles.remove}
                        />
                      )}
                    </div>
                    {item.note && (
                      <div className={styles.note}>{item.note}</div>
                    )}
                    <div className={styles.bottom}>
                      {item.max === 1 ? null : cart.canChange ? (
                        <div className={styles.stepper}>
                          <IconButton
                            icon="minus"
                            aria-label={fill(text.decrease, {
                              title: item.title,
                            })}
                            aria-disabled={item.quantity <= 1 || undefined}
                            onClick={() => cart.change(item, item.quantity - 1)}
                          />
                          <span className={styles.quantity}>
                            {item.quantity}
                          </span>
                          <IconButton
                            icon="plus"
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
                        <span className={styles.times}>× {item.quantity}</span>
                      )}
                      {/* Browsers write some currencies differently than Node */}
                      <span suppressHydrationWarning className={styles.price}>
                        {money.line(item)}
                      </span>
                    </div>
                  </div>
                </li>
              ))}
            </ul>

            <div className={styles.footer}>
              <div className={styles.sum}>
                <span className={styles.sumLabel}>{text.subtotal}</span>
                <span suppressHydrationWarning className={styles.sumValue}>
                  {money.subtotal}
                </span>
              </div>
              {link({
                href: checkoutHref,
                className: `${styles.button} ${styles.buttonPrimary}`,
                children: text.checkout,
              })}
              {cartHref &&
                link({
                  href: cartHref,
                  className: `${styles.button} ${styles.buttonGhost}`,
                  children: text.viewCart,
                })}
            </div>
          </>
        ) : (
          <div data-cart-empty="" className={styles.empty}>
            <span className={styles.emptyIcon}>
              <Icon name="cart" />
            </span>
            <p className={styles.emptyTitle}>{text.emptyTitle}</p>
            <p className={styles.emptyText}>{text.emptyText}</p>
          </div>
        )}

        <span role="status" className={styles.status}>
          {cart.status}
        </span>
      </dialog>
    </div>
  )
}
