import type { ComponentProps, CSSProperties } from "react"
import styles from "./masonry-grid.module.css"

export type MasonryGridProps = ComponentProps<"div"> & {
  /** Minimum track width (number in px or CSS length). Staggered uses 1/2/3 columns. */
  minColumnWidth?: number | string
  /** Space between items. Number is px, string is any CSS length */
  gap?: number | string
  /**
   * `"auto"` uses CSS Grid Lanes where supported and multi-column layout elsewhere.
   * `"columns"` always uses multi-column layout. `"grid"` keeps aligned rows.
   * `"staggered"` offsets alternate columns. `"masonry"` preserves source order
   * with a grid fallback. Pass ref={masonryRef} to pack that fallback.
   */
  layout?: "auto" | "columns" | "masonry" | "grid" | "staggered"
  /** Rendered element, e.g. `"ul"` with `MasonryItem as="li"` */
  as?: "div" | "ul" | "ol" | "section"
}

export type MasonryItemProps = ComponentProps<"div"> & {
  as?: "div" | "li" | "article" | "figure"
}

const cx = (...names: (string | undefined)[]) => names.filter(Boolean).join(" ")

/** Responsive server-rendered layout. Only the optional masonryRef runs in the browser. */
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
          "--masonry-min":
            typeof minColumnWidth === "number"
              ? `${minColumnWidth}px`
              : minColumnWidth,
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

/**
 * Optional React 19 ref for layout="masonry" in client components.
 * Older engines start with an ordered grid. Pack natural-height children
 * into small row spans without moving DOM nodes or changing tab order.
 */
export function masonryRef(node: HTMLElement | null) {
  if (!node || CSS.supports("display", "grid-lanes") || !window.ResizeObserver)
    return

  const grid = node
  const items = new Set<HTMLElement>()
  function pack() {
    const style = getComputedStyle(grid)
    const unit = parseFloat(style.gridAutoRows)
    const gap = parseFloat(style.columnGap)
    if (!unit || !Number.isFinite(gap)) return
    const spans = Array.from(
      items,
      (item) =>
        [
          item,
          Math.ceil((item.getBoundingClientRect().height + gap) / unit),
        ] as const,
    )
    for (const [item, span] of spans) {
      item.style.setProperty("--masonry-span", String(Math.max(1, span)))
    }
  }

  const resize = new ResizeObserver(pack)
  function sync() {
    resize.disconnect()
    items.clear()
    if (grid.dataset.mode !== "masonry") {
      delete grid.dataset.packed
      return
    }
    grid.dataset.packed = ""
    resize.observe(grid)
    for (const child of grid.children) {
      if (!(child instanceof HTMLElement)) continue
      items.add(child)
      resize.observe(child)
    }
    pack()
  }
  const changes = new MutationObserver(sync)
  changes.observe(grid, { childList: true, attributeFilter: ["data-mode"] })
  sync()
  return () => {
    changes.disconnect()
    resize.disconnect()
    delete grid.dataset.packed
    for (const item of items) item.style.removeProperty("--masonry-span")
  }
}
