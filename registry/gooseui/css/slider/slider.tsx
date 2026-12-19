"use client"

import * as React from "react"
import styles from "./slider.module.css"

const cx = (...names: (string | false | null | undefined)[]) =>
  names.filter(Boolean).join(" ")

import { SlidingNumber } from "../sliding-number/sliding-number"

interface SliderProps {
  /** Current value */
  value?: number
  /** Default value */
  defaultValue?: number
  /** Minimum value */
  min?: number
  /** Maximum value */
  max?: number
  /** Step increment */
  step?: number
  /** Callback when value changes */
  onValueChange?: (value: number) => void
  /** Disabled state */
  disabled?: boolean
  /** Show value label */
  showValue?: boolean
  /** Animate value with sliding numbers */
  animateValue?: boolean
  /** Value formatter for display */
  formatValue?: (value: number) => string
  /** Size variant */
  size?: "sm" | "md" | "lg"
  /** Label for accessibility */
  label?: string
  /** Field name, so the value goes to FormData */
  name?: string
  className?: string
}

// The filled part of the track is painted by the thumb itself: its
// border-image stretches 100vw to the left at track height, and the input
// clips it with overflow: hidden. Firefox has ::-moz-range-progress.
// No JavaScript keeps the fill in sync, it follows the thumb natively.
function FormattedSlidingNumber({
  value,
  formatValue,
}: {
  value: number
  formatValue: (v: number) => string
}) {
  const formatted = formatValue(value)
  const valueStr = String(value)
  const numberIndex = formatted.indexOf(valueStr)

  if (numberIndex === -1) return <>{formatted}</>

  return (
    <>
      {formatted.slice(0, numberIndex)}
      <SlidingNumber value={value} />
      {formatted.slice(numberIndex + valueStr.length)}
    </>
  )
}

const defaultFormat = (v: number) => String(v)

/**
 * Slider
 *
 * Native <input type="range"> with styled track, thumb and fill.
 * The fill is pure CSS, the client part only mirrors the value for
 * the label and onValueChange.
 */
export const Slider = React.forwardRef<HTMLInputElement, SliderProps>(
  (
    {
      value,
      defaultValue = 50,
      min = 0,
      max = 100,
      step = 1,
      onValueChange,
      disabled = false,
      showValue = false,
      animateValue = false,
      formatValue = defaultFormat,
      size = "md",
      label,
      name,
      className,
    },
    ref,
  ) => {
    const [internalValue, setInternalValue] = React.useState(
      value ?? defaultValue,
    )
    const currentValue = value ?? internalValue

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      const next = Number(e.target.value)
      setInternalValue(next)
      onValueChange?.(next)
    }

    return (
      <div data-slot="slider" className={cx(styles.root, className)}>
        <input
          ref={ref}
          type="range"
          name={name}
          min={min}
          max={max}
          step={step}
          value={currentValue}
          onChange={handleChange}
          disabled={disabled}
          aria-valuetext={formatValue(currentValue)}
          aria-label={label}
          data-size={size}
          className={styles.input}
        />
        {showValue && (
          <span className={styles.value}>
            {animateValue ? (
              <FormattedSlidingNumber
                value={currentValue}
                formatValue={formatValue}
              />
            ) : (
              formatValue(currentValue)
            )}
          </span>
        )}
      </div>
    )
  },
)

Slider.displayName = "Slider"
