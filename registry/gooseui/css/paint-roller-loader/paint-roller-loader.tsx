import type { ComponentProps, CSSProperties, ReactNode } from "react"
import styles from "./paint-roller-loader.module.css"

const cx = (...names: (string | false | null | undefined)[]) =>
  names.filter(Boolean).join(" ")

export type PaintRollerLoaderProps = Omit<ComponentProps<"div">, "children"> & {
  /** Width of the illustration in px, height scales with it */
  size?: number
  /** One stroke cycle, ms */
  duration?: number
  /** Visible caption under the roller */
  label?: ReactNode
  /** Screen reader text */
  srLabel?: string
}

// All geometry is in em, so one font-size scales the whole drawing
export function PaintRollerLoader({
  size = 160,
  duration = 2400,
  label,
  srLabel = "Loading",
  className,
  style,
  ...props
}: PaintRollerLoaderProps) {
  return (
    <div
      role="status"
      aria-live="polite"
      data-slot="paint-roller-loader"
      className={cx(styles.root, className)}
      style={style}
      {...props}
    >
      <div
        aria-hidden
        className={styles.roller}
        style={
          {
            fontSize: `${size / 12.4 / 16}rem`,
            "--pr-duration": `${duration}ms`,
          } as CSSProperties
        }
      >
        <div className={styles.strip}>
          <div className={styles.paint} />
        </div>
        <div className={styles.tool}>
          <div className={styles.bob}>
            <div className={styles.drum} />
            <div className={styles.arm} />
            <div className={styles.grip} />
          </div>
        </div>
      </div>
      {label ? (
        <div className={styles.label}>{label}</div>
      ) : (
        <span className={styles.srOnly}>{srLabel}</span>
      )}
    </div>
  )
}
