"use client"

// Preset units follow canvas-confetti by Kiril Vatev (MIT).
// Motion is evaluated from elapsed time so it is independent of display refresh rate.

import {
  type ComponentProps,
  type MouseEvent,
  type RefObject,
  useCallback,
  useMemo,
} from "react"
import { cn } from "@/lib/utils"

export const confettiVariants = ["classic", "festival", "soft"] as const
export type ConfettiVariant = (typeof confettiVariants)[number]
export type ConfettiShape = "square" | "circle" | "strip" | "ribbon"

export type ConfettiPreset = "low" | "medium" | "high" | "burst"

export type ConfettiOrigin =
  | { x: number; y: number }
  | Element
  | RefObject<Element | null>

export type ConfettiOptions = {
  /** Select a choreographed burst. Omit for the original preset defaults. */
  variant?: ConfettiVariant
  /** Cancel only this burst, including delayed particles. */
  signal?: AbortSignal
  /** Intensity preset. Explicit options override its values. */
  preset?: ConfettiPreset
  /** Viewport point in px, an element or a ref. Defaults to the lower middle of the screen */
  origin?: ConfettiOrigin
  /** Number of particles */
  particleCount?: number
  /** Launch direction in degrees, 90 is straight up */
  angle?: number
  /** Cone width in degrees */
  spread?: number
  /** Initial speed in px per frame at 60 fps, each particle gets 50-150% of it */
  startVelocity?: number
  /** Downward acceleration, 1 by default */
  gravity?: number
  /** Velocity multiplier per frame, lower stops faster, 0.9 by default */
  decay?: number
  /** Horizontal wind per frame */
  drift?: number
  /** Lifetime in frames (60 per second) */
  ticks?: number
  /** Particle size multiplier */
  scalar?: number
  /** CSS colors. Defaults to the chart theme tokens. */
  colors?: string[]
  shapes?: ConfettiShape[]
  /** z-index of the overlay canvas */
  zIndex?: number
  /** Skip the effect for prefers-reduced-motion, true by default */
  respectReducedMotion?: boolean
}

export const confettiPresets: Record<
  ConfettiPreset,
  Required<
    Pick<
      ConfettiOptions,
      "particleCount" | "spread" | "startVelocity" | "ticks" | "scalar"
    >
  >
> = {
  low: {
    particleCount: 30,
    spread: 55,
    startVelocity: 35,
    ticks: 160,
    scalar: 0.9,
  },
  medium: {
    particleCount: 50,
    spread: 45,
    startVelocity: 45,
    ticks: 200,
    scalar: 1,
  },
  high: {
    particleCount: 130,
    spread: 70,
    startVelocity: 55,
    ticks: 240,
    scalar: 1,
  },
  burst: {
    particleCount: 100,
    spread: 360,
    startVelocity: 30,
    ticks: 180,
    scalar: 1,
  },
}

const random = (min: number, max: number) => min + Math.random() * (max - min)
const defaultColors = [1, 2, 3, 4, 5].map(
  (index) => `var(--chart-${index}, var(--primary, currentColor))`,
)

const styles = {
  classic: { count: 124, speed: 21, spread: 112, ticks: 150, delay: 45 },
  festival: { count: 176, speed: 38, spread: 46, ticks: 165, delay: 460 },
  soft: { count: 92, speed: 3, spread: 104, ticks: 195, delay: 650 },
}

const defaultShapes: Record<ConfettiVariant | "preset", ConfettiShape[]> = {
  classic: ["square"],
  festival: ["ribbon", "square", "square", "square", "square"],
  soft: ["circle"],
  preset: ["square", "strip", "circle"],
}

