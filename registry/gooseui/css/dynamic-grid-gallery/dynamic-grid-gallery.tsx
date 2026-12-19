import type * as React from "react"
import styles from "./dynamic-grid-gallery.module.css"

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
    <div
      role="group"
      {...props}
      data-slot="dynamic-grid-gallery"
      data-rows={rows === 1 ? 1 : 2}
      className={[styles.root, className].filter(Boolean).join(" ")}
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
            {item.title && <span className={styles.title}>{item.title}</span>}
          </>
        )
        return item.href ? (
          <a
            key={`${item.src}-${index}`}
            href={item.href}
            data-cell={index}
            className={styles.link}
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
  )
}
