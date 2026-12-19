import type * as React from "react"
import styles from "./aspect-ratio.module.css"

/**
 * Box with a fixed aspect ratio. Server component, no JavaScript: it is the
 * CSS `aspect-ratio` property. Direct <img>, <video>, <iframe>, <picture> and
 * <canvas> children fill the box and are cropped with `object-fit`.
 */

export type AspectRatioProps = React.ComponentProps<"div"> & {
  /** Width divided by height: 16 / 9, "16/9" or "4 / 3". Default 1 */
  ratio?: number | string
  /** How a direct media child fits the box */
  fit?: "cover" | "contain" | "fill"
}

function AspectRatio({
  ratio = 1,
  fit = "cover",
  className,
  style,
  ...props
}: AspectRatioProps) {
  return (
    <div
      data-slot="aspect-ratio"
      data-fit={fit}
      className={[styles.box, className].filter(Boolean).join(" ")}
      style={{ aspectRatio: String(ratio), ...style }}
      {...props}
    />
  )
}

export { AspectRatio }