function makeParticles(options: ConfettiOptions) {
  const { variant, preset, origin, shapes, drift = 0, gravity = 1 } = options
  const base = confettiPresets[preset ?? "medium"]
  const style = variant && !preset ? styles[variant] : undefined
  const width = window.innerWidth
  const height = window.innerHeight
  const scale = Math.min(1, width / 640)
  const point = resolveOrigin(origin)
  const density = style
    ? style.count * (0.55 + scale * 0.45)
    : base.particleCount
  const count = Math.round(options.particleCount ?? density)
  if (!Number.isFinite(count) || count <= 0) return []

  const festival = variant === "festival"
  const rain = variant === "soft"
  const automatic = !origin && (festival || rain)
  const sideAngle = (Math.atan2(width * 0.52, height) * 180) / Math.PI
  const sideSpread = Math.min(styles.festival.spread, sideAngle * 1.8)
  const spread =
    options.spread ??
    (automatic && festival && style
      ? sideSpread
      : (style?.spread ?? base.spread))
  const speed = options.startVelocity ?? style?.speed ?? base.startVelocity
  const ticks = options.ticks ?? style?.ticks ?? base.ticks
  if (!Number.isFinite(ticks) || ticks <= 0) return []
  const scalar = Math.max(0, options.scalar ?? base.scalar)
  const colors = options.colors?.length ? options.colors : defaultColors
  const palette = resolveColors(colors)
  const choices = shapes?.length ? shapes : defaultShapes[variant ?? "preset"]
  const maxDelay = variant ? styles[variant].delay : 0
  const start = performance.now()
  const fallSpeed = rain ? height / 145 : variant ? 5 : 3
  const sideScale = Math.hypot(width * 0.52, height) / 1050

  return Array.from({ length: count }, (_, index) => {
    const side = index % 2 ? 1 : -1
    const size = scalar * random(5, 10)
    const shape = choices[Math.floor(Math.random() * choices.length)]
    let length = size * random(1, 1.65)
    if (shape === "ribbon") length = size * random(4, 7)
    if (shape === "strip") length = size * 2.5
    let { x, y } = point
    let angle = options.angle ?? (rain ? -90 : 90)
    if (automatic && festival) {
      x = side === 1 ? 0 : width
      y = height * random(0.77, 0.86)
      angle = options.angle ?? 90 - side * Math.min(sideAngle, 60)
    } else if (automatic && rain) {
      x = random(0, width)
      y = -size
    }

    // A faster core rises above the wider, lower skirt of the paper burst.
    const core =
      variant === "classic" &&
      !preset &&
      options.spread == null &&
      index % 3 === 0
    const radians =
      ((angle + random(-0.5, 0.5) * spread * (core ? 0.38 : 1)) * Math.PI) / 180
    const velocity = speed * random(0.65, 1.32) * (core ? 1.22 : 1)
    let vx = Math.cos(radians) * velocity
    let vy = -Math.sin(radians) * velocity
    if (style && options.startVelocity == null && options.angle == null) {
      if (festival && automatic) {
        vx *= sideScale
        vy *= sideScale
      } else if (!rain) {
        vx *= scale
        vy *= Math.min(1, Math.max(0.5, y / 410))
      }
    }
    const delay = random(0, maxDelay)
    return {
      x,
      y,
      vx,
      vy,
      drift,
      shape,
      size,
      start: start + delay,
      signal: options.signal,
      lifetime: ticks * (style && options.ticks == null ? random(0.78, 1) : 1),
      decay: Math.max(
        0,
        options.decay ?? (variant ? random(0.937, 0.952) : 0.9),
      ),
      fall: gravity * fallSpeed * random(0.8, 1.18),
      flutter: random(8, 23) * (rain ? 1.8 : 1) * scalar,
      color: palette[index % palette.length],
      length,
      phase: random(0, Math.PI * 2),
      spin: side * random(2, 7),
      flip: random(5, 13) * (rain ? 0.56 : 1),
    }
  })
}

type Particle = ReturnType<typeof makeParticles>[number]

// One shared canvas for every burst on the page
let canvas: HTMLCanvasElement | null = null
let ctx: CanvasRenderingContext2D | null = null
let particles: Particle[] = []
let frame = 0
let dpr = 1
const waiters: Array<() => void> = []

