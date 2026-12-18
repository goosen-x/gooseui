"use client"

import * as React from "react"
import { cn } from "@/lib/utils"

/**
 * Slide to confirm. The user drags the handle to the end of the track to run
 * an action, so an accidental tap does nothing.
 *
 * The handle stretches from the start of the track and fills it on the way
 * (as in Base Web SlidingButton), springs back when released early, and its
 * arrow morphs into a check mark as it travels. If onComplete returns a
 * promise, a spinner shows until it settles; a rejected promise slides the
 * handle back. Enter or Space on the focused handle confirms without dragging
 * (on key release, so the hold time is known).
 *
 * onComplete receives a record of the gesture: the drag path for a pointer,
 * or hold time, focus source and isTrusted for a key. Send it with the form
 * and let the server judge whether it looks human. The record is a signal,
 * not a proof: anything the browser produces, a bot can produce too.
 *
 * Client component: dragging needs pointer events. Positions are written to
 * the DOM directly, React renders only when the status changes.
 */

export type SlideToConfirmThreshold = "low" | "high" | number

/** One sample of a drag: ms since press, x offset in px, y offset in px. */
export type SlideToConfirmPoint = [t: number, dx: number, dy: number]

/** How the handle got focus before a key confirmed it. */
export type SlideToConfirmFocusSource = "tab" | "pointer" | "script"

export type SlideToConfirmGesture =
  | {
      type: "pointer"
      /** Samples from pointerdown to release, first one is [0, 0, 0]. */
      trail: SlideToConfirmPoint[]
    }
  | {
      type: "keyboard"
      /** How long Enter or Space was held, in ms. */
      hold: number
      /** Tab, a click on the page, or neither (el.focus() from a script). */
      focus: SlideToConfirmFocusSource
      /** Time from focusing the handle to pressing the key, in ms. */
      focusToKey: number | null
      /** false when the key events were dispatched by a script. */
      trusted: boolean
    }

export type SlideToConfirmProps = Omit<
  React.ComponentProps<"div">,
  "children" | "onChange"
> & {
  /** Text on the track and accessible name of the handle. */
  label?: string
  /** Text inside the filled handle after confirming. Defaults to `label`. */
  completedLabel?: string
  /**
   * Share of the track the handle must pass to confirm: `low` (0.2),
   * `high` (0.8) or a number from 0 to 1.
   */
  threshold?: SlideToConfirmThreshold
  /** Slide back after this many ms once confirmed. Without it the button stays confirmed. */
  resetAfter?: number
  disabled?: boolean
  /** Show the spinner from outside, for example while a form is submitting. */
  loading?: boolean
  /**
   * Called once the handle passes the threshold, with a record of the gesture.
   * Return a promise to show the spinner until it settles; if it rejects, the
   * handle slides back.
   */
  onComplete?: (gesture: SlideToConfirmGesture) => unknown
}

type Status = "idle" | "loading" | "done"

// Last Tab press and last pointer press on the page, to tell how the handle
// got focus. One pair of capture listeners for all instances.
const inputLog = { tab: -1e9, pointer: -1e9, installed: false }
const installInputLog = () => {
  if (inputLog.installed || typeof document === "undefined") return
  inputLog.installed = true
  document.addEventListener(
    "keydown",
    (e) => {
      if (e.key === "Tab") inputLog.tab = performance.now()
    },
    true,
  )
  document.addEventListener(
    "pointerdown",
    () => {
      inputLog.pointer = performance.now()
    },
    true,
  )
}

const THRESHOLDS = { low: 0.2, high: 0.8 }

// Arrow → check mark: three shapes with the same number of points, the path
// is interpolated between them by progress
const SHAPES = [
  [8, 5, 15, 12, 8, 19], // arrow
  [7, 8, 12, 14, 17, 10], // midway
  [5, 12, 10, 17, 19, 7], // check mark
]
// Right to left: the arrow and the midway shape are mirrored, the check is not
const mirror = (pts: number[]) => pts.map((v, i) => (i % 2 === 0 ? 24 - v : v))
const SHAPES_RTL = [mirror(SHAPES[0]), mirror(SHAPES[1]), SHAPES[2]]

