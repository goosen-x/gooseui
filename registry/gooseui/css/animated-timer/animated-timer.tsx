import { useId } from "react"
import styles from "./animated-timer.module.css"

const cx = (...names: (string | false | null | undefined)[]) =>
  names.filter(Boolean).join(" ")

import { AnimatedTimerTicker } from "./animated-timer.client"

const DIGITS = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9]

// The ticker only writes data-v="0..9" on every slot; CSS moves the strip
// and enlarges the current digit, so React never re-renders on a tick
interface AnimatedTimerProps {
  className?: string
  showSeconds?: boolean
  use24Hour?: boolean
}

export function AnimatedTimer({
  className,
  showSeconds = true,
  use24Hour = true,
}: AnimatedTimerProps) {
  const id = useId()
  const pattern = showSeconds ? "00:00:00" : "00:00"

  return (
    <div
      id={id}
      data-slot="animated-timer"
      className={cx(styles.root, className)}
    >
      <span className={styles.srOnly} data-text="" />
      <div aria-hidden="true" className={styles.face}>
        {pattern.split("").map((char, index) =>
          char === ":" ? (
            <div key={index} className={styles.colon}>
              <span>:</span>
            </div>
          ) : (
            <div key={index} data-v="" className={styles.slot}>
              <div data-strip="" className={styles.strip}>
                {DIGITS.map((digit) => (
                  <div key={digit} data-digit={digit} className={styles.digit}>
                    <span>{digit}</span>
                  </div>
                ))}
              </div>
            </div>
          ),
        )}
      </div>
      <AnimatedTimerTicker
        targetId={id}
        showSeconds={showSeconds}
        use24Hour={use24Hour}
      />
    </div>
  )
}