function resize() {
  if (!canvas || !ctx) return
  dpr = Math.min(window.devicePixelRatio || 1, 2)
  // Backing store in device pixels, drawing stays in CSS pixels
  canvas.width = Math.round(window.innerWidth * dpr)
  canvas.height = Math.round(window.innerHeight * dpr)
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
}

function mount(zIndex: number) {
  if (canvas) {
    canvas.style.zIndex = String(zIndex)
    return
  }
  canvas = document.createElement("canvas")
  canvas.setAttribute("aria-hidden", "true")
  Object.assign(canvas.style, {
    position: "fixed",
    inset: "0",
    width: "100%",
    height: "100%",
    pointerEvents: "none",
    zIndex: String(zIndex),
  })
  document.body.appendChild(canvas)
  ctx = canvas.getContext("2d")
  resize()
  window.addEventListener("resize", resize)
}

function unmount() {
  cancelAnimationFrame(frame)
  frame = 0
  window.removeEventListener("resize", resize)
  canvas?.remove()
  canvas = null
  ctx = null
  particles = []
  for (const done of waiters.splice(0)) done()
}

function draw(ctx: CanvasRenderingContext2D, p: Particle, now: number) {
  const time = (now - p.start) / 1000
  const age = time * 60
  if (p.signal?.aborted || age >= p.lifetime) return false
  if (age < 0) return true

  // Sum the decaying launch velocity in 60 Hz units. Gravity builds up
  // separately so an unimpeded launch (decay = 1) still falls.
  const travel = p.decay === 1 ? age : (1 - p.decay ** age) / (1 - p.decay)
  const sway = Math.sin(p.phase + time * (4 + p.flip * 0.14))
  const flutter = sway * p.flutter * (1 - Math.exp(-time * 2.8))
  const x = p.x + p.vx * travel + p.drift * age + flutter
  const y =
    p.y + p.vy * travel + p.fall * (age - (1 - Math.exp(-age / 14)) * 14)
  if (y > window.innerHeight + p.length && p.fall >= 0 && p.vy >= 0)
    return false
  const flip = p.phase + p.flip * time + 0.32 * sway
  const tilt = Math.cos(flip)
  const face = Math.abs(tilt)
  const fade = Math.min(1, (p.lifetime - age) / 60 / 0.42)

  ctx.save()
  ctx.translate(x, y)
  ctx.rotate(p.phase + p.spin * time + 0.35 * Math.sin(flip))
  ctx.scale(0.16 + 0.84 * face, 1)
  ctx.globalAlpha = fade * (tilt > 0 ? 1 : 0.72)
  ctx.fillStyle = p.color
  const w = p.shape === "strip" ? p.size * 0.42 : p.size
  const h = p.length
  ctx.beginPath()
  if (p.shape === "ribbon") {
    const curl = Math.sin(flip) * w * 1.6
    ctx.moveTo(0, -h / 2)
    ctx.bezierCurveTo(curl, -h / 6, -curl, h / 6, 0, h / 2)
    ctx.lineTo(w / 2, h / 2)
    ctx.bezierCurveTo(w / 2 - curl, h / 6, w / 2 + curl, -h / 6, w / 2, -h / 2)
  } else if (p.shape === "circle") {
    ctx.ellipse(0, 0, w / 2, h / 2, 0, 0, Math.PI * 2)
  } else {
    ctx.rect(-w / 2, -h / 2, w, h)
  }
  ctx.fill()
  ctx.restore()
  return true
}

function loop(time: number) {
  if (!ctx || !canvas) {
    // No 2D context: drop the burst so promises resolve and later bursts can start
    unmount()
    return
  }
  ctx.clearRect(0, 0, window.innerWidth, window.innerHeight)
  const context = ctx
  particles = particles.filter((particle) => draw(context, particle, time))

  if (particles.length === 0) {
    unmount()
    return
  }
  frame = requestAnimationFrame(loop)
}

