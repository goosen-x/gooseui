import type * as React from "react"
import styles from "./hover-scroll-screenshot.module.css"

const cx = (...names: (string | false | null | undefined)[]) =>
  names.filter(Boolean).join(" ")

export type HoverScrollVariant = "glide" | "bounce" | "zoom"

export type HoverScrollScreenshotProps = Omit<
  React.ComponentProps<"div">,
  "children"
> & {
  /** Tall screenshot URL */
  src: string
  /** Alternative text, also used as the accessible name of the frame */
  alt: string
  /** Motion style */
  variant?: HoverScrollVariant
  /** Time to scroll from top to bottom, ms */
  duration?: number
  /** How many times faster the way back is */
  returnSpeedup?: number
  /** Extra classes for the <img> */
  imageClassName?: string
}

// The frame is a size container, so 100cqh is its height and 100% in
// translate is the image height: the end offset needs no measuring.
/** A tall screenshot that scrolls inside its frame on hover or focus. CSS only. */
export function HoverScrollScreenshot({
  src,
  alt,
  variant = "glide",
  duration = 6000,
  returnSpeedup = 6,
  imageClassName,
  className,
  style,
  ...props
}: HoverScrollScreenshotProps) {
  return (
    <div
      tabIndex={0}
      role="img"
      aria-label={alt}
      data-slot="hover-scroll-screenshot"
      data-variant={variant}
      className={cx(styles.frame, className)}
      style={
        {
          "--hss-in": `${duration}ms`,
          "--hss-out": `${duration / Math.max(returnSpeedup, 0.01)}ms`,
          ...style,
        } as React.CSSProperties
      }
      {...props}
    >
      <div className={styles.track}>
        <img
          src={src}
          alt=""
          draggable={false}
          className={cx(styles.image, imageClassName)}
        />
      </div>
    </div>
  )
}
