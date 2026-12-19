import type * as React from "react"
import styles from "./radar-chart.module.css"

const cx = (...names: (string | false | null | undefined)[]) =>
  names.filter(Boolean).join(" ")

export type RadarAxis = { key: string; label: string }

export type RadarSeries = {
  name: string
  /** Values keyed by axis key */
  values: Record<string, number>
  /** Any CSS color; defaults to --chart-1..5 */
  color?: string
}

export type RadarChartProps = Omit<React.ComponentProps<"div">, "children"> & {
  axes: RadarAxis[]
  series: RadarSeries[]
  /** Scale maximum; defaults to the largest value */
  max?: number
  /** Number of grid rings */
  levels?: number
  grid?: "polygon" | "circle"
  showLegend?: boolean
  formatValue?: (value: number) => string
  /** Accessible name and caption of the hidden data table */
  title?: string
  /** Header of the first column of the hidden table */
  axisHeader?: string
  /** Draw-in animation duration, ms */
  duration?: number
  /** Classes for the plot box; its padding is the room for axis labels */
  plotClassName?: string
}

const SIZE = 200
const C = SIZE / 2
const R = 88

const fallbackColor = (i: number) => `var(--chart-${(i % 5) + 1})`

function point(i: number, n: number, ratio: number) {
  const a = -Math.PI / 2 + (i * 2 * Math.PI) / n
  return { x: C + Math.cos(a) * R * ratio, y: C + Math.sin(a) * R * ratio, a }
}

const toPct = (v: number) => `${(v / SIZE) * 100}%`

export function RadarChart({
  axes,
  series,
  max,
  levels = 4,
  grid = "polygon",
  showLegend = true,
  formatValue = (v) => String(v),
  title = "Radar chart",
  axisHeader = "Axis",
  duration = 700,
  plotClassName,
  className,
  style,
  ...props
}: RadarChartProps) {
  const n = axes.length
  let top = max && max > 0 ? max : 0
  if (!top) {
    for (const s of series)
      for (const a of axes) top = Math.max(top, s.values[a.key] ?? 0)
    if (top <= 0) top = 1
  }
  const ratioOf = (v: number) => Math.max(0, Math.min(1, v / top))
  const rings = Array.from(
    { length: Math.max(1, levels) },
    (_, i) => (i + 1) / Math.max(1, levels),
  )

  return (
    <div
      data-slot="radar-chart"
      className={cx(styles.root, className)}
      style={{ ...style, ["--radar-duration" as string]: `${duration}ms` }}
      {...props}
    >
      {/* Padding leaves room for axis labels outside the plot */}
      <div className={cx(styles.plot, plotClassName)}>
        <div className={styles.square}>
          <svg
            viewBox={`0 0 ${SIZE} ${SIZE}`}
            className={cx(styles.layer, styles.grid)}
            aria-hidden="true"
          >
            {rings.map((r) =>
              grid === "circle" ? (
                <circle
                  key={r}
                  cx={C}
                  cy={C}
                  r={R * r}
                  fill="none"
                  stroke="currentColor"
                />
              ) : (
                <polygon
                  key={r}
                  points={axes
                    .map((_, i) => {
                      const p = point(i, n, r)
                      return `${p.x},${p.y}`
                    })
                    .join(" ")}
                  fill="none"
                  stroke="currentColor"
                />
              ),
            )}
            {axes.map((ax, i) => {
              const p = point(i, n, 1)
              return (
                <line
                  key={ax.key}
                  x1={C}
                  y1={C}
                  x2={p.x}
                  y2={p.y}
                  stroke="currentColor"
                />
              )
            })}
          </svg>

          {axes.map((ax, i) => {
            const p = point(i, n, 1.1)
            const cos = Math.cos(p.a)
            const sin = Math.sin(p.a)
            const tx = Math.abs(cos) < 0.2 ? "-50%" : cos > 0 ? "0%" : "-100%"
            const ty = Math.abs(sin) < 0.2 ? "-50%" : sin > 0 ? "0%" : "-100%"
            const align =
              Math.abs(cos) < 0.2 ? "center" : cos > 0 ? "start" : "end"
            return (
              <span
                key={ax.key}
                aria-hidden="true"
                data-align={align}
                className={styles.axisLabel}
                style={{
                  left: toPct(p.x),
                  top: toPct(p.y),
                  transform: `translate(${tx}, ${ty})`,
                }}
              >
                {ax.label}
              </span>
            )
          })}

          {series.map((s, si) => {
            const color = s.color ?? fallbackColor(si)
            const pts = axes.map((ax, i) =>
              point(i, n, ratioOf(s.values[ax.key] ?? 0)),
            )
            return (
              <div
                key={s.name}
                data-series=""
                data-i={si}
                className={styles.series}
                style={
                  {
                    "--radar-color": color,
                    "--radar-delay": `${si * 120}ms`,
                  } as React.CSSProperties
                }
              >
                <svg
                  viewBox={`0 0 ${SIZE} ${SIZE}`}
                  className={styles.layer}
                  aria-hidden="true"
                >
                  <polygon
                    className={styles.area}
                    points={pts.map((p) => `${p.x},${p.y}`).join(" ")}
                    fill={color}
                    stroke={color}
                    strokeWidth={1.5}
                    strokeLinejoin="round"
                  />
                </svg>
                {pts.map((p, ai) => {
                  const ax = axes[ai]
                  const value = formatValue(s.values[ax.key] ?? 0)
                  return (
                    <span
                      key={ax.key}
                      data-point=""
                      tabIndex={0}
                      role="img"
                      aria-label={`${s.name}, ${ax.label}: ${value}`}
                      className={styles.point}
                      style={{ left: toPct(p.x), top: toPct(p.y) }}
                    >
                      <span
                        data-dot=""
                        className={styles.dot}
                        style={{ borderColor: color }}
                      />
                      <span
                        data-tip=""
                        aria-hidden="true"
                        className={styles.tip}
                      >
                        <span className={styles.tipName}>
                          <span
                            className={styles.tipSwatch}
                            style={{ background: color }}
                          />
                          {s.name}
                        </span>
                        <span className={styles.tipRow}>
                          {ax.label}:{" "}
                          <span className={styles.tipValue}>{value}</span>
                        </span>
                      </span>
                    </span>
                  )
                })}
              </div>
            )
          })}
        </div>
      </div>

      {showLegend && series.length > 0 && (
        <ul className={styles.legend} aria-hidden="true">
          {series.map((s, si) => (
            <li key={s.name} data-legend={si} className={styles.legendItem}>
              <span
                className={styles.legendSwatch}
                style={{ background: s.color ?? fallbackColor(si) }}
              />
              {s.name}
            </li>
          ))}
        </ul>
      )}

      <table className={styles.srOnly}>
        <caption>{title}</caption>
        <thead>
          <tr>
            <th scope="col">{axisHeader}</th>
            {series.map((s) => (
              <th key={s.name} scope="col">
                {s.name}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {axes.map((ax) => (
            <tr key={ax.key}>
              <th scope="row">{ax.label}</th>
              {series.map((s) => (
                <td key={s.name}>{formatValue(s.values[ax.key] ?? 0)}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
