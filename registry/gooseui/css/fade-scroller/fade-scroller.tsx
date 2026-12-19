import type { ComponentProps, CSSProperties } from "react"
import styles from "./fade-scroller.module.css"

const cx = (...names: (string | false | null | undefined)[]) =>
  names.filter(Boolean).join(" ")

import { FadeScrollerArrow, FadeScrollerViewport } from "./fade-scroller.client"

export type FadeScrollerLabels = {
  previous: string
  next: string
}

const defaultLabels: FadeScrollerLabels = {
  previous: "Scroll back",
  next: "Scroll forward",
}

export type FadeScrollerProps = ComponentProps<"div"> & {
  /** Scroll axis */
  orientation?: "horizontal" | "vertical"
  /** Width of the faded edge in px */
  fadeSize?: number
  /** Arrow buttons at the edges: "auto" shows them on devices with a mouse */
  showArrows?: "auto" | boolean
  /** Vertical mouse wheel scrolls a horizontal row */
  wheel?: boolean
  /** Arrow scroll distance as a fraction of the visible size */
  scrollStep?: number
  /** Hide the native scrollbar */
  hideScrollbar?: boolean
  /** Accessible name of the scroll region */
  label?: string
  /** Classes for the scrolling element */
  viewportClassName?: string
  labels?: Partial<FadeScrollerLabels>
}

// The viewport exposes a named scroll timeline; timeline-scope lifts it to the
// root, so the root and the arrows can animate on it. The start fade grows over
// the first fadeSize px of scroll, the end fade shrinks over the last fadeSize px.
// No overflow means an inactive timeline: no fades, arrows stay hidden.
function Chevron({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={cx(styles.chevron, className)}
    >
      <path d="m9 18 6-6-6-6" />
    </svg>
  )
}

export function FadeScroller({
  orientation = "horizontal",
  fadeSize = 40,
  showArrows = "auto",
  wheel = true,
  scrollStep = 0.8,
  hideScrollbar = false,
  label = "Scrollable content",
  viewportClassName,
  labels: labelsProp,
  className,
  style,
  children,
  ...props
}: FadeScrollerProps) {
  const labels = { ...defaultLabels, ...labelsProp }
  const horizontal = orientation === "horizontal"

  const arrow = (dir: 1 | -1) => {
    const start = dir === -1
    return (
      <FadeScrollerArrow
        dir={dir}
        step={scrollStep}
        auto={showArrows === "auto"}
        label={start ? labels.previous : labels.next}
        className={styles.arrow}
      >
        <Chevron />
      </FadeScrollerArrow>
    )
  }

  return (
    <div
      data-fade-scroller=""
      data-slot="fade-scroller"
      data-orientation={orientation}
      className={cx(styles.root, className)}
      style={{ "--fs-size": `${fadeSize / 16}rem`, ...style } as CSSProperties}
      {...props}
    >
      <FadeScrollerViewport
        wheel={wheel && horizontal}
        data-fade-scroller-viewport=""
        role="region"
        aria-label={label}
        tabIndex={0}
        data-hide-scrollbar={hideScrollbar || undefined}
        className={cx(styles.viewport, viewportClassName)}
      >
        <div className={styles.content}>{children}</div>
      </FadeScrollerViewport>
      {showArrows !== false && (
        <>
          {arrow(-1)}
          {arrow(1)}
        </>
      )}
    </div>
  )
}
