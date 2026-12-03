import { cva, type VariantProps } from "class-variance-authority"
import type * as React from "react"
import { cn } from "@/lib/utils"

/**
 * List row: media, title, description, actions. Server component, no JavaScript.
 *
 * With `href` the whole row is one <a> (hover and focus styles included), so
 * keep buttons and other links out of such an Item. Without `href` it is a
 * plain <div> and ItemActions can hold buttons.
 */

const itemVariants = cva(
  "group/item flex flex-wrap items-center gap-4 rounded-md border text-sm outline-none transition-colors duration-100 [&:is(a)]:cursor-pointer [&:is(a)]:hover:bg-accent/50 focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50",
  {
    variants: {
      variant: {
        default: "border-transparent",
        outline: "border-border",
        muted: "border-transparent bg-muted/50",
      },
      size: {
        default: "p-4",
        sm: "gap-2.5 px-4 py-3",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  },
)

export type ItemProps = Omit<React.ComponentProps<"div">, "href"> &
  VariantProps<typeof itemVariants> & {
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
  const classes = cn(itemVariants({ variant, size }), className)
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
      className={cn("group/item-group flex flex-col", className)}
      {...props}
    />
  )
}

const itemMediaVariants = cva(
  "flex shrink-0 items-center justify-center gap-2 [&_svg]:pointer-events-none",
  {
    variants: {
      variant: {
        default: "bg-transparent",
        icon: "size-8 rounded-sm border bg-muted [&_svg:not([class*='size-'])]:size-4",
        image:
          "size-10 overflow-hidden rounded-sm [&_img]:size-full [&_img]:object-cover",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  },
)

function ItemMedia({
  className,
  variant,
  ...props
}: React.ComponentProps<"div"> & VariantProps<typeof itemMediaVariants>) {
  return (
    <div
      data-slot="item-media"
      data-variant={variant ?? "default"}
      className={cn(itemMediaVariants({ variant }), className)}
      {...props}
    />
  )
}

function ItemContent({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="item-content"
      className={cn(
        "flex min-w-0 flex-1 flex-col gap-1 [&+[data-slot=item-content]]:flex-none",
        className,
      )}
      {...props}
    />
  )
}

function ItemTitle({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="item-title"
      className={cn(
        "flex w-fit items-center gap-2 text-sm leading-snug font-medium",
        className,
      )}
      {...props}
    />
  )
}

function ItemDescription({ className, ...props }: React.ComponentProps<"p">) {
  return (
    <p
      data-slot="item-description"
      className={cn(
        "line-clamp-2 text-sm leading-normal font-normal text-balance text-muted-foreground",
        className,
      )}
      {...props}
    />
  )
}

function ItemActions({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="item-actions"
      className={cn("flex shrink-0 items-center gap-2", className)}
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