function resolveOrigin(origin: ConfettiOrigin | undefined) {
  if (!origin) return { x: window.innerWidth / 2, y: window.innerHeight * 0.65 }
  const el =
    origin instanceof Element
      ? origin
      : "current" in origin
        ? origin.current
        : null
  if (el) {
    const r = el.getBoundingClientRect()
    return { x: r.left + r.width / 2, y: r.top + r.height / 2 }
  }
  if ("x" in origin) return origin
  return { x: window.innerWidth / 2, y: window.innerHeight * 0.65 }
}

// Normalizes a user color to something canvas understands (resolves var() and
// bare HSL channels like "220 70% 50%"). Invalid values are dropped.
function resolveColors(values: string[]) {
  const probe = document.createElement("span")
  probe.style.display = "none"
  document.body.appendChild(probe)
  const out: string[] = []
  for (const value of values) {
    for (const candidate of [value, `hsl(${value})`]) {
      if (!CSS.supports("color", candidate)) continue
      probe.style.color = candidate
      out.push(getComputedStyle(probe).color || candidate)
      break
    }
  }
  probe.remove()
  return out.length ? out : [getComputedStyle(document.body).color]
}

export function prefersReducedMotion() {
  return (
    typeof window !== "undefined" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  )
}

/**
 * Fires one burst. Resolves when the overlay is cleared.
 * Safe to call many times, bursts share one canvas.
 */
export function fireConfetti(options: ConfettiOptions = {}): Promise<void> {
  if (typeof window === "undefined") return Promise.resolve()
  if (
    options.signal?.aborted ||
    (options.respectReducedMotion !== false && prefersReducedMotion())
  ) {
    return Promise.resolve()
  }
  const burst = makeParticles(options)
  if (!burst.length) return Promise.resolve()
  mount(options.zIndex ?? 100)
  for (const particle of burst) particles.push(particle)
  const done = new Promise<void>((resolve) => waiters.push(resolve))
  if (!frame) frame = requestAnimationFrame(loop)
  return done
}

/** Returns a stable fire function with default options merged in */
export function useConfetti(defaults?: ConfettiOptions) {
  const key = JSON.stringify(defaults ?? {}, (k, v) =>
    k === "origin" || k === "signal" ? undefined : v,
  )
  const base = useMemo(() => defaults, [key])
  const origin = defaults?.origin
  const signal = defaults?.signal

  const fire = useCallback(
    (options?: ConfettiOptions) =>
      fireConfetti({ ...base, origin, signal, ...options }),
    [base, origin, signal],
  )
  return { fire }
}

export type ConfettiButtonProps = ComponentProps<"button"> & {
  /** Burst options, origin defaults to the button itself */
  options?: ConfettiOptions
  variant?: ConfettiVariant
}

export function ConfettiButton({
  options,
  variant = options?.variant,
  onClick,
  className,
  type = "button",
  ...props
}: ConfettiButtonProps) {
  const handleClick = (event: MouseEvent<HTMLButtonElement>) => {
    onClick?.(event)
    if (event.defaultPrevented) return
    const origin =
      variant === "festival" || variant === "soft"
        ? undefined
        : event.currentTarget
    fireConfetti({ origin, ...options, variant })
  }

  return (
    <button
      type={type}
      onClick={handleClick}
      className={cn(
        "inline-flex h-9 cursor-pointer items-center justify-center gap-2 rounded-md bg-primary px-4 text-sm font-medium whitespace-nowrap text-primary-foreground transition-[color,background-color,transform] outline-none hover:bg-primary/90 focus-visible:ring-[0.1875rem] focus-visible:ring-ring/50 active:scale-[0.97] disabled:pointer-events-none disabled:opacity-50 motion-reduce:active:scale-100",
        className,
      )}
      {...props}
    />
  )
}
