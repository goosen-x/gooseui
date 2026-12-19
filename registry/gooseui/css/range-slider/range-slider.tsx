"use client"

import type * as React from "react"
import styles from "./range-slider.module.css"

const cx = (...names: (string | false | null | undefined)[]) =>
  names.filter(Boolean).join(" ")

export type RangeValue = [number, number]
/** `null` at an edge means "no limit" on that side */
export type NullableRangeValue = [number | null, number | null]

export type RangeSliderLabels = {
  /** Accessible name of the lower thumb */
  min: string
  /** Accessible name of the upper thumb */
  max: string
}

type RangeSliderBaseProps = Omit<
  React.ComponentProps<"div">,
  "defaultValue" | "onChange" | "children"
> & {
  min?: number
  max?: number
  step?: number
  /** Smallest allowed distance between the two thumbs */
  minGap?: number
  disabled?: boolean
  /** Formats the value labels and `aria-valuetext` */
  formatValue?: (value: number) => string
  /** Show formatted values under the track */
  showValues?: boolean
  /** Name prefix for form submission: `${name}-min` and `${name}-max` */
  name?: string
  labels?: Partial<RangeSliderLabels>
}

export type RangeSliderProps = RangeSliderBaseProps &
  (
    | {
        nullableEdges?: false
        value?: RangeValue
        defaultValue?: RangeValue
        onValueChange?: (value: RangeValue) => void
      }
    | {
        /** A thumb resting on its edge is reported as `null` */
        nullableEdges: true
        value?: NullableRangeValue
        defaultValue?: NullableRangeValue
        onValueChange?: (value: NullableRangeValue) => void
      }
  )

const defaultLabels: RangeSliderLabels = {
  min: "Minimum",
  max: "Maximum",
}

// The fill is painted by the thumbs: border-image with a 100vw outset draws a
// band to the right of each thumb, clipped by the input. The lower thumb paints
// the primary color, the upper one paints the track color over the rest.
export function RangeSlider(props: RangeSliderProps) {
  const {
    min = 0,
    max = 100,
    step = 1,
    minGap = 0,
    disabled = false,
    formatValue = String,
    showValues = true,
    name,
    labels: labelsProp,
    nullableEdges = false,
    value,
    defaultValue,
    onValueChange,
    className,
    ...rest
  } = props
  const labels = { ...defaultLabels, ...labelsProp }
  const emit = onValueChange as
    | ((value: NullableRangeValue) => void)
    | undefined

  const start = value ?? defaultValue ?? [null, null]
  const lo = Math.max(min, Math.min(max, start[0] ?? min))
  const hi = Math.max(lo, Math.min(max, start[1] ?? max))

  const onChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const root = event.currentTarget.closest('[data-slot="range-slider"]')
    if (!root) return
    const [a, b] = root.querySelectorAll("input")
    const isLow = event.currentTarget === a
    let l = Number(a.value)
    let h = Number(b.value)
    if (isLow) l = Math.max(min, Math.min(l, h - minGap))
    else h = Math.min(max, Math.max(h, l + minGap))
    a.value = String(l)
    b.value = String(h)
    const out = root.querySelectorAll("[data-out]")
    for (const [i, v] of [l, h].entries()) {
      const text = formatValue(v)
      ;[a, b][i].ariaValueText = text
      if (out[i]) out[i].textContent = text
    }
    emit?.(nullableEdges ? [l <= min ? null : l, h >= max ? null : h] : [l, h])
  }

  const field = (which: "min" | "max", v: number) => ({
    type: "range" as const,
    "aria-label": labels[which],
    "aria-valuetext": formatValue(v),
    name: name ? `${name}-${which}` : undefined,
    min,
    max,
    step,
    disabled,
    onChange,
    // Controlled when a value is passed, otherwise the inputs keep their own state
    ...(value ? { value: v } : { defaultValue: v }),
  })

  return (
    <div
      data-slot="range-slider"
      data-disabled={disabled || undefined}
      className={cx(styles.root, className)}
      {...rest}
    >
      <div className={styles.control}>
        <div className={styles.rail} />
        <input className={styles.input} {...field("min", lo)} />
        <input className={styles.input} {...field("max", hi)} />
      </div>
      {showValues && (
        <div aria-hidden="true" className={styles.values}>
          <span data-out="">{formatValue(lo)}</span>
          <span data-out="">{formatValue(hi)}</span>
        </div>
      )}
    </div>
  )
}
