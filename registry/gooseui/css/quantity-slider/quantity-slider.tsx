"use client"

import * as React from "react"
import { SlidingNumber } from "../sliding-number/sliding-number"
import styles from "./quantity-slider.module.css"

const cx = (...names: (string | false | null | undefined)[]) =>
  names.filter(Boolean).join(" ")

export type QuantityUnit = {
  id: string
  label: string
  /** How many base units one of this unit holds */
  factor: number
  /** Step in this unit. Defaults to the base step divided by `factor` */
  step?: number
}

export type QuantitySliderLabels = {
  quantity: string
  decrease: string
  increase: string
  total: string
  unit: string
}

export type QuantitySliderProps = Omit<
  React.ComponentProps<"div">,
  "defaultValue" | "onChange" | "children"
> & {
  /** Quantity in base units */
  value?: number
  defaultValue?: number
  onValueChange?: (value: number) => void
  /** Limits and step in base units */
  min?: number
  max?: number
  step?: number
  /** Price of one base unit. The total is hidden when omitted */
  unitPrice?: number
  formatTotal?: (total: number) => string
  /** Formats numbers in tick labels and aria-valuetext */
  formatValue?: (value: number) => string
  units?: QuantityUnit[]
  unit?: string
  defaultUnit?: string
  onUnitChange?: (unitId: string) => void
  /** Number of tick buttons under the slider, 0 hides them */
  ticks?: number
  disabled?: boolean
  /**
   * Form field name. Without units the number field itself carries it, so the
   * value is sent even before hydration. With units a hidden input sends the
   * amount in base units.
   */
  name?: string
  labels?: Partial<QuantitySliderLabels>
}

const defaultLabels: QuantitySliderLabels = {
  quantity: "Quantity",
  decrease: "Decrease",
  increase: "Increase",
  total: "Total",
  unit: "Unit",
}

// The fill is painted by the thumb itself: a border-image band with a 100vw
// outset to the left, clipped by the input. No width math in JavaScript.
const clean = (n: number) => Math.round(n * 1e6) / 1e6
const positive = (n?: number) => (n && n > 0 && Number.isFinite(n) ? n : 0)

const defaultFormatValue = (v: number) =>
  v.toLocaleString("en-US", { maximumFractionDigits: 3 })
const defaultFormatTotal = (v: number) =>
  v.toLocaleString("en-US", { style: "currency", currency: "USD" })

function Icon({ plus }: { plus?: boolean }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      aria-hidden="true"
      className={styles.icon}
    >
      <path d={plus ? "M5 12h14M12 5v14" : "M5 12h14"} />
    </svg>
  )
}

/**
 * Number field and slider on native inputs. Client code keeps the two in
 * sync, converts units and counts the total; the field submits on its own.
 */
