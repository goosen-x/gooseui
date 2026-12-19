import * as React from "react"
import styles from "./chart.module.css"

const cx = (...names: (string | false | null | undefined)[]) =>
  names.filter(Boolean).join(" ")

/**
 * Line, area and bar charts drawn as inline SVG on the server. No JavaScript:
 * every point or bar gets its own small tooltip, rendered on the server inside
 * an HTML overlay and revealed by CSS (:hover, :focus-visible); the draw-in
 * animation is CSS too (chart.module.css). Colors come from --chart-1..5 of the shadcn theme.
 * A hidden table repeats the data for screen readers.
 */

export type ChartSeries = {
  name: string
  /** One value per category; null leaves a gap in a line */
  values: (number | null)[]
  /** Any CSS color; defaults to --chart-1..5 */
  color?: string
}

export type ChartProps = Omit<React.ComponentProps<"figure">, "children"> & {
  type?: "line" | "area" | "bar"
  /** X axis labels */
  categories: string[]
  series: ChartSeries[]
  /** Line and area: "smooth" draws a monotone curve */
  curve?: "linear" | "smooth"
  /** Approximate number of Y ticks */
  ticks?: number
  showGrid?: boolean
  showLegend?: boolean
  /** Dots on line and area points */
  showDots?: boolean
  /** Small tooltip at each point or bar on hover and keyboard focus */
  tooltip?: boolean
  formatValue?: (value: number) => string
  /** Accessible name; also the caption of the hidden data table */
  title?: string
  /** Header of the first column of the hidden table */
  categoryHeader?: string
  /** SVG coordinate width. Text scales with the box, a smaller number gives larger text */
  width?: number
  /** SVG coordinate height; the box keeps width : height */
  height?: number
  /** Draw-in animation duration, ms; 0 turns it off */
  duration?: number
}

const color = (s: ChartSeries, i: number) =>
  s.color ?? `var(--chart-${(i % 5) + 1})`

const round = (n: number) => Math.round(n * 100) / 100

/** Rounded tick values covering [min, max] */
function niceTicks(min: number, max: number, count: number) {
  if (min === max) {
    max = min + 1
  }
  const raw = (max - min) / Math.max(1, count)
  const pow = 10 ** Math.floor(Math.log10(raw))
  const f = raw / pow
  const step = (f <= 1 ? 1 : f <= 2 ? 2 : f <= 5 ? 5 : 10) * pow
  const lo = Math.floor(min / step) * step
  const hi = Math.ceil(max / step) * step
  const out: number[] = []
  for (let v = lo; v <= hi + step / 2; v += step) out.push(round(v))
  return out
}

type Pt = { x: number; y: number }

/** Monotone cubic (Fritsch-Carlson) path through the points */
function smoothPath(p: Pt[]) {
  const n = p.length
  if (n < 3)
    return p
      .map((q, i) => `${i ? "L" : "M"}${round(q.x)} ${round(q.y)}`)
      .join("")
  const dx: number[] = []
  const m: number[] = []
  for (let i = 0; i < n - 1; i++) {
    dx.push(p[i + 1].x - p[i].x)
    m.push((p[i + 1].y - p[i].y) / dx[i])
  }
  const t: number[] = [m[0]]
  for (let i = 1; i < n - 1; i++)
    t.push(m[i - 1] * m[i] <= 0 ? 0 : (m[i - 1] + m[i]) / 2)
  t.push(m[n - 2])
  for (let i = 0; i < n - 1; i++) {
    if (m[i] === 0) {
      t[i] = 0
      t[i + 1] = 0
      continue
    }
    const a = t[i] / m[i]
    const b = t[i + 1] / m[i]
    const s = a * a + b * b
    if (s > 9) {
      const k = 3 / Math.sqrt(s)
      t[i] = k * a * m[i]
      t[i + 1] = k * b * m[i]
    }
  }
  let d = `M${round(p[0].x)} ${round(p[0].y)}`
  for (let i = 0; i < n - 1; i++) {
    const h = dx[i] / 3
    d += `C${round(p[i].x + h)} ${round(p[i].y + t[i] * h)} ${round(p[i + 1].x - h)} ${round(p[i + 1].y - t[i + 1] * h)} ${round(p[i + 1].x)} ${round(p[i + 1].y)}`
  }
  return d
}

/** Splits a series into runs without gaps */
function runs(values: (number | null)[], pt: (i: number, v: number) => Pt) {
  const out: Pt[][] = []
  let cur: Pt[] = []
  values.forEach((v, i) => {
    if (v == null) {
      if (cur.length) out.push(cur)
      cur = []
    } else cur.push(pt(i, v))
  })
  if (cur.length) out.push(cur)
  return out
}

