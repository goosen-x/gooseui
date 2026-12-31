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

/** Runs your handler and then the one of the chart */
const both =
  <E,>(yours: ((event: E) => void) | undefined, own: (event: E) => void) =>
  (event: E) => {
    yours?.(event)
    own(event)
  }

/** Shows the exact number of one point: under the mouse, under a finger or picked with the arrow keys */
export function SparklinePlot({
  stops,
  classNames,
  children,
  onPointerMove,
  onPointerDown,
  onPointerCancel,
  onMouseLeave,
  onFocus,
  onBlur,
  onKeyDown,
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
    // The plot and not the chart: a padding would point at the neighbour
    const box = event.currentTarget.firstElementChild!.getBoundingClientRect()
    show(Math.round(((event.clientX - box.left) / box.width) * last))
  }
  const press = (event: PointerEvent<HTMLDivElement>) => {
    // A finger leaves no hover behind, so the next touch anywhere hides the number
    window.addEventListener("pointerdown", hide, { capture: true, once: true })
    follow(event)
  }
  const pick = (event: KeyboardEvent) => {
    if (event.key === "Escape") return hide()
    const at = index ?? last
    const next = {
      ArrowLeft: at - 1,
      ArrowRight: at + 1,
      Home: 0,
      End: last,
    }[event.key]
    // With Ctrl, Shift, Alt or Cmd the key belongs to the browser
    if (
      next === undefined ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey ||
      event.metaKey
    )
      return
    event.preventDefault()
    show(next)
  }

  return (
    <div
      role="img"
      tabIndex={0}
      {...props}
      onPointerMove={both(onPointerMove, follow)}
      onPointerDown={both(onPointerDown, press)}
      // The finger scrolls the page: the chart is not what it was after
      onPointerCancel={both(onPointerCancel, hide)}
      // Only for the mouse: after a touch the number stays
      onMouseLeave={both(onMouseLeave, hide)}
      onFocus={both(onFocus, (event) => {
        // Only for the keyboard: shows that the arrow keys have something to move
        if (event.currentTarget.matches(":focus-visible")) show(last)
      })}
      onKeyDown={both(onKeyDown, pick)}
      onBlur={both(onBlur, hide)}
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
