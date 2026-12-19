import type { ComponentProps, CSSProperties } from "react"
import styles from "./masonry-grid.module.css"

export type MasonryGridProps = ComponentProps<"div"> & {
  /** Narrowest a column may get, in px. Columns stretch to fill the row */
  minColumnWidth?: number
  /** Space between items. Number is px, string is any CSS length */
  gap?: number | string
  /**
   * `"auto"` uses CSS Grid Lanes where supported and multi-column layout elsewhere.
   * `"columns"` always uses the multi-column layout.
   */
  layout?: "auto" | "columns"
  /** Rendered element, e.g. `"ul"` with `MasonryItem as="li"` */
  as?: "div" | "ul" | "ol" | "section"
}

export type MasonryItemProps = ComponentProps<"div"> & {
  as?: "div" | "li" | "article" | "figure"
}

const cx = (...names: (string | undefined)[]) => names.filter(Boolean).join(" ")

/**
 * Pinterest-style layout for items of different heights. Server component, no JavaScript.
 *
 * Uses CSS Grid Lanes (`display: grid-lanes`) where available. Elsewhere it
 * falls back to CSS multi-column layout, which orders items top to bottom per
 * column instead of left to right.
 */
export function MasonryGrid({
  minColumnWidth = 240,
  gap = 16,
  layout = "auto",
  as = "div",
  className,
  style,
  ...props
}: MasonryGridProps) {
  const Comp = as as "div"
  return (
    <Comp
      data-slot="masonry-grid"
      data-mode={layout}
      className={cx(styles.grid, className)}
      style={
        {
          "--masonry-min": `${minColumnWidth}px`,
          "--masonry-gap": typeof gap === "number" ? `${gap}px` : gap,
          ...style,
        } as CSSProperties
      }
      {...props}
    />
  )
}

/** One cell of a `MasonryGrid`. Any direct child works; this adds the slot and block display */
export function MasonryItem({
  as = "div",
  className,
  ...props
}: MasonryItemProps) {
  const Comp = as as "div"
  return (
    <Comp
      data-slot="masonry-item"
      className={cx(styles.item, className)}
      {...props}
    />
  )
}
