import type * as React from "react"
import styles from "./scroll-progress.module.css"

const cx = (...names: (string | false | null | undefined)[]) =>
  names.filter(Boolean).join(" ")

interface ScrollProgressProps extends React.ComponentProps<"div"> {
  /**
   * Which scroller to track.
   * - "root": the page (bar is fixed to the viewport edge)
   * - "nearest": the closest scrollable ancestor (bar is sticky inside it)
   */
  target?: "root" | "nearest"
  /** Bar color, any CSS color. Defaults to the theme primary */
  color?: string
  /** Bar thickness in pixels */
  height?: number
  /** Edge of the page / container where the bar sticks */
  position?: "top" | "bottom"
  /** Fill the bar with a gradient from a faded to the full color */
  gradient?: boolean
  /** Show the percentage next to the bar (pure CSS counter) */
  showPercent?: boolean
}

/**
 * Scroll progress bar on CSS scroll-driven animations, no JavaScript.
 * Without `animation-timeline` support the bar stays empty (hidden).
 */
export function ScrollProgress({
  target = "root",
  color,
  height = 3,
  position = "top",
  gradient = false,
  showPercent = false,
  className,
  style,
  ...props
}: ScrollProgressProps) {
  const c = color ?? "var(--primary)"
  return (
    <div
      aria-hidden="true"
      data-slot="scroll-progress"
      data-target={target}
      data-position={position}
      className={cx(styles.root, className)}
      style={style}
      {...props}
    >
      <div className={styles.rail}>
        <div
          className={styles.bar}
          style={{
            blockSize: `${height / 16}rem`,
            background: gradient
              ? `linear-gradient(to right, color-mix(in oklab, ${c} 25%, transparent), ${c})`
              : c,
          }}
        />
      </div>
      {showPercent && <span className={styles.label} />}
    </div>
  )
}
