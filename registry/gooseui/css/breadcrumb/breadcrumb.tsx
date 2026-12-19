import { ChevronRight, MoreHorizontal } from "lucide-react"
import type * as React from "react"
import styles from "./breadcrumb.module.css"

type BreadcrumbSeparatorType = "chevron" | "slash" | "dot" | "arrow"
type BreadcrumbVariant = "default" | "pill"

// Separators are drawn by ::before between items (a mask of an inline SVG, so
// they follow the text colour). An explicit <BreadcrumbSeparator /> still
// works: the item that follows it gets no ::before, so nothing is doubled.
// The list is a horizontal scroller with edge fades driven by its own scroll
// position; without animation-timeline support the fades are not applied.

const cx = (...names: (string | undefined)[]) => names.filter(Boolean).join(" ")

interface BreadcrumbStyleProps {
  /** Glyph drawn between items. Not needed with an explicit BreadcrumbSeparator. */
  separator?: BreadcrumbSeparatorType
  /** "pill" turns items into rounded pills; the current page gets a muted fill. */
  variant?: BreadcrumbVariant
}

function Breadcrumb({
  separator,
  variant,
  className,
  ...props
}: React.ComponentProps<"nav"> & BreadcrumbStyleProps) {
  return (
    <nav
      aria-label="breadcrumb"
      data-slot="breadcrumb"
      data-separator={separator}
      data-variant={variant}
      className={cx(styles.breadcrumb, className)}
      {...props}
    />
  )
}

// <BreadcrumbList variant> overrides <Breadcrumb variant>.
function BreadcrumbList({
  separator,
  variant,
  className,
  ...props
}: React.ComponentProps<"ol"> & BreadcrumbStyleProps) {
  return (
    <ol
      data-slot="breadcrumb-list"
      data-separator={separator}
      data-variant={variant}
      className={cx(styles.list, className)}
      {...props}
    />
  )
}

function BreadcrumbItem({ className, ...props }: React.ComponentProps<"li">) {
  return (
    <li
      data-slot="breadcrumb-item"
      className={cx(styles.item, className)}
      {...props}
    />
  )
}

function BreadcrumbLink({ className, ...props }: React.ComponentProps<"a">) {
  return (
    <a
      data-slot="breadcrumb-link"
      className={cx(styles.link, className)}
      {...props}
    />
  )
}

function BreadcrumbPage({ className, ...props }: React.ComponentProps<"span">) {
  return (
    <span
      data-slot="breadcrumb-page"
      role="link"
      aria-disabled="true"
      aria-current="page"
      className={cx(styles.page, className)}
      {...props}
    />
  )
}

function BreadcrumbSeparator({
  children,
  className,
  ...props
}: React.ComponentProps<"li">) {
  return (
    <li
      data-slot="breadcrumb-separator"
      aria-hidden="true"
      className={cx(styles.separator, className)}
      {...props}
    >
      {children ?? <ChevronRight />}
    </li>
  )
}

function BreadcrumbEllipsis({
  className,
  ...props
}: React.ComponentProps<"span">) {
  return (
    <span
      data-slot="breadcrumb-ellipsis"
      role="presentation"
      aria-hidden="true"
      className={cx(styles.ellipsis, className)}
      {...props}
    >
      <MoreHorizontal />
      <span className={styles.srOnly}>More</span>
    </span>
  )
}

export type { BreadcrumbSeparatorType, BreadcrumbVariant }
export {
  Breadcrumb,
  BreadcrumbList,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbPage,
  BreadcrumbSeparator,
  BreadcrumbEllipsis,
}
