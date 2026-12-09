import * as React from "react"
import { cn } from "@/lib/utils"

export interface DashedLineProps
  extends Omit<React.ComponentProps<"div">, "children"> {
  /** Default: "horizontal" */
  orientation?: "horizontal" | "vertical"
  /** "dashed" draws bars, "dotted" draws round dots `thickness` wide. Default: "dashed" */
  variant?: "dashed" | "dotted"
  /** Dash length in px (ignored for dotted). Default: 6 */
  dash?: number
  /** Gap between dashes or dots in px. Default: 4 */
  gap?: number
  /** Line thickness in px. Default: 1 */
  thickness?: number
  /** Fade length at each end, in percent of the line length. 0 disables. Default: 15 */
  fade?: number
  /** Move the dashes along the line, like a data flow. Default: false */
  animated?: boolean
  /** Dash speed in px per second. Default: 20 */
  speed?: number
  /** "forward" moves right / down, "reverse" moves left / up. Default: "forward" */
  direction?: "forward" | "reverse"
  /**
   * Optional label in the middle of the line ("OR", a date, a step name).
   * With a label the line becomes a separator for assistive tech.
   */
  label?: React.ReactNode
  /** Classes for the label wrapper */
  labelClassName?: string
}

const CSS = `
@keyframes gooseui-dashed-line-x { to { background-position-x: var(--dashed-period); } }
@keyframes gooseui-dashed-line-y { to { background-position-y: var(--dashed-period); } }
.gooseui-dashed-line[data-animated="true"] {
  animation: var(--dashed-name) var(--dashed-duration) linear infinite;
  animation-direction: var(--dashed-direction);
}
@media (prefers-reduced-motion: reduce) {
  .gooseui-dashed-line[data-animated="true"] { animation: none; }
}
`

type StrokeOptions = Required<
  Pick<
    DashedLineProps,
    | "orientation"
    | "variant"
    | "dash"
    | "gap"
    | "thickness"
    | "fade"
    | "animated"
    | "speed"
    | "direction"
  >
> & { fadeStart: boolean; fadeEnd: boolean; className?: string }

function Stroke({
  orientation,
  variant,
  dash,
  gap,
  thickness,
  fade,
  animated,
  speed,
  direction,
  fadeStart,
  fadeEnd,
  className,
}: StrokeOptions) {
  const horizontal = orientation === "horizontal"
  const axis = horizontal ? "to right" : "to bottom"
  const size = Math.max(thickness, 0.5)
  const dotted = variant === "dotted"
  const length = dotted ? size : Math.max(dash, 0.5)
  const period = length + Math.max(gap, 0)
  const edge = Math.min(Math.max(fade, 0), 50)
  const mask =
    edge > 0 && (fadeStart || fadeEnd)
      ? `linear-gradient(${axis}, ${fadeStart ? "transparent" : "black"}, black ${edge}%, black ${100 - edge}%, ${fadeEnd ? "transparent" : "black"})`
      : undefined
  const duration = speed > 0 ? period / speed : 0
  const r = size / 2

  return (
    <div
      data-animated={animated && duration > 0}
      className={cn(
        "gooseui-dashed-line shrink-0",
        horizontal ? "w-full" : "h-full self-stretch",
        className,
      )}
      style={
        {
          [horizontal ? "height" : "width"]: size,
          backgroundImage: dotted
            ? `radial-gradient(circle at ${r}px ${r}px, currentColor ${Math.max(r - 0.5, 0)}px, transparent ${r}px)`
            : `linear-gradient(${axis}, currentColor ${length}px, transparent ${length}px)`,
          backgroundSize: horizontal
            ? `${period}px ${size}px`
            : `${size}px ${period}px`,
          backgroundRepeat: horizontal ? "repeat-x" : "repeat-y",
          maskImage: mask,
          WebkitMaskImage: mask,
          "--dashed-period": `${period}px`,
          "--dashed-duration": `${duration}s`,
          "--dashed-name": horizontal
            ? "gooseui-dashed-line-x"
            : "gooseui-dashed-line-y",
          "--dashed-direction": direction === "reverse" ? "reverse" : "normal",
        } as React.CSSProperties
      }
    />
  )
}

/**
 * Dashed or dotted rule built from CSS gradients: soft faded ends, optional
 * "marching" animation for connectors and an optional centred label.
 * The colour is `currentColor`, so set it with a text-* class.
 */
export function DashedLine({
  orientation = "horizontal",
  variant = "dashed",
  dash = 6,
  gap = 4,
  thickness = 1,
  fade = 15,
  animated = false,
  speed = 20,
  direction = "forward",
  label,
  labelClassName,
  className,
  ...props
}: DashedLineProps) {
  const horizontal = orientation === "horizontal"
  const stroke = {
    orientation,
    variant,
    dash,
    gap,
    thickness,
    fade,
    animated,
    speed,
    direction,
  }
  const styleTag = (
    <style href="gooseui-dashed-line" precedence="default">
      {CSS}
    </style>
  )

  if (label == null) {
    return (
      <div
        aria-hidden="true"
        className={cn(
          "flex text-muted-foreground",
          horizontal ? "w-full" : "h-full self-stretch",
          className,
        )}
        {...props}
      >
        {styleTag}
        <Stroke {...stroke} fadeStart fadeEnd />
      </div>
    )
  }

  return (
    <div
      role="separator"
      aria-orientation={orientation}
      aria-label={typeof label === "string" ? label : undefined}
      className={cn(
        "flex items-center gap-3 text-muted-foreground",
        horizontal ? "w-full" : "h-full flex-col self-stretch",
        className,
      )}
      {...props}
    >
      {styleTag}
      <div className={cn("flex", horizontal ? "flex-1" : "min-h-0 flex-1")}>
        <Stroke {...stroke} fadeStart fadeEnd={false} />
      </div>
      <span
        className={cn(
          "shrink-0 text-xs font-medium tracking-wide uppercase",
          labelClassName,
        )}
      >
        {label}
      </span>
      <div className={cn("flex", horizontal ? "flex-1" : "min-h-0 flex-1")}>
        <Stroke {...stroke} fadeStart={false} fadeEnd />
      </div>
    </div>
  )
}
