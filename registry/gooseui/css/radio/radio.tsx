import type * as React from "react"
import styles from "./radio.module.css"

export type RadioProps = React.ComponentProps<"input">

/**
 * A native radio input that works without JavaScript.
 * The circle is drawn with SVG: CSS boxes with border-radius get pixel-snapped
 * separately on each axis under page zoom and turn into ovals, vectors do not.
 */
export function Radio({ className, ...props }: RadioProps) {
  return (
    <span
      data-slot="radio"
      className={[styles.root, className].filter(Boolean).join(" ")}
    >
      <input {...props} type="radio" className={styles.input} />
      <svg viewBox="0 0 16 16" aria-hidden="true" className={styles.icon}>
        <circle className={styles.ring} cx="8" cy="8" r="7.5" strokeWidth="1" />
        <circle className={styles.dot} cx="8" cy="8" r="0" />
      </svg>
    </span>
  )
}
