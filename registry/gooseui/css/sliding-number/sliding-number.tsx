import type { CSSProperties } from "react"
import styles from "./sliding-number.module.css"

const cx = (...names: (string | false | null | undefined)[]) =>
  names.filter(Boolean).join(" ")

interface SlidingNumberProps {
  value: number
  /** Ready-made text, e.g. "$1,250.00". Digits slide, other characters stay as they are */
  text?: string
  className?: string
  padStart?: number
  decimalSeparator?: string
  /** CSS transition for the digit columns, e.g. "transform 300ms ease-out" */
  transition?: string
}

// Each digit is a column 0..9 shifted by --d. When the value prop changes,
// React only updates --d and the CSS transition slides the column.
const DIGITS = ["0", "1", "2", "3", "4", "5", "6", "7", "8", "9"]

function SlidingDigit({
  digit,
  transition,
}: {
  digit: number
  transition?: string
}) {
  return (
    <span className={styles.digit}>
      <span
        className={styles.column}
        style={{ "--d": digit, transition } as CSSProperties}
      >
        {DIGITS.map((d) => (
          <span key={d} className={styles.glyph}>
            {d}
          </span>
        ))}
      </span>
    </span>
  )
}

function SlidingNumber({
  value,
  text,
  className,
  padStart = 0,
  decimalSeparator = ".",
  transition,
}: SlidingNumberProps) {
  const str = value.toString()
  const formatted = text ?? (padStart > 0 ? str.padStart(padStart, "0") : str)
  const chars = formatted.split("")

  return (
    <span data-slot="sliding-number" className={cx(styles.root, className)}>
      <span className={styles.srOnly}>{formatted}</span>
      <span aria-hidden="true" className={styles.chars}>
        {chars.map((char, index) => {
          const isDigit = /\d/.test(char)
          const isSeparator = char === decimalSeparator || char === ","
          // Key from the right, so the ones column keeps its node
          // when the number grows by a digit
          const key = `${chars.length - index}-${isDigit ? "d" : "s"}`

          if (isSeparator) {
            return (
              <span key={key} className={styles.separator}>
                {char}
              </span>
            )
          }

          if (isDigit) {
            return (
              <SlidingDigit
                key={key}
                digit={Number(char)}
                transition={transition}
              />
            )
          }

          return (
            <span key={key} className={styles.char}>
              {char}
            </span>
          )
        })}
      </span>
    </span>
  )
}

export { SlidingNumber, type SlidingNumberProps }
