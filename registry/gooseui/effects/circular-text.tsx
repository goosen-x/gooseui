import type { ComponentProps, CSSProperties, ReactNode } from "react"
import { cn } from "@/lib/utils"

export type CircularTextProps = Omit<ComponentProps<"div">, "children"> & {
  /** Text laid out along the circle. Also read by screen readers as one piece. */
  text: string
  /** Content in the middle of the circle. */
  children?: ReactNode
  /** Diameter in px. */
  size?: number
  /** Seconds per full turn. */
  duration?: number
  /** Direction of rotation. */
  direction?: "clockwise" | "counterclockwise"
  /** Pause the rotation while the pointer is over the component. */
  pauseOnHover?: boolean
  /** Appended after the text so the seam looks even, e.g. " • ". */
  separator?: string
  /** Classes for the ring with the letters: letter-spacing, uppercase, font size. */
  textClassName?: string
}

// One span per grapheme, each one covers the whole circle and is rotated by
// 360deg / n * i around the centre, the letter sits at the top edge.
// The ring turns with the `rotate` property, so it never fights `transform`.
const STYLES = `
.gooseui-ct {
  position: relative;
  display: inline-grid;
  place-items: center;
  flex-shrink: 0;
  width: var(--gooseui-ct-size);
  height: var(--gooseui-ct-size);
  border-radius: 9999px;
}
.gooseui-ct-ring {
  position: absolute;
  inset: 0;
  animation: gooseui-ct-spin calc(var(--gooseui-ct-duration) * 1s) linear infinite;
}
.gooseui-ct[data-direction="counterclockwise"] .gooseui-ct-ring {
  animation-direction: reverse;
}
.gooseui-ct[data-pause-on-hover]:hover .gooseui-ct-ring {
  animation-play-state: paused;
}
.gooseui-ct-char {
  position: absolute;
  inset: 0;
  line-height: 1;
  text-align: center;
  white-space: pre;
  transform: rotate(calc(360deg / var(--gooseui-ct-n) * var(--i)));
}
@keyframes gooseui-ct-spin {
  to {
    rotate: 360deg;
  }
}
@media (prefers-reduced-motion: reduce) {
  .gooseui-ct-ring {
    animation: none;
  }
}
`

/** Splits text into graphemes so emoji, flags and combined marks stay whole. */
function splitGraphemes(value: string): string[] {
  if (typeof Intl !== "undefined" && "Segmenter" in Intl) {
    const segmenter = new Intl.Segmenter(undefined, { granularity: "grapheme" })
    return Array.from(segmenter.segment(value), (part) => part.segment)
  }
  return Array.from(value)
}

export function CircularText({
  text,
  children,
  size = 160,
  duration = 10,
  direction = "clockwise",
  pauseOnHover = false,
  separator,
  className,
  textClassName,
  style,
  ...props
}: CircularTextProps) {
  const chars = splitGraphemes(separator ? text + separator : text)
  const count = chars.length

  const rootStyle = {
    "--gooseui-ct-size": `${size}px`,
    "--gooseui-ct-n": Math.max(count, 1),
    "--gooseui-ct-duration": duration,
    // Default font size follows the diameter; textClassName can override it
    fontSize: `${Math.round(size * 0.09 * 100) / 100}px`,
    ...style,
  } as CSSProperties

  return (
    <div
      {...props}
      data-slot="circular-text"
      data-direction={direction}
      data-pause-on-hover={pauseOnHover ? "" : undefined}
      className={cn("gooseui-ct text-foreground", className)}
      style={rootStyle}
    >
      <style href="gooseui-circular-text" precedence="default">
        {STYLES}
      </style>
      <span className="sr-only">{text}</span>
      <span aria-hidden="true" className={cn("gooseui-ct-ring", textClassName)}>
        {chars.map((char, index) => (
          <span
            key={index}
            className="gooseui-ct-char"
            style={{ "--i": index } as CSSProperties}
          >
            {char}
          </span>
        ))}
      </span>
      {children !== undefined && children !== null && (
        <div className="relative flex items-center justify-center">
          {children}
        </div>
      )}
    </div>
  )
}
