"use client"

import * as React from "react"
import styles from "./stacking-cards.module.css"

const cx = (...names: (string | false | null | undefined)[]) =>
  names.filter(Boolean).join(" ")

interface StackingCardProps {
  children: React.ReactNode
  className?: string
  /** Card index (0-based), assigned by the container */
  index?: number
  /** Base sticky top position in pixels, assigned by the container */
  stickyTop?: number
  /** Offset between stacked cards in pixels, assigned by the container */
  stackOffset?: number
}

/**
 * Stacking Card
 *
 * Card that sticks and stacks on top of previous cards when scrolling.
 * Only the mechanics live here: the look (padding, colors, accents) is yours.
 * The card is opaque (bg-card) and casts a soft shadow upward so cards
 * underneath never show through.
 */
export function StackingCard({
  children,
  className,
  index = 0,
  stickyTop = 100,
  stackOffset = 20,
}: StackingCardProps) {
  return (
    <div
      data-slot="stacking-card"
      className={cx(styles.card, className)}
      style={{
        insetBlockStart: `${(stickyTop + index * stackOffset) / 16}rem`,
        zIndex: index + 1,
      }}
    >
      {children}
    </div>
  )
}

interface StackingCardsContainerProps {
  children: React.ReactNode
  className?: string
  /** Base sticky top position in pixels */
  stickyTop?: number
  /** Offset between stacked cards in pixels */
  stackOffset?: number
  /**
   * Empty space after the last card (px or any CSS length). It sits inside the
   * sticky range, so the scroll ends right when the last card is in place:
   * endSpace = scrollport height - stickyTop - stackOffset * (cards - 1)
   * - card height - gap above it. Container padding can't do this: sticky
   * cards are bounded by the content box.
   */
  endSpace?: number | string
}

/**
 * Stacking Cards Container
 *
 * Container for StackingCard components.
 * Cards will stack on top of each other as user scrolls.
 */
export function StackingCardsContainer({
  children,
  className,
  stickyTop,
  stackOffset,
  endSpace = "50vh",
}: StackingCardsContainerProps) {
  // Clone children with index and offsets
  const cards = React.Children.map(children, (child, index) => {
    if (React.isValidElement(child)) {
      return React.cloneElement(child, {
        index,
        stickyTop,
        stackOffset,
      } as Partial<StackingCardProps>)
    }
    return child
  })

  return (
    <div className={cx(styles.stack, className)}>
      {cards}
      <div
        aria-hidden="true"
        style={{
          blockSize:
            typeof endSpace === "number" ? `${endSpace / 16}rem` : endSpace,
        }}
      />
    </div>
  )
}

/**
 * Stacking Cards with Scroll Animation
 *
 * Enhanced version with scroll-driven scale animation.
 */
export function StackingCardsAnimated({
  children,
  className,
}: StackingCardsContainerProps) {
  return (
    <div className={cx(styles.stack, styles.animated, className)}>
      {React.Children.map(children, (child, index) => {
        if (React.isValidElement(child)) {
          return (
            <div
              className={styles.wrapper}
              style={{
                insetBlockStart: `${(100 + index * 20) / 16}rem`,
                zIndex: index + 1,
              }}
            >
              {child}
            </div>
          )
        }
        return child
      })}
    </div>
  )
}

/** Kept for API compatibility: the styles now live in stacking-cards.module.css. */
export function StackingCardsStyles() {
  return null
}