export function QuantitySlider({
  value: valueProp,
  defaultValue,
  onValueChange,
  min = 1,
  max = 100,
  step: stepProp = 1,
  unitPrice,
  formatTotal = defaultFormatTotal,
  formatValue = defaultFormatValue,
  units,
  unit: unitProp,
  defaultUnit,
  onUnitChange,
  ticks = 5,
  disabled = false,
  name,
  labels: labelsProp,
  className,
  ...rest
}: QuantitySliderProps) {
  const labels = { ...defaultLabels, ...labelsProp }
  const step = positive(stepProp) || 1
  const id = React.useId()

  const [inner, setInner] = React.useState(defaultValue ?? min)
  const value = valueProp ?? inner
  const [innerUnit, setInnerUnit] = React.useState(
    defaultUnit ?? units?.[0]?.id,
  )
  const [draft, setDraft] = React.useState<string | null>(null)

  // Everything the user sees is in the selected unit
  const scale = (u?: QuantityUnit) => {
    const f = u?.factor ?? 1
    const s = positive(u?.step) || step / f
    const lo = clean(Math.ceil(min / f / s - 1e-9) * s)
    const hi = Math.max(lo, clean(Math.floor(max / f / s + 1e-9) * s))
    const snap = (v: number) =>
      Math.max(lo, Math.min(hi, clean(Math.round(v / s) * s)))
    return { f, s, lo, hi, snap }
  }
  const unit =
    units?.find((u) => u.id === (unitProp ?? innerUnit)) ?? units?.[0]
  const { f, s, lo, hi, snap } = scale(unit)
  const shown = clean(value / f)
  // Field width fits the longest value across every unit, so nothing shifts
  const fieldCh =
    Math.max(
      2,
      ...(units?.length ? units : [undefined]).flatMap((u) => {
        const r = scale(u)
        return [String(r.lo).length, String(r.hi).length]
      }),
    ) + 1

  const commit = (base: number) => {
    const next = clean(Math.max(min, Math.min(max, base)))
    if (valueProp === undefined) setInner(next)
    if (next !== value) onValueChange?.(next)
  }
  const setShown = (v: number) => commit(snap(v) * f)

  const span = hi - lo || 1
  const tickValues =
    ticks > 1
      ? [
          ...new Set(
            Array.from({ length: ticks }, (_, i) =>
              snap(lo + (span * i) / (ticks - 1)),
            ),
          ),
        ]
      : []
  const total = unitPrice !== undefined ? formatTotal(unitPrice * value) : null

  return (
    <div
      className={cx(styles.root, className)}
      data-disabled={disabled || undefined}
      {...rest}
    >
      {units && units.length > 1 && (
        <div
          role="radiogroup"
          aria-label={labels.unit}
          className={styles.units}
        >
          {units.map((u) => (
            <label key={u.id} className={styles.unit}>
              <input
                type="radio"
                name={`${id}-unit`}
                form={`${id}-none`}
                value={u.id}
                checked={u.id === unit?.id}
                disabled={disabled}
                onChange={() => {
                  if (unitProp === undefined) setInnerUnit(u.id)
                  onUnitChange?.(u.id)
                  setDraft(null)
                  // Keep the same amount, snapped to the new unit's step
                  const next = scale(u)
                  commit(next.snap(value / next.f) * next.f)
                }}
                className={styles.srOnly}
              />
              {u.label}
            </label>
          ))}
        </div>
      )}

      <div className={styles.header}>
        <div className={styles.field}>
          <label htmlFor={id} className={styles.label}>
            {labels.quantity}
          </label>
          <div className={styles.stepper}>
            <button
              type="button"
              aria-label={labels.decrease}
              aria-controls={id}
              disabled={disabled || shown <= lo}
              onClick={() => setShown(shown - s)}
              className={styles.step}
            >
              <Icon />
            </button>
            <div className={styles.box}>
              <input
                id={id}
                type="number"
                name={units ? undefined : name}
                min={lo}
                max={hi}
                step={s}
                disabled={disabled}
                value={draft ?? String(shown)}
                onChange={(e) => {
                  setDraft(e.target.value)
                  const n = e.target.valueAsNumber
                  if (n >= lo && n <= hi) commit(n * f)
                }}
                onBlur={(e) => {
                  setDraft(null)
                  const n = e.target.valueAsNumber
                  if (Number.isFinite(n)) setShown(n)
                }}
                style={{
                  inlineSize: `${Math.max(fieldCh, (draft ?? "").length + 1)}ch`,
                }}
                className={styles.number}
              />
              {unit && (
                <span className={styles.suffix}>
                  {(units ?? []).map((u) => (
                    <span
                      key={u.id}
                      className={styles.suffixItem}
                      data-hidden={u.id !== unit.id || undefined}
                      aria-hidden={u.id !== unit.id}
                    >
                      {u.label}
                    </span>
                  ))}
                </span>
              )}
            </div>
            <button
              type="button"
              aria-label={labels.increase}
              aria-controls={id}
              disabled={disabled || shown >= hi}
              onClick={() => setShown(shown + s)}
              className={styles.step}
            >
              <Icon plus />
            </button>
          </div>
        </div>

        {total !== null && (
          <div className={styles.total} aria-live="polite">
            <div className={styles.totalLabel}>{labels.total}</div>
            <SlidingNumber
              value={(unitPrice ?? 0) * value}
              text={total}
              className={styles.totalValue}
            />
          </div>
        )}
      </div>

      <div>
        <input
          type="range"
          aria-label={labels.quantity}
          aria-valuetext={`${formatValue(shown)}${unit ? ` ${unit.label}` : ""}`}
          min={lo}
          max={hi}
          step={s}
          value={Math.min(hi, Math.max(lo, shown))}
          disabled={disabled}
          onChange={(e) => setShown(e.target.valueAsNumber)}
          className={styles.range}
        />
        {tickValues.length > 0 && (
          <div className={styles.ticks}>
            {tickValues.map((t, i) => {
              const p = ((t - lo) / span) * 100
              return (
                <button
                  key={t}
                  type="button"
                  disabled={disabled}
                  tabIndex={-1}
                  onClick={() => setShown(t)}
                  className={styles.tick}
                  style={{
                    insetInlineStart: `calc(${p}% + ${((0.5 - p / 100) * 1.375).toFixed(4)}rem)`,
                    translate:
                      i === 0
                        ? "-25%"
                        : i === tickValues.length - 1
                          ? "-75%"
                          : "-50%",
                  }}
                >
                  {formatValue(t)}
                </button>
              )
            })}
          </div>
        )}
      </div>

      {name && units && <input type="hidden" name={name} value={value} />}
    </div>
  )
}
