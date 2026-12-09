import * as React from "react"
import { cn } from "@/lib/utils"

export type MeshGradientProps = Omit<React.ComponentProps<"div">, "children"> & {
  /**
   * Blob colors, any CSS color or `var()`. One blob per color.
   * Defaults to the theme chart palette (falls back to `--color-primary`),
   * so it follows light and dark mode.
   */
  colors?: string[]
  /** Animation speed multiplier, 0 freezes the blobs */
  speed?: number
  /** Blur radius of the blobs in pixels */
  blur?: number
  /** Opacity of the blobs, 0 to 1 */
  blobOpacity?: number
  /** Opacity of the film grain layer, 0 disables it */
  grain?: number
  /** Fade the gradient out towards the edges with a radial mask */
  vignette?: boolean
}

/** Theme colors used when `colors` is not passed */
export const MESH_GRADIENT_THEME_COLORS = [
  "var(--color-chart-1, var(--color-primary))",
  "var(--color-chart-2, var(--color-primary))",
  "var(--color-chart-3, var(--color-primary))",
  "var(--color-chart-4, var(--color-primary))",
  "var(--color-chart-5, var(--color-primary))",
]

// Start position, size and base duration (s) for each blob slot
const SLOTS = [
  { left: "-10%", top: "-15%", size: "60%", duration: 22 },
  { left: "45%", top: "-20%", size: "55%", duration: 26 },
  { left: "55%", top: "40%", size: "60%", duration: 30 },
  { left: "-5%", top: "45%", size: "55%", duration: 24 },
  { left: "25%", top: "15%", size: "45%", duration: 34 },
]

const ANIMATIONS = [
  "gooseui-mesh-a",
  "gooseui-mesh-b",
  "gooseui-mesh-c",
  "gooseui-mesh-d",
  "gooseui-mesh-e",
]

const KEYFRAMES = `
@keyframes gooseui-mesh-a{0%,100%{transform:translate(0,0) scale(1)}33%{transform:translate(18%,12%) scale(1.15)}66%{transform:translate(-8%,20%) scale(.9)}}
@keyframes gooseui-mesh-b{0%,100%{transform:translate(0,0) scale(1)}33%{transform:translate(-20%,15%) scale(.9)}66%{transform:translate(10%,25%) scale(1.1)}}
@keyframes gooseui-mesh-c{0%,100%{transform:translate(0,0) scale(1)}33%{transform:translate(-15%,-18%) scale(1.1)}66%{transform:translate(-25%,5%) scale(.95)}}
@keyframes gooseui-mesh-d{0%,100%{transform:translate(0,0) scale(1)}33%{transform:translate(20%,-15%) scale(1.05)}66%{transform:translate(28%,-5%) scale(.9)}}
@keyframes gooseui-mesh-e{0%,100%{transform:translate(0,0) scale(1)}50%{transform:translate(-12%,14%) scale(1.2)}}
@media (prefers-reduced-motion:reduce){[data-gooseui-mesh-blob]{animation:none!important}}
`

const GRAIN_SVG = `<svg xmlns='http://www.w3.org/2000/svg' width='200' height='200'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.8' numOctaves='3' stitchTiles='stitch'/><feColorMatrix type='saturate' values='0'/></filter><rect width='100%' height='100%' filter='url(#n)'/></svg>`
const GRAIN_URL = `url("data:image/svg+xml,${encodeURIComponent(GRAIN_SVG)}")`

const VIGNETTE = "radial-gradient(ellipse at center, black 40%, transparent 85%)"

/**
 * Animated mesh gradient: blurred color blobs drifting under a film grain
 * layer. Pure CSS, no JavaScript. It fills the nearest positioned parent,
 * so drop it into a `relative` section with a background and put content
 * above it. Decorative and hidden from assistive tech; respects reduced motion.
 */
export function MeshGradient({
  colors = MESH_GRADIENT_THEME_COLORS,
  speed = 1,
  blur = 80,
  blobOpacity = 0.7,
  grain = 0.15,
  vignette = false,
  className,
  style,
  ...props
}: MeshGradientProps) {
  const running = speed > 0
  const safeSpeed = running ? speed : 1

  return (
    <div
      aria-hidden="true"
      data-slot="mesh-gradient"
      className={cn(
        "pointer-events-none absolute inset-0 isolate overflow-hidden",
        className,
      )}
      style={
        vignette
          ? { maskImage: VIGNETTE, WebkitMaskImage: VIGNETTE, ...style }
          : style
      }
      {...props}
    >
      <style>{KEYFRAMES}</style>
      {colors.map((color, i) => {
        const slot = SLOTS[i % SLOTS.length]
        return (
          <div
            key={i}
            data-gooseui-mesh-blob=""
            className="absolute aspect-square rounded-full will-change-transform"
            style={{
              left: slot.left,
              top: slot.top,
              width: slot.size,
              backgroundColor: color,
              opacity: blobOpacity,
              filter: `blur(${blur}px)`,
              animation: `${ANIMATIONS[i % ANIMATIONS.length]} ${slot.duration / safeSpeed}s ease-in-out infinite`,
              animationPlayState: running ? "running" : "paused",
            }}
          />
        )
      })}
      {grain > 0 && (
        <div
          className="absolute inset-0"
          style={{ backgroundImage: GRAIN_URL, opacity: grain }}
        />
      )}
    </div>
  )
}