const lerp = (a: number, b: number, t: number) => a + (b - a) * t
const clamp = (v: number, min: number, max: number) =>
  Math.min(Math.max(v, min), max)

const iconPath = (p: number, shapes: number[][]) => {
  const seg = p <= 0.5 ? 0 : 1
  const t = clamp(seg === 0 ? p / 0.5 : (p - 0.5) / 0.5, 0, 1)
  const pts = shapes[seg].map((v, i) => lerp(v, shapes[seg + 1][i], t))
  return `M ${pts[0]} ${pts[1]} L ${pts[2]} ${pts[3]} L ${pts[4]} ${pts[5]}`
}

// Label fades out over the first two thirds of the way
const labelOpacity = (p: number) =>
  p <= 0.35
    ? lerp(1, 0.75, p / 0.35)
    : lerp(0.75, 0, clamp((p - 0.35) / 0.3, 0, 1))

const STYLES = `
@keyframes gooseui-slide-to-confirm-spin { to { transform: rotate(1turn) } }
.gooseui-slide-to-confirm-spinner {
  animation: gooseui-slide-to-confirm-spin 0.7s linear infinite;
}
@media (prefers-reduced-motion: reduce) {
  .gooseui-slide-to-confirm-spinner { animation-duration: 2s }
}
`

