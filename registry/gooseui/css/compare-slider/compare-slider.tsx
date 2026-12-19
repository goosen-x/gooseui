import type * as React from "react"
import styles from "./compare-slider.module.css"

const cx = (...names: (string | false | null | undefined)[]) =>
  names.filter(Boolean).join(" ")

import { CompareSliderInput } from "./compare-slider-input"

export type CompareSliderOrientation = "horizontal" | "vertical"

export type CompareSliderProps = Omit<
  React.ComponentProps<"div">,
  "children" | "defaultValue" | "onChange"
> & {
  /** Layer shown on the start side (left or top) of the divider */
  before: React.ReactNode
  /** Layer shown on the end side (right or bottom) of the divider */
  after: React.ReactNode
  /** Initial divider position in percent (uncontrolled) */
  defaultPosition?: number
  /** Divider position in percent (controlled, from a client component) */
  position?: number
  /** Called with the new position in percent (from a client component) */
  onPositionChange?: (position: number) => void
  orientation?: CompareSliderOrientation
  /** Draw a checkerboard under both layers to reveal transparent areas */
  checkerboard?: boolean
  /** Badge text over the "before" layer */
  beforeLabel?: React.ReactNode
  /** Badge text over the "after" layer */
  afterLabel?: React.ReactNode
  /** Keyboard step in percent */
  step?: number
  /** Accessible name of the range input */
  sliderLabel?: string
  /** Also disable animation for external position changes */
  instant?: boolean
  /** Form field name: the position is submitted with the form */
  name?: string
}

const clamp = (value: number) => Math.min(100, Math.max(0, value))

function GripIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
      className={styles.grip}
    >
      <circle cx="9" cy="5" r="1.5" />
      <circle cx="9" cy="12" r="1.5" />
      <circle cx="9" cy="19" r="1.5" />
      <circle cx="15" cy="5" r="1.5" />
      <circle cx="15" cy="12" r="1.5" />
      <circle cx="15" cy="19" r="1.5" />
    </svg>
  )
}

export function CompareSlider({
  before,
  after,
  defaultPosition = 50,
  position,
  onPositionChange,
  orientation = "horizontal",
  checkerboard = false,
  beforeLabel,
  afterLabel,
  step = 5,
  sliderLabel = "Comparison divider",
  instant = false,
  name,
  className,
  style,
  ...props
}: CompareSliderProps) {
  const current = clamp(position ?? defaultPosition)
  const isHorizontal = orientation === "horizontal"

  return (
    <div
      {...props}
      data-slot="compare-slider"
      data-orientation={orientation}
      data-controlled={position !== undefined || undefined}
      data-instant={instant || undefined}
      data-checkerboard={checkerboard || undefined}
      className={cx(styles.root, className)}
      style={
        {
          ...style,
          "--compare-slider-pos": `${current}%`,
        } as React.CSSProperties
      }
    >
      <div className={styles.layer}>{after}</div>

      <div className={cx(styles.layer, styles.before)}>{before}</div>

      {beforeLabel ? (
        <span className={cx(styles.label, styles.beforeLabel)}>
          {beforeLabel}
        </span>
      ) : null}
      {afterLabel ? (
        <span className={cx(styles.label, styles.afterLabel)}>
          {afterLabel}
        </span>
      ) : null}

      <div aria-hidden className={styles.divider} />

      <div aria-hidden className={styles.handle}>
        <GripIcon />
      </div>

      <CompareSliderInput
        className={styles.input}
        value={position}
        defaultValue={current}
        onPositionChange={onPositionChange}
        step={step}
        name={name}
        aria-label={sliderLabel}
        aria-orientation={orientation}
        vertical={!isHorizontal}
      />
    </div>
  )
}
