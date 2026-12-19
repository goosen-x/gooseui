import type { ComponentProps, CSSProperties } from "react"
import styles from "./marquee.module.css"

const cx = (...names: (string | false | null | undefined)[]) =>
  names.filter(Boolean).join(" ")

import { MarqueeBrake } from "./marquee.client"

export type MarqueeProps = ComponentProps<"div"> & {
  /** Seconds for one copy of the content to scroll past */
  duration?: number
  /** How many copies of the content to render. One copy must be at least as wide (tall) as the container */
  repeat?: number
  /** Move right (or down when vertical) instead of left (up) */
  reverse?: boolean
  vertical?: boolean
  pauseOnHover?: boolean
  /** Milliseconds the ticker takes to slow down and speed up again on hover or focus */
  stopDuration?: number
  /** Space between items, number in px or any CSS length */
  gap?: number | string
  /** Width of the faded edges, px. 0 disables the mask */
  fade?: number
}

function toLength(value: number | string) {
  return typeof value === "number" ? `${value / 16}rem` : value
}

export function Marquee({
  duration = 20,
  repeat = 2,
  reverse = false,
  vertical = false,
  pauseOnHover = false,
  stopDuration = 500,
  gap = 32,
  fade = 48,
  className,
  style,
  children,
  ...props
}: MarqueeProps) {
  const copies = Math.max(2, Math.round(repeat))
  const edge = vertical ? "to bottom" : "to right"
  const mask =
    fade > 0
      ? `linear-gradient(${edge}, transparent, #000 ${fade / 16}rem, #000 calc(100% - ${fade / 16}rem), transparent)`
      : undefined

  return (
    <div
      data-vertical={vertical || undefined}
      data-pause-on-hover={pauseOnHover || undefined}
      data-slot="marquee"
      className={cx(styles.root, className)}
      style={
        {
          maskImage: mask,
          WebkitMaskImage: mask,
          "--marquee-gap": toLength(gap),
          "--marquee-copies": copies,
          "--marquee-duration": `${Math.max(duration, 0.1)}s`,
          "--marquee-direction": reverse ? "reverse" : "normal",
          ...style,
        } as CSSProperties
      }
      {...props}
    >
      <MarqueeBrake stopDuration={stopDuration} onHover={pauseOnHover} />
      <div data-marquee-track="" className={styles.track}>
        {Array.from({ length: copies }, (_, i) => (
          <div
            key={i}
            data-clone={i > 0 || undefined}
            aria-hidden={i > 0 || undefined}
            inert={i > 0 || undefined}
            className={styles.copy}
          >
            {children}
          </div>
        ))}
      </div>
    </div>
  )
}
