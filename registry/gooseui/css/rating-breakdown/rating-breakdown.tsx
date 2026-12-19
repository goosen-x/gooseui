import type * as React from "react"
import styles from "./rating-breakdown.module.css"

const cx = (...names: (string | false | null | undefined)[]) =>
  names.filter(Boolean).join(" ")

import { Rating, type RatingShape } from "../rating/rating"
import { SlidingNumber } from "../sliding-number/sliding-number"

/**
 * Vote counts per score. An array is ordered from the lowest score:
 * `[ones, twos, threes, fours, fives]`. An object is keyed by score.
 */
export type RatingCounts = number[] | Record<number, number>

export type RatingBreakdownLabels = {
  /** Text under the average, e.g. "128 ratings" */
  total: (total: number) => string
  /** Accessible description of one row */
  row: (score: number, count: number, percent: number) => string
  /** Accessible name of the stars next to the average */
  summary: (average: number, max: number) => string
}

export type RatingBreakdownProps = Omit<
  React.ComponentProps<"div">,
  "children"
> & {
  counts: RatingCounts
  /** Highest score. Defaults to the array length or 5 */
  max?: number
  shape?: RatingShape
  /** Formats the large average number */
  formatAverage?: (average: number) => string
  /** Formats the vote count at the end of each row */
  formatCount?: (count: number) => string
  /**
   * Grow the bars from zero once, when the block first renders. Where
   * @starting-style is unsupported, or with reduced motion, the bars are full.
   */
  animate?: boolean
  labels?: Partial<RatingBreakdownLabels>
}

const defaultLabels: RatingBreakdownLabels = {
  total: (total) =>
    `${total.toLocaleString("en-US")} ${total === 1 ? "rating" : "ratings"}`,
  row: (score, count, percent) =>
    `${score} stars: ${count} (${Math.round(percent)}%)`,
  summary: (average, max) => `Average ${average.toFixed(1)} out of ${max}`,
}

// Bars are full by default. On first paint they grow from 0 (@starting-style),
// each row a little later than the one above. No JS involved.
function countFor(counts: RatingCounts, score: number) {
  const raw = Array.isArray(counts) ? counts[score - 1] : counts[score]
  return Number.isFinite(raw) && raw > 0 ? raw : 0
}

export function RatingBreakdown({
  counts,
  max: maxProp,
  shape = "star",
  formatAverage = (average) => average.toFixed(1),
  formatCount = (count) => count.toLocaleString("en-US"),
  animate = true,
  labels: labelsProp,
  className,
  ...rest
}: RatingBreakdownProps) {
  const labels = { ...defaultLabels, ...labelsProp }
  const max = maxProp ?? (Array.isArray(counts) ? counts.length : 5)
  const scores = Array.from({ length: max }, (_, i) => max - i)

  let total = 0
  let sum = 0
  for (const score of scores) {
    const count = countFor(counts, score)
    total += count
    sum += count * score
  }
  const average = total > 0 ? sum / total : 0

  return (
    <div
      data-animate={animate ? "" : undefined}
      data-slot="rating-breakdown"
      className={cx(styles.root, className)}
      {...rest}
    >
      <div className={styles.summary}>
        <SlidingNumber
          value={average}
          text={formatAverage(average)}
          className={styles.average}
        />
        <Rating
          readOnly
          value={average}
          max={max}
          shape={shape}
          size="sm"
          labels={{ summary: labels.summary }}
        />
        <SlidingNumber
          value={total}
          text={labels.total(total)}
          className={styles.total}
        />
      </div>

      <ul className={styles.rows}>
        {scores.map((score, i) => {
          const count = countFor(counts, score)
          const percent = total > 0 ? (count / total) * 100 : 0
          return (
            <li key={score} className={styles.row}>
              <span className={styles.srOnly}>
                {labels.row(score, count, percent)}
              </span>
              <span aria-hidden="true" className={styles.score}>
                {score}
              </span>
              <span aria-hidden="true" className={styles.track}>
                <span
                  className={styles.bar}
                  style={
                    {
                      inlineSize: `${percent}%`,
                      "--rb-i": i,
                    } as React.CSSProperties
                  }
                />
              </span>
              <span aria-hidden="true" className={styles.count}>
                <SlidingNumber
                  value={count}
                  text={formatCount(count)}
                  className={styles.countNumber}
                />
              </span>
            </li>
          )
        })}
      </ul>
    </div>
  )
}
