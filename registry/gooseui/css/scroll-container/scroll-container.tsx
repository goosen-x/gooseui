import type * as React from "react"
import styles from "./scroll-container.module.css"

export interface ScrollContainerProps
  extends React.HTMLAttributes<HTMLDivElement> {
  /** Container height (a number is in px) */
  height?: string | number
  /** Show the scrollbar only while hovered or focused (always shown on touch screens) */
  autoHide?: boolean
  /** Scrollbar variant */
  variant?: "default" | "minimal" | "primary"
  /** Reserve space for the scrollbar (scrollbar-gutter: stable). No effect on overlay scrollbars */
  forceVisible?: boolean
  ref?: React.Ref<HTMLDivElement>
}

/**
 * Scroll Container: a scroll area with a themed scrollbar.
 * Pure CSS (scrollbar-color, scrollbar-width, scrollbar-gutter), no JavaScript.
 */
export function ScrollContainer({
  className,
  style,
  height = "100%",
  autoHide = false,
  variant = "default",
  forceVisible = false,
  ref,
  ...props
}: ScrollContainerProps) {
  return (
    <div
      ref={ref}
      data-slot="scroll-container"
      data-variant={variant}
      data-auto-hide={autoHide || undefined}
      data-force-visible={forceVisible || undefined}
      className={[styles.container, className].filter(Boolean).join(" ")}
      style={{
        blockSize: typeof height === "number" ? `${height}px` : height,
        ...style,
      }}
      {...props}
    />
  )
}