export function Chart({
  type = "line",
  categories,
  series,
  curve = "smooth",
  ticks = 5,
  showGrid = true,
  showLegend = true,
  showDots = true,
  tooltip = true,
  formatValue = (v) => String(v),
  title = "Chart",
  categoryHeader = "Category",
  width = 600,
  height = 300,
  duration = 900,
  className,
  style,
  ...props
}: ChartProps) {
  const left = 44
  const right = 12
  const top = 12
  const bottom = 28
  const plotW = width - left - right
  const plotH = height - top - bottom
  const n = Math.max(1, categories.length)
  const band = plotW / n

  const all = series
    .flatMap((s) => s.values)
    .filter((v): v is number => v != null)
  const lo = Math.min(0, ...all)
  const hi = Math.max(0, ...all)
  const tickValues = niceTicks(lo, hi, ticks)
  const dMin = tickValues[0]
  const dMax = tickValues[tickValues.length - 1]
  const y = (v: number) => top + plotH - ((v - dMin) / (dMax - dMin)) * plotH
  const x = (i: number) => left + band * (i + 0.5)
  const zero = y(0)
  const uid = React.useId()

  const bars = type === "bar"
  const groupW = band * 0.7
  const barW = groupW / Math.max(1, series.length)

  // Show about 8 labels at most, so they do not collide
  const labelStep = Math.ceil(n / 8)

  return (
    <figure
      data-slot="chart"
      className={cx(styles.root, className)}
      style={
        {
          ...style,
          "--chart-duration": `${duration}ms`,
        } as React.CSSProperties
      }
      {...props}
    >
      <div className={styles.plot}>
        <svg
          viewBox={`0 0 ${width} ${height}`}
          role="img"
          aria-label={title}
          className={styles.svg}
        >
          {showGrid &&
            tickValues.map((v) => (
              <line
                key={v}
                x1={left}
                x2={width - right}
                y1={y(v)}
                y2={y(v)}
                stroke="var(--border)"
                strokeDasharray={v === 0 ? undefined : "3 3"}
              />
            ))}
          {tickValues.map((v) => (
            <text
              key={v}
              x={left - 8}
              y={y(v)}
              textAnchor="end"
              dominantBaseline="middle"
              fontSize={11}
              fill="var(--muted-foreground)"
            >
              {formatValue(v)}
            </text>
          ))}
          {categories.map((c, i) =>
            i % labelStep === 0 ? (
              <text
                key={c}
                x={x(i)}
                y={height - bottom + 18}
                textAnchor="middle"
                fontSize={11}
                fill="var(--muted-foreground)"
              >
                {c}
              </text>
            ) : null,
          )}

          {series.map((s, si) => {
            const c = color(s, si)
            if (bars) {
              return (
                <g key={s.name} data-s={si} className={styles.series}>
                  {s.values.map((v, i) => {
                    if (v == null) return null
                    const x0 = x(i) - groupW / 2 + barW * si + 1
                    const yv = y(v)
                    return (
                      <rect
                        key={i}
                        className={styles.bar}
                        data-neg={v < 0 ? "" : undefined}
                        x={round(x0)}
                        y={round(Math.min(yv, zero))}
                        width={round(Math.max(1, barW - 2))}
                        height={round(Math.max(1, Math.abs(zero - yv)))}
                        rx={3}
                        fill={c}
                      />
                    )
                  })}
                </g>
              )
            }
            const pt = (i: number, v: number) => ({ x: x(i), y: y(v) })
            const path = (p: Pt[]) =>
              curve === "smooth"
                ? smoothPath(p)
                : p
                    .map(
                      (q, i) => `${i ? "L" : "M"}${round(q.x)} ${round(q.y)}`,
                    )
                    .join("")
            return (
              <g key={s.name} data-s={si} className={styles.series}>
                {runs(s.values, pt).map((r) => {
                  const d = path(r)
                  return (
                    <React.Fragment key={`${r[0].x}`}>
                      {type === "area" && (
                        <path
                          className={styles.area}
                          d={`${d}L${round(r[r.length - 1].x)} ${round(zero)}L${round(r[0].x)} ${round(zero)}Z`}
                          fill={`url(#${uid}-${si})`}
                        />
                      )}
                      <path
                        className={styles.line}
                        d={d}
                        pathLength={1}
                        fill="none"
                        stroke={c}
                        strokeWidth={2}
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </React.Fragment>
                  )
                })}
              </g>
            )
          })}

          {type === "area" && (
            <defs>
              {series.map((s, si) => (
                <linearGradient
                  key={s.name}
                  id={`${uid}-${si}`}
                  x1="0"
                  x2="0"
                  y1="0"
                  y2="1"
                >
                  <stop
                    offset="0%"
                    stopColor={color(s, si)}
                    stopOpacity={0.35}
                  />
                  <stop
                    offset="100%"
                    stopColor={color(s, si)}
                    stopOpacity={0.02}
                  />
                </linearGradient>
              ))}
            </defs>
          )}

          {!bars &&
            showDots &&
            categories.map((c, i) =>
              series.map((s, si) => {
                const v = s.values[i]
                if (v == null) return null
                return (
                  <circle
                    key={`${c}-${s.name}`}
                    cx={x(i)}
                    cy={y(v)}
                    r={3.5}
                    fill="var(--background)"
                    stroke={color(s, si)}
                    strokeWidth={2}
                  />
                )
              }),
            )}
        </svg>

        {tooltip && (
          <div className={styles.overlay}>
            {series.map((s, si) =>
              categories.map((c, i) => {
                const v = s.values[i]
                if (v == null) return null
                const value = formatValue(v)
                // Target box in SVG units: a fixed 24px circle for points, the bar itself for bars
                const cx = x(i)
                const yv = y(v)
                const x0 = cx - groupW / 2 + barW * si + 1
                const box = bars
                  ? {
                      l: x0,
                      t: Math.min(yv, zero),
                      w: Math.max(1, barW - 2),
                      h: Math.max(1, Math.abs(zero - yv)),
                    }
                  : { l: cx, t: yv, w: 0, h: 0 }
                // Tooltip placement, decided on the server (about 66px tall)
                const tipH = 66
                const edgeTop = bars ? box.t : yv
                const edgeBottom = bars ? box.t + box.h : yv
                const gap = bars ? 6 : 14
                const p =
                  v < 0 && bars
                    ? height - bottom - edgeBottom >= tipH + gap
                      ? "bottom"
                      : edgeTop >= tipH + gap
                        ? "top"
                        : cx < width / 2
                          ? "right"
                          : "left"
                    : edgeTop - top >= tipH + gap
                      ? "top"
                      : height - bottom - edgeBottom >= tipH + gap
                        ? "bottom"
                        : cx < width / 2
                          ? "right"
                          : "left"
                const h =
                  cx < width * 0.14 ? "start" : cx > width * 0.86 ? "end" : ""
                const style: React.CSSProperties = bars
                  ? {
                      left: `${round((box.l / width) * 100)}%`,
                      top: `${round((box.t / height) * 100)}%`,
                      width: `${round((box.w / width) * 100)}%`,
                      height: `${round((box.h / height) * 100)}%`,
                    }
                  : {
                      left: `${round((cx / width) * 100)}%`,
                      top: `${round((yv / height) * 100)}%`,
                    }
                return (
                  <div
                    key={`${s.name}-${c}`}
                    data-pt=""
                    data-kind={bars ? "bar" : "point"}
                    role="group"
                    aria-label={`${s.name}, ${c}: ${value}`}
                    tabIndex={0}
                    className={styles.point}
                    style={style}
                  >
                    {!bars && (
                      <span
                        aria-hidden="true"
                        className={styles.ring}
                        style={{ borderColor: color(s, si) }}
                      />
                    )}
                    <div
                      aria-hidden="true"
                      data-p={p}
                      data-h={h || undefined}
                      className={styles.tip}
                    >
                      <div className={styles.tipName}>
                        <span
                          className={styles.swatch}
                          style={{ background: color(s, si) }}
                        />
                        {s.name}
                      </div>
                      <div className={styles.tipValue}>{value}</div>
                      <div className={styles.tipCategory}>{c}</div>
                    </div>
                  </div>
                )
              }),
            )}
          </div>
        )}
      </div>

      {showLegend && series.length > 0 && (
        <ul className={styles.legend}>
          {series.map((s, si) => (
            <li key={s.name} data-legend={si} className={styles.legendItem}>
              <span
                aria-hidden="true"
                className={styles.swatch}
                style={{ background: color(s, si) }}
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
            <th scope="col">{categoryHeader}</th>
            {series.map((s) => (
              <th key={s.name} scope="col">
                {s.name}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {categories.map((c, i) => (
            <tr key={c}>
              <th scope="row">{c}</th>
              {series.map((s) => (
                <td key={s.name}>
                  {s.values[i] == null
                    ? ""
                    : formatValue(s.values[i] as number)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </figure>
  )
}
