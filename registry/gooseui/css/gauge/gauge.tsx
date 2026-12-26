import * as React from "react"
import styles from "./gauge.module.css"

const cx = (...names: (string | false | null | undefined)[]) =>
  names.filter(Boolean).join(" ")

export type GaugeThreshold = {
  /** Lower bound of the level, in value units */
  from: number
  /** Any CSS color, e.g. "var(--primary)" */
  color: string
  /** Level caption, e.g. "High" */
  label?: string
}

export type GaugeProps = Omit<React.ComponentProps<"div">, "children"> & {
  /** Outside `min`…`max` the arc and the marker stop, the texts show the real number */
  value: number
  min?: number
  max?: number
  variant?: "arc" | "bar"
  /** Levels sorted or not; the last one with `from <= value` wins */
  thresholds?: GaugeThreshold[]
  /** Accessible name of the meter */
  label?: string
  showValue?: boolean
  showLevel?: boolean
  /** Show min and max under the scale */
  showRange?: boolean
  formatValue?: (value: number) => string
  /** Text for aria-valuetext */
  valueText?: (value: number, level?: string) => string
  /** Transition duration in ms for the arc and the marker */
  duration?: number
  /** Stroke width of the arc or height of the bar, px */
  thickness?: number
}

const MID = "color-mix(in oklch, var(--destructive), var(--primary))"

function defaultThresholds(min: number, max: number): GaugeThreshold[] {
  const span = max - min
  return [
    { from: min, color: "var(--destructive)", label: "Low" },
    { from: min + span / 3, color: MID, label: "Medium" },
    { from: min + (span * 2) / 3, color: "var(--primary)", label: "High" },
  ]
}

function pickLevel(sorted: GaugeThreshold[], value: number) {
  let level = sorted[0]
  for (const t of sorted) if (value >= t.from) level = t
  return level
}

// Arc fill and marker position come from custom properties, so a new value
// transitions in CSS and the first render grows from zero via @starting-style.
export function Gauge({
  value,
  min = 0,
  max = 100,
  variant = "arc",
  thresholds,
  label,
  showValue = true,
  showLevel = true,
  showRange = false,
  formatValue = (v) => String(Math.round(v)),
  valueText,
  duration = 700,
  thickness,
  className,
  style,
  ...props
}: GaugeProps) {
  const gradientId = `gauge-${React.useId().replace(/:/g, "")}`
  const safeMax = max > min ? max : min + 1
  const clamped = Math.min(safeMax, Math.max(min, value))
  const sorted = [
    ...(thresholds?.length ? thresholds : defaultThresholds(min, safeMax)),
  ].sort((a, b) => a.from - b.from)
  // The texts get the real number outside the scale; a float tail is not outside
  const real =
    Math.abs(value - clamped) > (safeMax - min) * 1e-13 ? value : clamped
  const level = pickLevel(sorted, real)
  const ratio = (clamped - min) / (safeMax - min)
  const filled = Math.max(0, Math.min(100, ratio * 100))
  const ariaText = valueText
    ? valueText(real, level?.label)
    : [formatValue(real), level?.label].filter(Boolean).join(", ")
  const vars = {
    "--gauge-fill": filled,
    "--gauge-duration": `${Math.max(0, duration)}ms`,
    ...style,
  } as React.CSSProperties

  const meter = {
    role: "meter",
    "aria-valuenow": clamped,
    "aria-valuemin": min,
    "aria-valuemax": safeMax,
    "aria-valuetext": ariaText,
    "aria-label": label,
  } as const

  const valueNode = showValue ? (
    <span className={styles.value}>{formatValue(real)}</span>
  ) : null
  const levelNode =
    showLevel && level?.label ? (
      <span
        className={styles.level}
        style={{ "--gauge-level": level.color } as React.CSSProperties}
      >
        {level.label}
      </span>
    ) : null

  if (variant === "bar") {
    const h = thickness ?? 10
    // Gradient stops follow threshold positions
    const stops = sorted
      .map((t) => {
        const pos = ((t.from - min) / (safeMax - min)) * 100
        return `${t.color} ${Math.max(0, Math.min(100, pos))}%`
      })
      .join(", ")
    const gradient =
      sorted.length > 1
        ? `linear-gradient(90deg, ${stops})`
        : (sorted[0]?.color ?? "var(--primary)")
    return (
      <div
        {...meter}
        {...props}
        data-slot="gauge"
        data-variant="bar"
        className={cx(styles.bar, className)}
        style={
          {
            ...vars,
            "--gauge-knob": `${(h + 6) / 16}rem`,
          } as React.CSSProperties
        }
      >
        {(valueNode || levelNode) && (
          <div className={styles.barHead}>
            <span className={styles.barValue}>{valueNode}</span>
            {levelNode}
          </div>
        )}
        <div className={styles.track} style={{ blockSize: `${h / 16}rem` }}>
          <div className={styles.scale} style={{ background: gradient }} />
          <div className={styles.marker} />
        </div>
        {showRange && (
          <div className={styles.range}>
            <span>{formatValue(min)}</span>
            <span>{formatValue(safeMax)}</span>
          </div>
        )}
      </div>
    )
  }

  const stroke = thickness ?? 20
  const r = 100 - stroke / 2
  const arc = `M ${100 - r} 100 A ${r} ${r} 0 0 1 ${100 + r} 100`
  // The gradient runs left to right, but a value's x on the half-circle is
  // (1 - cos(PI * t)) / 2 of the width, so each stop is moved to where its
  // threshold actually sits on the arc.
  const arcStops = sorted.map((t) => {
    const share = Math.max(0, Math.min(1, (t.from - min) / (safeMax - min)))
    return { offset: (1 - Math.cos(Math.PI * share)) / 2, color: t.color }
  })
  const arcStroke =
    arcStops.length > 1
      ? `url(#${gradientId})`
      : (level?.color ?? "var(--primary)")

  return (
    <div
      {...meter}
      {...props}
      data-slot="gauge"
      data-variant="arc"
      className={cx(styles.arc, className)}
      style={vars}
    >
      <div className={styles.dial}>
        <svg
          viewBox={`0 0 200 ${100 + stroke / 2}`}
          className={styles.svg}
          aria-hidden="true"
        >
          {arcStops.length > 1 && (
            <defs>
              <linearGradient
                id={gradientId}
                gradientUnits="userSpaceOnUse"
                x1={100 - r}
                y1={0}
                x2={100 + r}
                y2={0}
              >
                {arcStops.map((s) => (
                  <stop
                    key={`${s.offset}-${s.color}`}
                    offset={s.offset}
                    style={{ stopColor: s.color }}
                  />
                ))}
              </linearGradient>
            </defs>
          )}
          <path
            d={arc}
            fill="none"
            stroke="color-mix(in oklch, var(--muted-foreground) 18%, transparent)"
            strokeWidth={stroke}
            strokeLinecap="round"
          />
          <path
            d={arc}
            fill="none"
            className={styles.fill}
            stroke={arcStroke}
            strokeWidth={stroke}
            strokeLinecap="round"
            pathLength={100}
            strokeDasharray="100 200"
            opacity={filled > 0 ? 1 : 0}
          />
        </svg>
        <div className={styles.readout}>
          {valueNode && <span className={styles.arcValue}>{valueNode}</span>}
          {levelNode}
        </div>
      </div>
      {showRange && (
        <div
          className={cx(styles.range, styles.arcRange)}
          style={{ paddingInline: `${(stroke / 200) * 50}%` }}
        >
          <span>{formatValue(min)}</span>
          <span>{formatValue(safeMax)}</span>
        </div>
      )}
    </div>
  )
}
