import type * as React from "react"
import {
  AnimatedIcon,
  type AnimatedIconName,
  type AnimatedIconProps,
} from "./animated-icon"
import styles from "./empty.module.css"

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
      className={[styles.root, className].filter(Boolean).join(" ")}
      {...props}
    />
  )
}

function EmptyHeader({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="empty-header"
      className={[styles.header, className].filter(Boolean).join(" ")}
      {...props}
    />
  )
}

export type EmptyMediaProps = React.ComponentProps<"div"> & {
  variant?: "default" | "icon" | null
}

function EmptyMedia({
  className,
  variant = "default",
  ...props
}: EmptyMediaProps) {
  return (
    <div
      data-slot="empty-icon"
      data-variant={variant}
      className={[styles.media, className].filter(Boolean).join(" ")}
      {...props}
    />
  )
}

function EmptyTitle({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="empty-title"
      className={[styles.title, className].filter(Boolean).join(" ")}
      {...props}
    />
  )
}

function EmptyDescription({ className, ...props }: React.ComponentProps<"p">) {
  return (
    <p
      data-slot="empty-description"
      className={[styles.description, className].filter(Boolean).join(" ")}
      {...props}
    />
  )
}

function EmptyContent({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="empty-content"
      className={[styles.content, className].filter(Boolean).join(" ")}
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
