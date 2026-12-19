import type * as React from "react"

import styles from "./step-progress.module.css"

const cx = (...names: (string | false | null | undefined)[]) =>
  names.filter(Boolean).join(" ")

export type StepProgressProps = Omit<
  React.ComponentProps<"div">,
  "children"
> & {
  /** Current step, starting from 1 */
  step: number
  /** Total number of steps */
  total: number
  /** Show the percentage on the right */
  showPercent?: boolean
  /** Show the "04 / 05" counter on the left */
  showCounter?: boolean
  /** Run the dashes on the completed part */
  animated?: boolean
  /** Accessible label. `{step}` and `{total}` are replaced */
  label?: string
}

const pad = (n: number) => String(n).padStart(2, "0")

function StepProgress({
  step,
  total,
  showPercent = true,
  showCounter = true,
  animated = true,
  label = "Step {step} of {total}",
  className,
  ...props
}: StepProgressProps) {
  const safeTotal = Math.max(total, 1)
  const current = Math.min(Math.max(Math.round(step), 0), safeTotal)
  const pct = Math.round((current / safeTotal) * 100)
  const text = label
    .replace("{step}", String(current))
    .replace("{total}", String(safeTotal))

  return (
    <div
      data-slot="step-progress"
      className={cx(styles.root, className)}
      {...props}
    >
      {showCounter && (
        <span aria-hidden className={styles.counter}>
          <span className={styles.current}>{pad(current)}</span> /{" "}
          {pad(safeTotal)}
        </span>
      )}
      <div
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={pct}
        aria-valuetext={text}
        aria-label={text}
        className={styles.track}
      >
        <div className={styles.rail} />
        <div className={styles.fill} style={{ inlineSize: `${pct}%` }}>
          <div
            className={styles.dashes}
            data-animated={animated || undefined}
          />
        </div>
        <span
          aria-hidden
          className={styles.thumb}
          style={{ insetInlineStart: `${pct}%` }}
        />
      </div>
      {showPercent && (
        <span aria-hidden className={styles.percent}>
          {pct}%
        </span>
      )}
    </div>
  )
}

export { StepProgress }
