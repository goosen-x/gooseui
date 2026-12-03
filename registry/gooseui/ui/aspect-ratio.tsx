import type * as React from "react"
import { cn } from "@/lib/utils"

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

const FIT = {
  cover: "[&>img]:object-cover [&>video]:object-cover",
  contain: "[&>img]:object-contain [&>video]:object-contain",
  fill: "[&>img]:object-fill [&>video]:object-fill",
} as const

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
      className={cn(
        "relative w-full overflow-hidden [&>canvas]:size-full [&>iframe]:size-full [&>img]:size-full [&>picture]:block [&>picture]:size-full [&>picture>img]:size-full [&>picture>img]:object-cover [&>video]:size-full",
        FIT[fit],
        className,
      )}
      style={{ aspectRatio: String(ratio), ...style }}
      {...props}
    />
  )
}

export { AspectRatio }
