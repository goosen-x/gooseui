"use client"

import { useEffect, useRef, useState } from "react"

export type FrameDevice = "desktop" | "tablet" | "mobile"

const WIDTH: Record<FrameDevice, number> = {
  desktop: 1280,
  tablet: 768,
  mobile: 390,
}
/** Room for the photo under the header and for an open menu */
const HEIGHT = 560
const MIN_HEIGHT: Record<FrameDevice, number> = {
  desktop: 0,
  tablet: 480,
  mobile: 640,
}

// Frames load one by one: the first one fills the browser cache with scripts and
// styles, the rest take them from there. All at once they ask for the same files
// many times over and run into the request limit of the server.
const queue: (() => void)[] = []
let loading = false

function next() {
  const start = queue.shift()
  loading = Boolean(start)
  start?.()
}

/** Runs `start` when the frames before it have loaded. Call the result when done. */
function enqueue(start: () => void) {
  let state: "waiting" | "loading" | "done" = "waiting"
  const run = () => {
    state = "loading"
    start()
  }
  queue.push(run)
  if (!loading) next()
  return () => {
    if (state === "waiting") queue.splice(queue.indexOf(run), 1)
    if (state === "loading") next()
    state = "done"
  }
}

/** Element ref and its current width in px, 0 before the first measurement */
export function useElementWidth() {
  const ref = useRef<HTMLDivElement>(null)
  const [width, setWidth] = useState(0)

  useEffect(() => {
    const el = ref.current
    if (!el) return
    const update = () => setWidth(el.clientWidth)
    update()
    const observer = new ResizeObserver(update)
    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  return [ref, width] as const
}

/**
 * Block preview in a frame as wide as the chosen device, scaled down to fit.
 * Headers switch layout by the window width, so inside the page they would
 * follow the visitor's screen instead of the preview size.
 */
export function BlockFrame({
  blockId,
  title,
  device,
  height = HEIGHT,
}: {
  blockId: string
  title: string
  device: FrameDevice
  height?: number
}) {
  const [ref, available] = useElementWidth()
  const [started, setStarted] = useState(false)
  const release = useRef<() => void>(undefined)

  useEffect(() => {
    const el = ref.current
    if (!el) return
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return
        observer.disconnect()
        release.current = enqueue(() => setStarted(true))
      },
      { rootMargin: "300px" },
    )
    observer.observe(el)
    return () => {
      observer.disconnect()
      release.current?.()
    }
  }, [ref])

  // On a phone the desktop version would shrink to unreadable
  const current = available > 0 && available < 560 ? "mobile" : device
  const width = WIDTH[current]
  const frameHeight = Math.max(height, MIN_HEIGHT[current])
  const scale = available > 0 ? Math.min(1, available / width) : 1

  return (
    <div ref={ref}>
      <div
        className="relative mx-auto overflow-hidden rounded-lg border bg-background"
        style={{
          maxWidth: width + 2,
          height: Math.ceil(frameHeight * scale) + 2,
        }}
      >
        {started && (
          <iframe
            title={title}
            src={`/blocks/preview/${blockId}`}
            onLoad={() => release.current?.()}
            className="absolute top-0 left-0 border-0"
            style={{
              width,
              height: frameHeight,
              transform: `scale(${scale})`,
              transformOrigin: "0 0",
            }}
          />
        )}
      </div>
    </div>
  )
}
