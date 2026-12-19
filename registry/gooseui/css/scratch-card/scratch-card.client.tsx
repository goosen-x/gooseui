"use client"

import * as React from "react"

export type ScratchCardHandle = {
  /** Fades the layer out right away and fires `onReveal` */
  reveal: () => void
  /** Puts a fresh layer back and hides the content again */
  reset: () => void
}

export type ScratchCardTrigger = "press" | "hover"

type ScratchCardControllerProps = {
  handleRef?: React.Ref<ScratchCardHandle>
  finish: string
  label: string
  brushSize: number
  trigger: ScratchCardTrigger
  threshold: number
  flakes: boolean
  resetDelay: number
  onScratch?: (progress: number) => void
  onReveal?: () => void
}

type Flake = {
  x: number
  y: number
  vx: number
  vy: number
  size: number
  rotation: number
  spin: number
  age: number
  life: number
}

type Point = { x: number; y: number }

const SAMPLE_INTERVAL = 120
const MAX_FLAKES = 48
const FLAKE_SPACING = 10
const GRAVITY = 260
const FADE_MS = 500

const clamp = (value: number, min: number, max: number) =>
  Math.min(max, Math.max(min, value))

/**
 * Canvas island of the server-rendered ScratchCard. The scratch layer is
 * painted and erased here; everything else (state, attributes, accessibility)
 * is plain DOM attributes on the card root, so React never re-renders it.
 */
