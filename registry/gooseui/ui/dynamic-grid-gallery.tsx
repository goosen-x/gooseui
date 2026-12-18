import type * as React from "react"
import { cn } from "@/lib/utils"

export type DynamicGridGalleryItem = {
  src: string
  alt: string
  title?: string
  href?: string
}
export type DynamicGridGalleryProps = React.ComponentProps<"div"> & {
  items: DynamicGridGalleryItem[]
  /** One row expands tiles horizontally. Two rows expand both grid tracks. */
  rows?: 1 | 2
  /** Expansion ratio, clamped between 1 and 3. */
  expand?: number
  /** Transition duration in milliseconds. Use 0 for instant expansion. */
  duration?: number
  /** CSS timing function for expanding and collapsing. */
  easing?: string
}

const GALLERY = '[data-slot="dynamic-grid-gallery"]'
const GRID = `${GALLERY}[data-rows="2"]`
const ROW = `${GALLERY}[data-rows="1"]`
const TIMING = "var(--gallery-duration) var(--gallery-easing)"

const STYLES = `
${GALLERY} { gap: .5rem; }
${GALLERY} > [data-cell] {
  display: flex; flex-direction: column; min-width: 0; min-height: 0; overflow: hidden;
  border-radius: .75rem; background: var(--muted); outline-offset: .2rem;
}
${GALLERY} > [data-cell]:focus-visible { outline: .15rem solid var(--ring); }
${GALLERY} [data-gallery-image] { flex: 1 1 0; min-height: 0; overflow: hidden; }
${GALLERY} img { display: block; width: 100%; height: 100%; object-fit: cover; }

${ROW} { display: flex; block-size: clamp(9rem, 27vw, 17rem); }
${ROW} > [data-cell] { flex: 1 1 0; transition: flex-grow ${TIMING}; }
${ROW} > [data-cell]:focus-visible { flex-grow: var(--gallery-grow); }
@media (hover: hover) and (pointer: fine) {
  ${ROW}:not(:has(> [data-cell]:focus-visible)) > [data-cell]:hover {
    flex-grow: var(--gallery-grow);
  }
}

${GRID} {
  display: grid; aspect-ratio: 3 / 2;
  grid-template-columns: minmax(0, 1fr) minmax(0, 1fr) minmax(0, 1fr);
  grid-template-rows: minmax(0, 1fr) minmax(0, 1fr);
  transition: grid-template-columns ${TIMING}, grid-template-rows ${TIMING};
}
${GRID} img { transition: scale ${TIMING}; }
${GRID} > [data-cell]:is(:hover, :focus-visible) img { scale: 1.035; }
${Array.from({ length: 6 }, (_, index) => {
  const columns = Array.from({ length: 3 }, (_, col) =>
    col === index % 3 ? "minmax(0,var(--gallery-expanded))" : "minmax(0,1fr)",
  ).join(" ")
  const rows =
    index < 3
      ? "minmax(0,var(--gallery-expanded)) minmax(0,1fr)"
      : "minmax(0,1fr) minmax(0,var(--gallery-expanded))"
  const tracks = `grid-template-columns: ${columns}; grid-template-rows: ${rows};`
  return `${GRID}:has(> [data-cell="${index}"]:focus-visible) { ${tracks} }
@media (hover: hover) and (pointer: fine) {
  ${GRID}:not(:has(> [data-cell]:focus-visible)):has(> [data-cell="${index}"]:hover) { ${tracks} }
}`
}).join("\n")}
@media (max-width: 36rem) {
  ${GALLERY} { gap: .375rem; }
  ${GRID} { aspect-ratio: 1; }
}
@media (prefers-reduced-motion: reduce) {
  ${ROW} > [data-cell], ${GRID}, ${GRID} img { transition: none; }
  ${GRID} > [data-cell]:is(:hover, :focus-visible) img { scale: 1; }
}
`

/** An expanding photo gallery that works before hydration. */
export function DynamicGridGallery({
  items,
  rows = 2,
  expand,
  duration = 450,
  easing = "ease",
  className,
  style,
  ...props
}: DynamicGridGalleryProps) {
  const defaultExpand = rows === 1 ? 3 : 1.95
  const ratio =
    expand !== undefined && Number.isFinite(expand)
      ? Math.min(3, Math.max(1, expand))
      : defaultExpand
  return (
    <>
      <style href="gooseui-dynamic-grid-gallery" precedence="default">
        {STYLES}
      </style>
      <div
        role="group"
        {...props}
        data-slot="dynamic-grid-gallery"
        data-rows={rows === 1 ? 1 : 2}
        className={cn("w-full min-w-0", className)}
        style={
          {
            "--gallery-expanded": `${ratio}fr`,
            "--gallery-grow": ratio,
            "--gallery-duration": `${Number.isFinite(duration) ? Math.max(0, duration) : 450}ms`,
            "--gallery-easing": easing,
            ...style,
          } as React.CSSProperties
        }
      >
        {items.slice(0, 6).map((item, index) => {
          const content = (
            <>
              <div data-gallery-image="">
                <img
                  src={item.src}
                  alt={item.title === item.alt ? "" : item.alt}
                  loading="lazy"
                  decoding="async"
                />
              </div>
              {item.title && (
                <span className="shrink-0 truncate px-3 py-2 text-xs font-medium text-foreground">
                  {item.title}
                </span>
              )}
            </>
          )
          return item.href ? (
            <a
              key={`${item.src}-${index}`}
              href={item.href}
              data-cell={index}
              className="cursor-pointer"
            >
              {content}
            </a>
          ) : (
            <figure
              key={`${item.src}-${index}`}
              data-cell={index}
              tabIndex={0}
              aria-label={item.alt}
            >
              {content}
            </figure>
          )
        })}
      </div>
    </>
  )
}
