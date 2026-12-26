"use client"

import {
  type ComponentProps,
  type KeyboardEvent,
  type PointerEvent,
  useState,
} from "react"

export type SparklineStop = {
  label: string
  /** The number as it is written, or the words for a gap */
  text: string
  /** Percent of the plot, x from the left and y from the top. A gap has no y */
  x: number
  y: number | null
}

/** Shows the exact number of one point: under the mouse, under a finger or picked with the arrow keys */
export function SparklinePlot({
  stops,
  classNames,
  children,
  ...props
}: ComponentProps<"div"> & {
  stops: SparklineStop[]
  classNames: Record<"plot" | "dot" | "rail" | "tip" | "name", string>
}) {
  const [index, setIndex] = useState<number | null>(null)
  const last = stops.length - 1
  const stop = index === null ? undefined : stops[index]
  const show = (at: number) => setIndex(Math.min(Math.max(at, 0), last))
  const hide = () => setIndex(null)

  const follow = (event: PointerEvent<HTMLDivElement>) => {
    const box = event.currentTarget.getBoundingClientRect()
    show(Math.round(((event.clientX - box.left) / box.width) * last))
  }
  const pick = (event: KeyboardEvent) => {
    const at = index ?? last
    const next = {
      ArrowLeft: at - 1,
      ArrowRight: at + 1,
      Home: 0,
      End: last,
    }[event.key]
    // Alt or Cmd with an arrow belongs to the browser
    if (next === undefined || event.altKey || event.metaKey) return
    event.preventDefault()
    show(next)
  }

  return (
    <div
      role="img"
      tabIndex={0}
      {...props}
      onPointerMove={follow}
      onPointerDown={(event) => {
        // A finger leaves no hover behind, so the next touch anywhere hides the number
        window.addEventListener("pointerdown", hide, {
          capture: true,
          once: true,
        })
        follow(event)
      }}
      // Only for the mouse: after a touch the number stays
      onMouseLeave={hide}
      onFocus={(event) => {
        // Only for the keyboard: shows that the arrow keys have something to move
        if (event.currentTarget.matches(":focus-visible")) show(last)
      }}
      onKeyDown={pick}
      onBlur={hide}
    >
      <div className={classNames.plot}>
        {children}
        {stop && stop.y !== null && (
          <span
            className={classNames.dot}
            style={{
              insetInlineStart: `${stop.x}%`,
              insetBlockStart: `${stop.y}%`,
            }}
          />
        )}
        {stop && (
          // Slides by its own width too, so it never sticks out of the chart
          <span className={classNames.rail}>
            <span
              data-slot="sparkline-tip"
              className={classNames.tip}
              style={{
                marginInlineStart: `${stop.x}%`,
                translate: `-${stop.x}%`,
              }}
            >
              <span>{stop.text}</span>{" "}
              <span className={classNames.name}>{stop.label}</span>
            </span>
          </span>
        )}
      </div>
    </div>
  )
}