export function ScratchCardController({
  handleRef,
  finish,
  label,
  brushSize,
  trigger,
  threshold,
  flakes,
  resetDelay,
  onScratch,
  onReveal,
}: ScratchCardControllerProps) {
  const anchor = React.useRef<HTMLSpanElement>(null)
  const options = React.useRef({
    label,
    brushSize,
    trigger,
    threshold,
    flakes,
    resetDelay,
    onScratch,
    onReveal,
  })
  options.current = {
    label,
    brushSize,
    trigger,
    threshold,
    flakes,
    resetDelay,
    onScratch,
    onReveal,
  }
  const api = React.useRef({
    reveal: () => {},
    reset: () => {},
    repaint: () => {},
  })

  React.useImperativeHandle(
    handleRef,
    () => ({
      reveal: () => api.current.reveal(),
      reset: () => api.current.reset(),
    }),
    [],
  )

  // A new label or finish repaints the layer while nothing is scratched yet
  React.useEffect(() => {
    api.current.repaint()
  }, [finish, label])

  React.useEffect(() => {
    const root = anchor.current?.closest<HTMLElement>(
      "[data-slot=scratch-card]",
    )
    const layer = root?.querySelector<HTMLElement>(
      "[data-slot=scratch-card-layer]",
    )
    const canvas = layer?.querySelector<HTMLCanvasElement>(
      "[data-slot=scratch-card-canvas]",
    )
    const flakeCanvas = layer?.querySelector<HTMLCanvasElement>(
      "[data-slot=scratch-card-flakes]",
    )
    const content = root?.querySelector<HTMLElement>(
      "[data-slot=scratch-card-content]",
    )
    const button = layer?.querySelector<HTMLButtonElement>(
      "[data-slot=scratch-card-reveal]",
    )
    const ctx = canvas?.getContext("2d")
    if (!root || !layer || !canvas || !flakeCanvas || !content || !ctx) return
    const flakeCtx = flakeCanvas.getContext("2d")
    const sample = document.createElement("canvas")
    const sampleCtx = sample.getContext("2d", { willReadFrequently: true })
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)")

    let width = 0
    let height = 0
    let ratio = 1
    let revealed = root.dataset.state === "revealed"
    let touched = root.dataset.touched !== undefined
    let progress = 0
    let drawing = false
    let activeId = -1
    let last: Point | null = null
    let sampleTimer = 0
    let lastSample = 0
    let resetTimer = 0
    let raf = 0
    let lastFrame = 0
    let spacing = 0
    let flakeColor = "currentColor"
    let disposed = false
    const particles: Flake[] = []

    // Custom properties may hold color-mix() or var(); a probe element hands
    // back the browser-resolved color that canvas always understands.
    const probe = document.createElement("span")
    probe.setAttribute("aria-hidden", "true")
    probe.style.cssText = "position:absolute;width:0;height:0;visibility:hidden"
    const resolve = (name: string) => {
      probe.style.color = `var(${name})`
      layer.appendChild(probe)
      const value = getComputedStyle(probe).color
      probe.remove()
      return value
    }

    const paintCover = () => {
      ctx.globalCompositeOperation = "source-over"
      ctx.globalAlpha = 1
      ctx.clearRect(0, 0, width, height)
      const stops = ["--scratch-1", "--scratch-2", "--scratch-3", "--scratch-4"]
      const gradient = ctx.createLinearGradient(0, 0, width, height)
      stops.forEach((name, index) => {
        gradient.addColorStop(index / (stops.length - 1), resolve(name))
      })
      ctx.fillStyle = gradient
      ctx.fillRect(0, 0, width, height)
      flakeColor = resolve("--scratch-2")

      // Fine metallic grain
      const shine = resolve("--scratch-shine")
      const ink = resolve("--scratch-text")
      const dots = Math.min(3200, Math.round((width * height) / 90))
      for (let i = 0; i < dots; i++) {
        ctx.globalAlpha = 0.05 + Math.random() * 0.14
        ctx.fillStyle = i % 2 ? shine : ink
        const size = 0.5 + Math.random() * 1.2
        ctx.fillRect(Math.random() * width, Math.random() * height, size, size)
      }

      const text = options.current.label
      if (text) {
        const fontSize = clamp(width / 14, 12, 20)
        ctx.globalAlpha = 0.85
        ctx.fillStyle = ink
        ctx.font = `600 ${fontSize}px ${getComputedStyle(layer).fontFamily}`
        ctx.textAlign = "center"
        ctx.textBaseline = "middle"
        ctx.fillText(text, width / 2, height / 2, width * 0.9)
      }
      ctx.globalAlpha = 1
    }

    // Resizing a canvas clears it, so the erased shape is carried over: the
    // old bitmap becomes an alpha mask for the freshly painted layer.
    const resize = () => {
      const nextWidth = layer.clientWidth
      const nextHeight = layer.clientHeight
      const nextRatio = window.devicePixelRatio || 1
      if (!nextWidth || !nextHeight) return
      if (nextWidth === width && nextHeight === height && nextRatio === ratio)
        return
      let previous: HTMLCanvasElement | null = null
      if (touched && !revealed && canvas.width > 0) {
        previous = document.createElement("canvas")
        previous.width = canvas.width
        previous.height = canvas.height
        previous.getContext("2d")?.drawImage(canvas, 0, 0)
      }
      width = nextWidth
      height = nextHeight
      ratio = nextRatio
      for (const target of [canvas, flakeCanvas]) {
        target.width = Math.round(width * ratio)
        target.height = Math.round(height * ratio)
      }
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0)
      flakeCtx?.setTransform(ratio, 0, 0, ratio, 0, 0)
      particles.length = 0
      paintCover()
      if (previous) {
        ctx.save()
        ctx.setTransform(1, 0, 0, 1, 0, 0)
        ctx.globalCompositeOperation = "destination-in"
        ctx.drawImage(previous, 0, 0, canvas.width, canvas.height)
        ctx.restore()
        measure()
      }
      root.dataset.ready = ""
    }

    // Share of erased cells on a coarse grid; reading a ~96x96 bitmap is cheap
    const measure = () => {
      if (!sampleCtx || !width || !height) return
      const cols = clamp(Math.round(width / 8), 16, 96)
      const rows = clamp(Math.round(height / 8), 8, 96)
      sample.width = cols
      sample.height = rows
      sampleCtx.imageSmoothingEnabled = false
      sampleCtx.drawImage(
        canvas,
        0,
        0,
        canvas.width,
        canvas.height,
        0,
        0,
        cols,
        rows,
      )
      const data = sampleCtx.getImageData(0, 0, cols, rows).data
      let cleared = 0
      for (let i = 3; i < data.length; i += 4) if (data[i] < 128) cleared++
      lastSample = performance.now()
      const next = cleared / (cols * rows)
      if (next === progress) return
      progress = next
      options.current.onScratch?.(progress)
      if (!revealed && progress >= options.current.threshold) reveal()
    }

    const scheduleMeasure = () => {
      if (sampleTimer || revealed) return
      const wait = Math.max(
        0,
        SAMPLE_INTERVAL - (performance.now() - lastSample),
      )
      sampleTimer = window.setTimeout(() => {
        sampleTimer = 0
        measure()
      }, wait)
    }

    const stopFlakes = () => {
      cancelAnimationFrame(raf)
      raf = 0
      particles.length = 0
      flakeCtx?.clearRect(0, 0, width, height)
    }

    const tick = (now: number) => {
      raf = 0
      if (!flakeCtx || disposed) return
      const dt = Math.min(0.05, (now - lastFrame) / 1000)
      lastFrame = now
      flakeCtx.clearRect(0, 0, width, height)
      flakeCtx.fillStyle = flakeColor
      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i]
        p.age += dt * 1000
        if (p.age >= p.life) {
          particles.splice(i, 1)
          continue
        }
        p.vy += GRAVITY * dt
        p.x += p.vx * dt
        p.y += p.vy * dt
        p.rotation += p.spin * dt
        flakeCtx.globalAlpha = 1 - p.age / p.life
        flakeCtx.save()
        flakeCtx.translate(p.x, p.y)
        flakeCtx.rotate(p.rotation)
        flakeCtx.fillRect(-p.size / 2, -p.size / 3, p.size, (p.size * 2) / 3)
        flakeCtx.restore()
      }
      flakeCtx.globalAlpha = 1
      if (particles.length) raf = requestAnimationFrame(tick)
    }

    const spawnFlakes = (from: Point, to: Point) => {
      if (!options.current.flakes || !flakeCtx || reducedMotion.matches) return
      spacing += Math.hypot(to.x - from.x, to.y - from.y)
      const heading = Math.atan2(to.y - from.y, to.x - from.x)
      while (spacing >= FLAKE_SPACING && particles.length < MAX_FLAKES) {
        spacing -= FLAKE_SPACING
        const angle = heading + (Math.random() - 0.5) * Math.PI
        const speed = 40 + Math.random() * 90
        particles.push({
          x: to.x,
          y: to.y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 40,
          size: 2 + Math.random() * 3,
          rotation: Math.random() * Math.PI,
          spin: (Math.random() - 0.5) * 12,
          age: 0,
          life: 450 + Math.random() * 350,
        })
      }
      spacing = Math.min(spacing, FLAKE_SPACING)
      if (!raf && particles.length) {
        lastFrame = performance.now()
        raf = requestAnimationFrame(tick)
      }
    }

    const toPoint = (event: PointerEvent): Point => {
      const rect = layer.getBoundingClientRect()
      return {
        x: (event.clientX - rect.left) * (width / (rect.width || width)),
        y: (event.clientY - rect.top) * (height / (rect.height || height)),
      }
    }

    const erase = (point: Point) => {
      if (!touched) {
        touched = true
        root.dataset.touched = ""
      }
      const size = Math.max(2, options.current.brushSize)
      ctx.globalCompositeOperation = "destination-out"
      ctx.globalAlpha = 1
      ctx.fillStyle = "#000"
      ctx.strokeStyle = "#000"
      ctx.lineWidth = size
      ctx.lineCap = "round"
      ctx.lineJoin = "round"
      if (last) {
        ctx.beginPath()
        ctx.moveTo(last.x, last.y)
        ctx.lineTo(point.x, point.y)
        ctx.stroke()
      } else {
        ctx.beginPath()
        ctx.arc(point.x, point.y, size / 2, 0, Math.PI * 2)
        ctx.fill()
      }
      ctx.globalCompositeOperation = "source-over"
      spawnFlakes(last ?? point, point)
      last = point
      scheduleMeasure()
    }

    const onPointerDown = (event: PointerEvent) => {
      if (revealed || (event.pointerType === "mouse" && event.button !== 0))
        return
      if ((event.target as Element).closest("button")) return
      drawing = true
      activeId = event.pointerId
      last = null
      spacing = 0
      layer.setPointerCapture(event.pointerId)
      erase(toPoint(event))
    }

    const onPointerMove = (event: PointerEvent) => {
      if (revealed) return
      if (drawing) {
        if (event.pointerId !== activeId) return
      } else if (
        !(options.current.trigger === "hover" && event.pointerType === "mouse")
      ) {
        return
      }
      const events = event.getCoalescedEvents?.() ?? []
      for (const item of events.length ? events : [event]) erase(toPoint(item))
    }

    const onPointerEnd = (event: PointerEvent) => {
      if (event.pointerId !== activeId) return
      drawing = false
      last = null
      activeId = -1
      if (layer.hasPointerCapture(event.pointerId))
        layer.releasePointerCapture(event.pointerId)
      if (sampleTimer) window.clearTimeout(sampleTimer)
      sampleTimer = 0
      if (!revealed) measure()
    }

    const onPointerLeave = () => {
      if (!drawing) last = null
    }

    function reveal() {
      if (revealed) return
      revealed = true
      drawing = false
      last = null
      window.clearTimeout(sampleTimer)
      sampleTimer = 0
      root?.setAttribute("data-state", "revealed")
      content?.removeAttribute("inert")
      content?.removeAttribute("aria-hidden")
      if (button && document.activeElement === button)
        content?.focus({ preventScroll: true })
      options.current.onReveal?.()
      const delay = options.current.resetDelay
      if (delay > 0) resetTimer = window.setTimeout(reset, FADE_MS + delay)
    }

    function reset() {
      window.clearTimeout(resetTimer)
      window.clearTimeout(sampleTimer)
      resetTimer = 0
      sampleTimer = 0
      revealed = false
      touched = false
      drawing = false
      last = null
      progress = 0
      stopFlakes()
      delete root?.dataset.touched
      root?.setAttribute("data-state", "idle")
      content?.setAttribute("inert", "")
      content?.setAttribute("aria-hidden", "true")
      if (width && height) paintCover()
    }

    api.current = {
      reveal,
      reset,
      // Only repaint a pristine layer: the label and colors are part of the paint
      repaint: () => {
        if (!touched && !revealed && width && height) paintCover()
      },
    }

    const onButtonClick = () => reveal()
    layer.addEventListener("pointerdown", onPointerDown)
    layer.addEventListener("pointermove", onPointerMove)
    layer.addEventListener("pointerup", onPointerEnd)
    layer.addEventListener("pointercancel", onPointerEnd)
    layer.addEventListener("pointerleave", onPointerLeave)
    button?.addEventListener("click", onButtonClick)

    const observer = new ResizeObserver(resize)
    observer.observe(layer)
    // Webfonts can arrive after the first paint of the label
    document.fonts?.ready.then(() => {
      if (!disposed) api.current.repaint()
    })

    return () => {
      disposed = true
      observer.disconnect()
      layer.removeEventListener("pointerdown", onPointerDown)
      layer.removeEventListener("pointermove", onPointerMove)
      layer.removeEventListener("pointerup", onPointerEnd)
      layer.removeEventListener("pointercancel", onPointerEnd)
      layer.removeEventListener("pointerleave", onPointerLeave)
      button?.removeEventListener("click", onButtonClick)
      window.clearTimeout(sampleTimer)
      window.clearTimeout(resetTimer)
      cancelAnimationFrame(raf)
      probe.remove()
      delete root.dataset.ready
      api.current = { reveal: () => {}, reset: () => {}, repaint: () => {} }
    }
  }, [])

  return <span ref={anchor} hidden data-slot="scratch-card-controller" />
}