export function SlideToConfirm({
  label = "Slide to confirm",
  completedLabel,
  threshold = "high",
  resetAfter,
  disabled = false,
  loading = false,
  onComplete,
  className,
  ...props
}: SlideToConfirmProps) {
  const trackRef = React.useRef<HTMLDivElement>(null)
  const sliderRef = React.useRef<HTMLDivElement>(null)
  const grabberRef = React.useRef<HTMLButtonElement>(null)
  const labelRef = React.useRef<HTMLSpanElement>(null)
  const pathRef = React.useRef<SVGPathElement>(null)

  const [status, setStatus] = React.useState<Status>("idle")
  const statusRef = React.useRef<Status>("idle")
  statusRef.current = status

  // Values that change every frame live in a ref, not in state
  const m = React.useRef({
    x: 0,
    max: 0,
    thumb: 0,
    rtl: false,
    dragging: false,
    startPointer: 0,
    startX: 0,
    raf: 0,
    reduce: false,
    // Gesture record
    trail: [] as SlideToConfirmPoint[],
    origin: { t: 0, x: 0, y: 0 },
    keyDown: null as { key: string; at: number; trusted: boolean } | null,
    focusAt: 0,
    focusVia: "script" as SlideToConfirmFocusSource,
  })

  const onCompleteRef = React.useRef(onComplete)
  onCompleteRef.current = onComplete

  const ratio =
    typeof threshold === "number"
      ? clamp(threshold, 0, 1)
      : THRESHOLDS[threshold]

  const render = React.useCallback((pressed = false) => {
    const s = m.current
    const p = s.max > 0 ? clamp(s.x / s.max, 0, 1) : 0
    if (sliderRef.current) sliderRef.current.style.width = `${s.thumb + s.x}px`
    if (grabberRef.current)
      grabberRef.current.style.transform = pressed ? "scale(0.94)" : ""
    if (labelRef.current) labelRef.current.style.opacity = `${labelOpacity(p)}`
    pathRef.current?.setAttribute("d", iconPath(p, s.rtl ? SHAPES_RTL : SHAPES))
  }, [])

  // Spring towards target, like motion's spring with stiffness 400 / damping 34
  const moveTo = React.useCallback(
    (target: number) => {
      const s = m.current
      cancelAnimationFrame(s.raf)
      if (s.reduce) {
        s.x = target
        render()
        return
      }
      let velocity = 0
      let last = performance.now()
      const step = (now: number) => {
        const dt = Math.min((now - last) / 1000, 1 / 30)
        last = now
        velocity += (-400 * (s.x - target) - 34 * velocity) * dt
        s.x += velocity * dt
        if (Math.abs(s.x - target) < 0.3 && Math.abs(velocity) < 5) {
          s.x = target
          render()
          return
        }
        render()
        s.raf = requestAnimationFrame(step)
      }
      s.raf = requestAnimationFrame(step)
    },
    [render],
  )

  // Measure the track and follow its size
  React.useLayoutEffect(() => {
    const track = trackRef.current
    const grabber = grabberRef.current
    if (!track || !grabber) return
    const s = m.current
    installInputLog()
    const media = window.matchMedia("(prefers-reduced-motion: reduce)")
    const onMedia = () => {
      s.reduce = media.matches
    }
    onMedia()
    media.addEventListener("change", onMedia)

    const measure = () => {
      const style = getComputedStyle(track)
      s.rtl = style.direction === "rtl"
      const pad = parseFloat(style.paddingInlineStart) || 0
      s.thumb = grabber.offsetWidth
      s.max = Math.max(track.clientWidth - s.thumb - pad * 2, 0)
      s.x = statusRef.current === "idle" ? clamp(s.x, 0, s.max) : s.max
      render()
    }
    const observer = new ResizeObserver(measure)
    observer.observe(track)
    measure()
    return () => {
      observer.disconnect()
      media.removeEventListener("change", onMedia)
      cancelAnimationFrame(s.raf)
    }
  }, [render])

  // Slide back after resetAfter
  React.useEffect(() => {
    if (status !== "done" || !resetAfter || resetAfter <= 0) return
    const timer = setTimeout(() => {
      setStatus("idle")
      moveTo(0)
    }, resetAfter)
    return () => clearTimeout(timer)
  }, [status, resetAfter, moveTo])

  const complete = (gesture: SlideToConfirmGesture) => {
    const s = m.current
    if (statusRef.current !== "idle" || disabled || s.max === 0) return
    moveTo(s.max)
    const result = onCompleteRef.current?.(gesture)
    if (!(result instanceof Promise)) {
      setStatus("done")
      return
    }
    setStatus("loading")
    result.then(
      () => setStatus("done"),
      () => {
        setStatus("idle")
        moveTo(0)
      },
    )
  }

  const onPointerDown = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (statusRef.current !== "idle" || disabled || e.button !== 0) return
    const s = m.current
    cancelAnimationFrame(s.raf)
    s.dragging = true
    s.startPointer = e.clientX
    s.startX = s.x
    s.origin = { t: e.timeStamp, x: e.clientX, y: e.clientY }
    s.trail = [[0, 0, 0]]
    try {
      e.currentTarget.setPointerCapture(e.pointerId)
    } catch {}
    render(!s.reduce)
  }

  const onPointerMove = (e: React.PointerEvent<HTMLButtonElement>) => {
    const s = m.current
    if (!s.dragging) return
    const dx = (e.clientX - s.startPointer) * (s.rtl ? -1 : 1)
    s.trail.push([
      Math.round(e.timeStamp - s.origin.t),
      Math.round(e.clientX - s.origin.x),
      Math.round(e.clientY - s.origin.y),
    ])
    s.x = clamp(s.startX + dx, 0, s.max)
    render(!s.reduce)
  }

  const endDrag = () => {
    const s = m.current
    if (!s.dragging) return
    s.dragging = false
    render()
    if (s.max > 0 && s.x >= s.max * ratio)
      complete({ type: "pointer", trail: s.trail.slice() })
    else moveTo(0)
  }

  const onFocus = (e: React.FocusEvent<HTMLButtonElement>) => {
    const s = m.current
    const now = performance.now()
    s.focusAt = e.timeStamp
    s.focusVia =
      now - inputLog.tab < 500
        ? "tab"
        : now - inputLog.pointer < 500
          ? "pointer"
          : "script"
  }

  // Confirm on key release, so the hold time is known
  const onKeyDown = (e: React.KeyboardEvent<HTMLButtonElement>) => {
    if (e.key !== "Enter" && e.key !== " ") return
    e.preventDefault()
    if (e.repeat || statusRef.current !== "idle" || disabled) return
    m.current.keyDown = {
      key: e.key,
      at: e.timeStamp,
      trusted: e.nativeEvent.isTrusted,
    }
  }

  const onKeyUp = (e: React.KeyboardEvent<HTMLButtonElement>) => {
    const s = m.current
    if (!s.keyDown || e.key !== s.keyDown.key) return
    e.preventDefault()
    const down = s.keyDown
    s.keyDown = null
    complete({
      type: "keyboard",
      hold: Math.round(e.timeStamp - down.at),
      focus: s.focusVia,
      focusToKey: s.focusAt ? Math.round(down.at - s.focusAt) : null,
      trusted: down.trusted && e.nativeEvent.isTrusted,
    })
  }

  const busy = loading || status === "loading"
  const done = status === "done"

  return (
    <div
      ref={trackRef}
      data-slot="slide-to-confirm"
      data-status={busy ? "loading" : status}
      data-disabled={disabled || undefined}
      aria-busy={busy || undefined}
      className={cn(
        "relative h-16 w-72 max-w-full select-none overflow-hidden rounded-[22px] bg-primary/10 p-1 ring-1 ring-primary/10 ring-inset [-webkit-tap-highlight-color:transparent]",
        className,
      )}
      {...props}
    >
      <style href="gooseui-slide-to-confirm" precedence="default">
        {STYLES}
      </style>

      <span
        ref={labelRef}
        aria-hidden="true"
        className={cn(
          "pointer-events-none absolute inset-0 grid place-items-center ps-10 font-medium text-sm",
          disabled ? "text-muted-foreground" : "text-foreground",
        )}
      >
        {label}
      </span>

      <div
        ref={sliderRef}
        className={cn(
          "absolute start-1 inset-y-1 flex w-14 justify-end rounded-[18px] will-change-[width]",
          disabled
            ? "bg-primary/25 text-primary-foreground"
            : "bg-primary text-primary-foreground shadow-xs",
        )}
      >
        <span
          role="status"
          className={cn(
            "pointer-events-none absolute inset-0 grid place-items-center whitespace-nowrap pe-8 font-medium text-sm transition-opacity duration-150 ease-out motion-reduce:transition-none",
            done ? "opacity-100" : "opacity-0",
          )}
        >
          {done ? (completedLabel ?? label) : ""}
        </span>

        <button
          ref={grabberRef}
          type="button"
          aria-label={label}
          disabled={disabled}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={endDrag}
          onPointerCancel={endDrag}
          onKeyDown={onKeyDown}
          onKeyUp={onKeyUp}
          onFocus={onFocus}
          onBlur={() => {
            m.current.keyDown = null
          }}
          className={cn(
            "relative grid h-full w-14 shrink-0 touch-none place-items-center rounded-[18px] outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
            disabled
              ? "cursor-not-allowed"
              : busy || done
                ? "cursor-default"
                : "cursor-grab active:cursor-grabbing",
          )}
        >
          <svg
            viewBox="0 0 24 24"
            aria-hidden="true"
            className={cn("size-5", busy && "opacity-0")}
          >
            <path
              ref={pathRef}
              d={iconPath(0, SHAPES)}
              fill="none"
              stroke="currentColor"
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
            />
          </svg>
          {busy && (
            <span
              aria-hidden="true"
              className="gooseui-slide-to-confirm-spinner absolute size-5 rounded-full border-2 border-current border-t-transparent opacity-80"
            />
          )}
        </button>
      </div>
    </div>
  )
}
