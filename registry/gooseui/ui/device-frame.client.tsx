"use client"

import * as React from "react"

type DeviceFrameControllerProps = {
  tilt: number
  drag: boolean
  float: boolean
  intro: boolean
}

const MAX_X = 45
const MAX_Y = 75
// Degrees of rotation per pixel of dragging
const DRAG_SPEED = 0.5
// Pixels before a press on the frame turns into a drag
const DRAG_SLOP = 4
const RECT_TTL = 250

// Elements inside the screen that handle the pointer themselves
const INTERACTIVE =
  "a[href],button,input,select,textarea,label,summary,iframe,video[controls],audio[controls],[contenteditable],[role=button],[role=link],[role=slider],[tabindex]:not([tabindex='-1'])"

const clamp = (value: number, min: number, max: number) =>
  Math.min(max, Math.max(min, value))

/**
 * Pointer island of the server-rendered DeviceFrame. It only writes four CSS
 * variables on the root (`--df-px/py` for the tilt toward the mouse,
 * `--df-dx/dy` for dragging) from one rAF and flips data attributes; the
 * easing, the glare and the 3D transform are all CSS, and React never
 * re-renders anything here.
 */
export function DeviceFrameController({
  tilt,
  drag,
  float,
  intro,
}: DeviceFrameControllerProps) {
  const anchor = React.useRef<HTMLSpanElement>(null)

  React.useEffect(() => {
    const root = anchor.current?.closest<HTMLElement>(
      "[data-slot=device-frame]",
    )
    if (!root) return

    const controller = new AbortController()
    const { signal } = controller
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)")

    let raf = 0
    let tiltX = 0
    let tiltY = 0
    let dragX = 0
    let dragY = 0
    let rect: DOMRect | null = null
    let rectAt = 0
    // Pointer that pressed the frame: a drag candidate until it moves, then a drag
    let pointerId = -1
    let startX = 0
    let startY = 0
    let dragging = false
    let moved = false
    let clickTimer = 0

    const flush = () => {
      raf = 0
      root.style.setProperty("--df-px", tiltX.toFixed(2))
      root.style.setProperty("--df-py", tiltY.toFixed(2))
      root.style.setProperty("--df-dx", dragX.toFixed(2))
      root.style.setProperty("--df-dy", dragY.toFixed(2))
    }
    const schedule = () => {
      if (!raf) raf = requestAnimationFrame(flush)
    }
    const resetTilt = () => {
      tiltX = 0
      tiltY = 0
    }

    const swallowClick = (event: Event) => {
      event.preventDefault()
      event.stopPropagation()
    }

    const endPress = () => {
      if (pointerId !== -1 && root.hasPointerCapture?.(pointerId)) {
        root.releasePointerCapture(pointerId)
      }
      if (dragging) {
        delete root.dataset.dragging
        // A drag must not end in a click on whatever is under the pointer
        if (moved) {
          root.addEventListener("click", swallowClick, { capture: true })
          clickTimer = window.setTimeout(() => {
            root.removeEventListener("click", swallowClick, { capture: true })
          }, 0)
        }
      }
      dragging = false
      moved = false
      pointerId = -1
      dragX = 0
      dragY = 0
      if (!root.matches(":hover")) {
        resetTilt()
        delete root.dataset.interacting
      }
      schedule()
    }

    const onPointerEnter = (event: PointerEvent) => {
      if (event.pointerType === "touch" || reduced.matches) return
      rect = root.getBoundingClientRect()
      rectAt = event.timeStamp
      root.dataset.interacting = ""
    }

    const onPointerLeave = (event: PointerEvent) => {
      if (event.pointerType === "touch") return
      resetTilt()
      if (!dragging) delete root.dataset.interacting
      schedule()
    }

    const onPointerDown = (event: PointerEvent) => {
      if (!drag || reduced.matches || !event.isPrimary) return
      if (event.pointerType === "mouse" && event.button !== 0) return
      const target = event.target as Element
      const inScreen = target.closest("[data-slot=device-frame-screen]")
      const mouse = event.pointerType !== "touch"
      let allowed = !inScreen
      if (inScreen && mouse) {
        if (event.altKey) allowed = true
        else if (
          root.dataset.dragArea === "screen" &&
          !target.closest(INTERACTIVE)
        ) {
          allowed = true
        }
      }
      if (!allowed) return
      // No default action to lose on the frame: it keeps the text selection and
      // the native image drag away from the gesture
      event.preventDefault()
      pointerId = event.pointerId
      startX = event.clientX
      startY = event.clientY
      moved = false
    }

    const onPointerMove = (event: PointerEvent) => {
      if (event.pointerId === pointerId) {
        const dx = event.clientX - startX
        const dy = event.clientY - startY
        if (!dragging) {
          if (Math.hypot(dx, dy) < DRAG_SLOP) return
          dragging = true
          moved = true
          resetTilt()
          root.dataset.dragging = ""
          root.dataset.interacting = ""
          root.setPointerCapture(pointerId)
        }
        dragY = clamp(dx * DRAG_SPEED, -MAX_Y, MAX_Y)
        dragX = clamp(-dy * DRAG_SPEED, -MAX_X, MAX_X)
        schedule()
        return
      }
      if (!tilt || event.pointerType === "touch" || reduced.matches) return
      if (!rect || event.timeStamp - rectAt > RECT_TTL) {
        rect = root.getBoundingClientRect()
        rectAt = event.timeStamp
      }
      const nx = clamp(
        ((event.clientX - rect.left) / rect.width - 0.5) * 2,
        -1,
        1,
      )
      const ny = clamp(
        ((event.clientY - rect.top) / rect.height - 0.5) * 2,
        -1,
        1,
      )
      // The side under the mouse turns away, so the screen faces the pointer
      tiltY = nx * tilt
      tiltX = -ny * tilt
      schedule()
    }

    const onPointerEnd = (event: PointerEvent) => {
      if (event.pointerId === pointerId) endPress()
    }

    const onReducedChange = () => {
      if (!reduced.matches) return
      resetTilt()
      dragX = 0
      dragY = 0
      schedule()
    }

    const listen = <K extends keyof HTMLElementEventMap>(
      type: K,
      handler: (event: HTMLElementEventMap[K]) => void,
    ) => root.addEventListener(type, handler, { signal })
    listen("pointerenter", onPointerEnter)
    listen("pointerleave", onPointerLeave)
    listen("pointerdown", onPointerDown)
    listen("pointermove", onPointerMove)
    listen("pointerup", onPointerEnd)
    listen("pointercancel", onPointerEnd)
    listen("lostpointercapture", onPointerEnd)
    reduced.addEventListener("change", onReducedChange, { signal })

    // One observer: it pauses the bobbing off screen and starts the intro
    let observer: IntersectionObserver | null = null
    const introPending = () => root.dataset.intro === "pending"
    if ((float || intro) && "IntersectionObserver" in window) {
      observer = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            root.dataset.visible = entry.isIntersecting ? "true" : "false"
            if (entry.isIntersecting && introPending()) {
              root.dataset.intro = "play"
            }
          }
        },
        { threshold: 0.2 },
      )
      observer.observe(root)
    } else if (introPending()) {
      root.dataset.intro = "done"
    }
    if (reduced.matches && introPending()) root.dataset.intro = "done"

    return () => {
      controller.abort()
      observer?.disconnect()
      cancelAnimationFrame(raf)
      window.clearTimeout(clickTimer)
      root.removeEventListener("click", swallowClick, { capture: true })
      if (pointerId !== -1 && root.hasPointerCapture?.(pointerId)) {
        root.releasePointerCapture(pointerId)
      }
      for (const name of ["--df-px", "--df-py", "--df-dx", "--df-dy"]) {
        root.style.removeProperty(name)
      }
      delete root.dataset.interacting
      delete root.dataset.dragging
      delete root.dataset.visible
    }
  }, [tilt, drag, float, intro])

  return <span ref={anchor} hidden data-slot="device-frame-controller" />
}
