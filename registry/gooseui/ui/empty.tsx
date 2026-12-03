import { cva, type VariantProps } from "class-variance-authority"
import type * as React from "react"
import { cn } from "@/lib/utils"
import {
  AnimatedIcon,
  type AnimatedIconName,
  type AnimatedIconProps,
} from "@/registry/gooseui/ui/animated-icon"

/**
 * Empty state: an icon, a title, a description and actions. Server component,
 * plain markup, no JavaScript. EmptyIcon adds animated line icons from
 * AnimatedIcon whose parts move on pure CSS. The Empty root is an icon
 * trigger (data-icon-trigger), so animate="hover" plays while the pointer is
 * over the whole block or focus is inside it.
 *
 * Compose it from the parts: Empty, EmptyHeader, EmptyMedia, EmptyTitle,
 * EmptyDescription and EmptyContent (the actions). Nothing is required, use
 * only the parts you need.
 */

function Empty({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="empty"
      data-icon-trigger=""
      className={cn(
        "flex min-w-0 flex-1 flex-col items-center justify-center gap-6 text-balance rounded-lg border-dashed p-6 text-center md:p-12",
        className,
      )}
      {...props}
    />
  )
}

function EmptyHeader({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="empty-header"
      className={cn(
        "flex max-w-sm flex-col items-center gap-2 text-center",
        className,
      )}
      {...props}
    />
  )
}

const emptyMediaVariants = cva(
  "mb-2 flex shrink-0 items-center justify-center [&_svg]:pointer-events-none [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        default: "bg-transparent",
        icon: "size-10 rounded-lg bg-muted text-foreground [&_svg:not([class*='size-'])]:size-6",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  },
)

export type EmptyMediaProps = React.ComponentProps<"div"> &
  VariantProps<typeof emptyMediaVariants>

function EmptyMedia({
  className,
  variant = "default",
  ...props
}: EmptyMediaProps) {
  return (
    <div
      data-slot="empty-icon"
      data-variant={variant}
      className={cn(emptyMediaVariants({ variant }), className)}
      {...props}
    />
  )
}

function EmptyTitle({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="empty-title"
      className={cn("text-lg font-medium tracking-tight", className)}
      {...props}
    />
  )
}

function EmptyDescription({ className, ...props }: React.ComponentProps<"p">) {
  return (
    <p
      data-slot="empty-description"
      className={cn(
        "text-muted-foreground text-sm/relaxed [&>a]:underline [&>a]:underline-offset-4 [&>a:hover]:text-primary",
        className,
      )}
      {...props}
    />
  )
}

function EmptyContent({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="empty-content"
      className={cn(
        "flex w-full max-w-sm min-w-0 flex-col items-center gap-4 text-balance text-sm",
        className,
      )}
      {...props}
    />
  )
}

// Empty-state icons come from AnimatedIcon: any of its names works, these six
// are picked for common empty states. "offline" stays as an alias of wifi-off.
const EMPTY_ICONS = {
  folder: "folder",
  search: "search",
  inbox: "inbox",
  file: "file",
  offline: "wifi-off",
  bell: "bell",
} satisfies Record<string, AnimatedIconName>

export type EmptyIconName = keyof typeof EMPTY_ICONS

/** Icons picked for common empty states, in display order. Any AnimatedIcon name works too. */
const emptyIconNames = Object.keys(EMPTY_ICONS) as EmptyIconName[]

export type EmptyIconProps = Omit<
  AnimatedIconProps,
  "name" | "active" | "loop"
> & {
  /** Which icon to draw: one of emptyIconNames or any AnimatedIcon name ("offline" is wifi-off) */
  name: EmptyIconName | AnimatedIconName
  /** "loop" plays all the time, "hover" plays while the pointer is over the Empty (or focus is inside it), "none" keeps the rest pose */
  animate?: "loop" | "hover" | "none"
}

/**
 * Animated line icon for EmptyMedia, a thin wrapper over AnimatedIcon. Parts
 * of the icon move (a folder opens, a letter drops into the tray), CSS
 * only. Decorative by default.
 */
function EmptyIcon({ name, animate = "loop", ...props }: EmptyIconProps) {
  return (
    <AnimatedIcon
      name={name === "offline" ? "wifi-off" : name}
      loop={animate !== "none"}
      active={
        animate === "loop" ? true : animate === "none" ? false : undefined
      }
      data-slot="empty-animated-icon"
      data-icon={name}
      data-animate={animate}
      {...props}
    />
  )
}

export {
  Empty,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
  EmptyDescription,
  EmptyContent,
  EmptyIcon,
  emptyIconNames,
}
