import type * as React from "react"
import styles from "./item.module.css"

/**
 * List row: media, title, description, actions. Server component, no JavaScript.
 *
 * With `href` the whole row is one <a> (hover and focus styles included), so
 * keep buttons and other links out of such an Item. Without `href` it is a
 * plain <div> and ItemActions can hold buttons.
 */

type ItemVariant = "default" | "outline" | "muted"
type ItemSize = "default" | "sm"
type MediaVariant = "default" | "icon" | "image"

const cx = (...names: (string | false | null | undefined)[]) =>
  names.filter(Boolean).join(" ")

/** Class names of the row look, for other elements. */
function itemVariants({
  variant,
  size,
  className,
}: {
  variant?: ItemVariant | null
  size?: ItemSize | null
  className?: string
} = {}) {
  return cx(
    styles.item,
    variant === "outline" && styles.outline,
    variant === "muted" && styles.muted,
    size === "sm" && styles.sm,
    className,
  )
}

export type ItemProps = Omit<React.ComponentProps<"div">, "href"> & {
  variant?: ItemVariant | null
  size?: ItemSize | null
  /** Makes the row a link */
  href?: string
  /** Passed to the <a> when href is set */
  target?: React.HTMLAttributeAnchorTarget
  /** Passed to the <a> when href is set */
  rel?: string
}

function Item({
  className,
  variant,
  size,
  href,
  target,
  rel,
  ...props
}: ItemProps) {
  const classes = itemVariants({ variant, size, className })
  if (href != null) {
    return (
      <a
        data-slot="item"
        data-variant={variant ?? "default"}
        data-size={size ?? "default"}
        href={href}
        target={target}
        rel={rel ?? (target === "_blank" ? "noopener noreferrer" : undefined)}
        className={classes}
        {...(props as React.ComponentProps<"a">)}
      />
    )
  }
  return (
    <div
      data-slot="item"
      data-variant={variant ?? "default"}
      data-size={size ?? "default"}
      className={classes}
      {...props}
    />
  )
}

function ItemGroup({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      role="list"
      data-slot="item-group"
      className={cx(styles.group, className)}
      {...props}
    />
  )
}

function ItemMedia({
  className,
  variant,
  ...props
}: React.ComponentProps<"div"> & { variant?: MediaVariant | null }) {
  return (
    <div
      data-slot="item-media"
      data-variant={variant ?? "default"}
      className={cx(styles.media, className)}
      {...props}
    />
  )
}

function ItemContent({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="item-content"
      className={cx(styles.content, className)}
      {...props}
    />
  )
}

function ItemTitle({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="item-title"
      className={cx(styles.title, className)}
      {...props}
    />
  )
}

function ItemDescription({ className, ...props }: React.ComponentProps<"p">) {
  return (
    <p
      data-slot="item-description"
      className={cx(styles.description, className)}
      {...props}
    />
  )
}

function ItemActions({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="item-actions"
      className={cx(styles.actions, className)}
      {...props}
    />
  )
}

export {
  Item,
  ItemGroup,
  ItemMedia,
  ItemContent,
  ItemTitle,
  ItemDescription,
  ItemActions,
  itemVariants,
}
