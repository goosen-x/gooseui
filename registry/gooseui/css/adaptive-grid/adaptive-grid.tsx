import type * as React from "react"
import styles from "./adaptive-grid.module.css"

const cx = (...names: (string | undefined)[]) => names.filter(Boolean).join(" ")

interface AdaptiveCardProps {
  children: React.ReactNode
  className?: string
  /** Card image */
  image?: string
  /** Card title */
  title?: string
}

/**
 * Adaptive Card
 *
 * Uses Container Queries + :has() to adjust the layout to its content and to
 * the width of its container: with an image it becomes a two-column card once
 * there is room. Server component, no JavaScript.
 */
export function AdaptiveCard({
  children,
  className,
  image,
  title,
}: AdaptiveCardProps) {
  return (
    <div data-slot="adaptive-card" className={cx(styles.card, className)}>
      {image && (
        <div className={styles.media}>
          <img src={image} alt={title || ""} className={styles.image} />
        </div>
      )}
      <div className={styles.body}>
        {title && <h3 className={styles.title}>{title}</h3>}
        <div className={styles.text}>{children}</div>
      </div>
    </div>
  )
}

interface AdaptiveGridProps {
  children: React.ReactNode
  className?: string
  /** Minimum card width in px */
  minCardWidth?: number
}

/** Auto-adjusting grid: as many columns of at least minCardWidth as fit. */
export function AdaptiveGrid({
  children,
  className,
  minCardWidth = 280,
}: AdaptiveGridProps) {
  return (
    <div
      data-slot="adaptive-grid"
      className={cx(styles.grid, className)}
      style={{ "--min-card-width": `${minCardWidth}px` } as React.CSSProperties}
    >
      {children}
    </div>
  )
}
