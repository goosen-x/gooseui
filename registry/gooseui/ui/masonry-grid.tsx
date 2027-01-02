import type { ComponentProps, CSSProperties } from "react"
import { cn } from "@/lib/utils"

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

const STYLES = `@layer components {
.gooseui-masonry {
  padding: 0;
  list-style: none;
  column-gap: var(--masonry-gap);
}
.gooseui-masonry:is([data-mode="columns"], [data-mode="auto"]) {
  columns: var(--masonry-min);
}
.gooseui-masonry:is([data-mode="columns"], [data-mode="auto"]) > * {
  break-inside: avoid;
  margin-block-end: var(--masonry-gap);
}
.gooseui-masonry:is([data-mode="grid"], [data-mode="masonry"], [data-mode="staggered"]) {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(min(var(--masonry-min), 100%), 1fr));
  row-gap: var(--masonry-gap);
}
.gooseui-masonry[data-mode="masonry"] {
  align-items: start;
}
.gooseui-masonry[data-mode="masonry"][data-packed] {
  grid-auto-rows: 0.125rem;
  row-gap: 0;
}
.gooseui-masonry[data-packed] > * {
  grid-row-end: span var(--masonry-span, 1);
}
.gooseui-masonry[data-mode="staggered"] {
  container: goose-stagger / inline-size;
  grid-template-columns: repeat(6, minmax(0, 1fr));
}
.gooseui-masonry[data-mode="staggered"] > * {
  grid-column: span 6;
}
@container goose-stagger (36rem <= width < 58rem) {
  .gooseui-masonry[data-mode="staggered"] > * {
    grid-column: span 3;
  }
  .gooseui-masonry[data-mode="staggered"]:has(> :nth-child(3)) > :nth-child(even) {
    --offset: var(--masonry-offset, 2rem);
    margin-block: var(--offset) calc(-1 * var(--offset));
  }
  .gooseui-masonry[data-mode="staggered"]:has(> :nth-child(3)) > :nth-child(even):nth-last-child(-n + 2) {
    margin-block-end: 0;
  }
}
@container goose-stagger (width >= 58rem) {
  .gooseui-masonry[data-mode="staggered"] > * {
    grid-column: span 2;
  }
  .gooseui-masonry[data-mode="staggered"]:has(> :nth-child(3)) > :nth-child(3n + 2) {
    --offset: var(--masonry-offset, 3.5rem);
    margin-block: var(--offset) calc(-1 * var(--offset));
  }
  .gooseui-masonry[data-mode="staggered"]:has(> :nth-child(3)) > :nth-child(3n + 2):nth-last-child(-n + 3) {
    margin-block-end: 0;
  }
}
@supports (display: grid-lanes) {
  .gooseui-masonry:is([data-mode="auto"], [data-mode="masonry"]) {
    display: grid-lanes;
    columns: auto;
    grid-template-columns: repeat(auto-fill, minmax(min(var(--masonry-min), 100%), 1fr));
    gap: var(--masonry-gap);
    flow-tolerance: var(--masonry-tolerance, 1em);
    fit-tolerance: var(--masonry-tolerance, 1em);
  }
  .gooseui-masonry[data-mode="auto"] > * {
    margin-block-end: 0;
  }
}
}`

/** Responsive server-rendered layout. Only the optional masonryRef runs in the browser. */
export function MasonryGrid({
  minColumnWidth = 240,
  gap = 16,
  layout = "auto",
  as = "div",
  className,
  style,
  children,
  ...props
}: MasonryGridProps) {
  const Comp = as as "div"

  return (
    <Comp
      data-slot="masonry-grid"
      data-mode={layout}
      className={cn("gooseui-masonry", className)}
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
    >
      <style href="gooseui-masonry-grid" precedence="default">
        {STYLES}
      </style>
      {children}
    </Comp>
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
      className={cn("block w-full min-w-0", className)}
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
