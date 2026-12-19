import type * as React from "react"
import {
  ScratchCardController,
  type ScratchCardHandle,
  type ScratchCardTrigger,
} from "./scratch-card.client"
import styles from "./scratch-card.module.css"

const cx = (...names: (string | false | null | undefined)[]) =>
  names.filter(Boolean).join(" ")

export type {
  ScratchCardHandle,
  ScratchCardTrigger,
} from "./scratch-card.client"

export type ScratchCardFinish = "foil" | "silver" | "gold" | "holographic"

export type ScratchCardProps = Omit<
  React.ComponentProps<"div">,
  "ref" | "children" | "onReveal"
> & {
  /** The hidden content under the scratch layer */
  children: React.ReactNode
  /** `foil` uses theme tokens; the others are decorative palettes set by CSS variables */
  finish?: ScratchCardFinish
  /** Text on the layer. An empty string hides it */
  label?: string
  /** Accessible name and text of the keyboard "reveal" button */
  revealLabel?: string
  /** Eraser diameter in CSS pixels */
  brushSize?: number
  /** `press` erases while a pointer is down; `hover` also erases under a moving mouse (touch always drags) */
  trigger?: ScratchCardTrigger
  /** Share of the layer (0..1) that is erased before the rest fades out */
  threshold?: number
  /** Soft glint across the layer until the first scratch */
  shimmer?: boolean
  /** Small flakes that fly off the eraser */
  flakes?: boolean
  /** Milliseconds after a reveal before the layer comes back; 0 keeps it revealed */
  resetDelay?: number
  /** Called with the erased share (0..1) while scratching, at most every ~120 ms */
  onScratch?: (progress: number) => void
  onReveal?: () => void
  /** `reveal()` and `reset()` */
  ref?: React.Ref<ScratchCardHandle>
}

/**
 * Content under an erasable layer, like a scratch-off ticket. The markup is
 * server-rendered with the content inert and hidden from assistive tech; a
 * small client island paints the layer on a canvas, erases it under the
 * pointer and un-hides the content on reveal. A keyboard-reachable button
 * reveals without scratching.
 */
export function ScratchCard({
  children,
  finish = "foil",
  label = "Scratch to reveal",
  revealLabel = "Reveal",
  brushSize = 24,
  trigger = "press",
  threshold = 0.6,
  shimmer = true,
  flakes = true,
  resetDelay = 0,
  onScratch,
  onReveal,
  ref,
  className,
  ...props
}: ScratchCardProps) {
  return (
    <div
      data-slot="scratch-card"
      data-finish={finish}
      data-trigger={trigger}
      data-state="idle"
      className={cx(styles.card, className)}
      {...props}
    >
      <div
        data-slot="scratch-card-content"
        // Not focusable by Tab; receives focus after a keyboard reveal
        tabIndex={-1}
        inert
        aria-hidden="true"
        className={styles.content}
      >
        {children}
      </div>
      <div data-slot="scratch-card-layer" className={styles.layer}>
        {label ? (
          <span
            data-slot="scratch-card-fallback-label"
            aria-hidden="true"
            className={styles.fallbackLabel}
          >
            {label}
          </span>
        ) : null}
        <canvas
          data-slot="scratch-card-canvas"
          aria-hidden="true"
          className={styles.canvas}
        />
        <canvas
          data-slot="scratch-card-flakes"
          aria-hidden="true"
          className={cx(styles.canvas, styles.flakes)}
        />
        {shimmer ? (
          <span
            data-slot="scratch-card-shimmer"
            aria-hidden="true"
            className={styles.shimmer}
          />
        ) : null}
        <button
          type="button"
          data-slot="scratch-card-reveal"
          className={styles.reveal}
        >
          {revealLabel}
        </button>
      </div>
      <ScratchCardController
        handleRef={ref}
        finish={finish}
        label={label}
        brushSize={brushSize}
        trigger={trigger}
        threshold={threshold}
        flakes={flakes}
        resetDelay={resetDelay}
        onScratch={onScratch}
        onReveal={onReveal}
      />
    </div>
  )
}
