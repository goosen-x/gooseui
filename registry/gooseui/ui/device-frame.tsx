import type * as React from "react"
import { cn } from "@/lib/utils"
import { DeviceFrameController } from "@/registry/gooseui/ui/device-frame.client"

export type DeviceFrameFinish =
  | "black"
  | "titanium"
  | "silver"
  | "gold"
  | "blue"

export type DeviceFrameOrientation = "portrait" | "landscape"

export type DeviceFrameModel = "phone" | "foldable"

export type DeviceFrameProps = Omit<React.ComponentProps<"div">, "children"> & {
  /** Anything that goes on the screen: image, video, iframe, a component */
  children?: React.ReactNode
  /** Shortcut for a plain picture on the screen. Ignored when `children` is set */
  src?: string
  /** Alt text of the `src` picture. Empty by default (decorative) */
  alt?: string
  /** Body palette. Decorative; override a single color with `--device-frame` */
  finish?: DeviceFrameFinish
  /** "phone" is a classic slab, "foldable" a book-style phone that folds in half */
  model?: DeviceFrameModel
  /** Foldable only: closed (cover screen) or open (wide inner screen). Animated */
  folded?: boolean
  /** The body is rotated, the content stays upright and gets the new proportions. Phone only */
  orientation?: DeviceFrameOrientation
  /** Dynamic Island cut-out; a punch-hole camera on a foldable */
  island?: boolean
  /** Black bezel thickness in percent of the short side of the device */
  bezel?: number
  /** Degrees the phone leans toward the mouse. 0 turns the tilt off */
  tilt?: number
  /** Rises a little on hover (CSS only) */
  lift?: boolean
  /** Slow bobbing at rest (CSS only) */
  float?: boolean
  /** Rotate by dragging the frame (or anywhere with Alt held). Springs back on release */
  drag?: boolean
  /** Fades and spins in the first time the phone scrolls into view */
  intro?: boolean
  /** Distance of the viewer in device widths. Smaller means a stronger 3D effect */
  perspective?: number
  /** Initial rotation in degrees */
  rotateX?: number
  rotateY?: number
  rotateZ?: number
  /** The screen scrolls natively (vertical) */
  scrollable?: boolean
  /** Accessible name of the scrollable screen */
  screenLabel?: string
}

const SLICES = [1, 2, 3, 4, 5, 6, 7, 8]

// Side buttons in a portrait body, as fractions of the short side:
// position of the top edge and length. A landscape body reuses the same
// numbers along its other axis (left becomes bottom, right becomes top).
const BUTTONS = [
  { side: "left", pos: 0.17, len: 0.045 },
  { side: "left", pos: 0.26, len: 0.075 },
  { side: "left", pos: 0.355, len: 0.075 },
  { side: "right", pos: 0.3, len: 0.12 },
] as const

// A foldable has the hinge on the left, so its keys sit on the right edge only
const FOLD_BUTTONS = [
  { side: "right", pos: 0.26, len: 0.1 },
  { side: "right", pos: 0.42, len: 0.16 },
] as const

// Everything is sized from one unit, the short side of the phone, taken from
// the width of the root (a size container) with `cqw`. Colors are custom
// properties, so a phone can override any of them with `style`.
const STYLES = `
@property --df-px { syntax: "<number>"; inherits: true; initial-value: 0; }
@property --df-py { syntax: "<number>"; inherits: true; initial-value: 0; }
@property --df-dx { syntax: "<number>"; inherits: true; initial-value: 0; }
@property --df-dy { syntax: "<number>"; inherits: true; initial-value: 0; }
@property --df-iy { syntax: "<number>"; inherits: true; initial-value: 0; }
@property --df-open { syntax: "<number>"; inherits: true; initial-value: 0; }

[data-slot="device-frame"] {
  --device-bezel-color: oklch(0.1 0 0);
  --device-screen: oklch(0 0 0);
  --device-shadow: oklch(0 0 0 / 0.5);
  --df-short: 100cqw;
  --df-radius: calc(var(--df-short) * 0.165);
  --df-rim: calc(var(--df-short) * 0.02);
  --df-depth: calc(var(--df-short) * 0.118);
  --df-bezel: calc(var(--df-short) * var(--df-bezel-k, 3.4) / 100);
  --df-inset: calc(var(--df-rim) + var(--df-bezel));
  --df-light: color-mix(in oklab, var(--device-frame) calc(100% - var(--df-hi)), white);
  --df-dark: color-mix(in oklab, var(--device-frame) calc(100% - var(--df-lo)), black);
  --df-ax: calc(var(--df-rx, 0) + var(--df-px, 0) + var(--df-dx, 0));
  --df-ay: calc(var(--df-ry, 0) + var(--df-py, 0) + var(--df-dy, 0) + var(--df-iy, 0));
  position: relative;
  container-type: inline-size;
  -webkit-tap-highlight-color: transparent;
  transition:
    --df-px 900ms cubic-bezier(0.2, 0.8, 0.2, 1),
    --df-py 900ms cubic-bezier(0.2, 0.8, 0.2, 1),
    --df-dx 900ms cubic-bezier(0.2, 0.8, 0.2, 1),
    --df-dy 900ms cubic-bezier(0.2, 0.8, 0.2, 1),
    --df-open 750ms cubic-bezier(0.65, 0, 0.3, 1);
}
[data-slot="device-frame"][data-orientation="landscape"] {
  --df-short: calc(100cqw * 70 / 146);
}
/* Foldable: the root keeps the open size (146 x 104), the closed body is the
   middle half of it. --df-open runs 0 (closed) to 1 (open); the body width,
   the thickness, the hinge and the crease all follow it */
[data-slot="device-frame"][data-model="foldable"] {
  --df-short: 50cqw;
  --df-radius: calc(var(--df-short) * 0.155);
  --df-depth: calc(var(--df-short) * 0.118 * (1.7 - 0.7 * var(--df-open)));
}
[data-slot="device-frame"][data-model="foldable"][data-folded="false"] {
  --df-open: 1;
}
[data-slot="device-frame"][data-finish="black"] {
  --device-frame: oklch(0.27 0.006 260);
  --df-hi: 30%;
  --df-lo: 50%;
}
[data-slot="device-frame"][data-finish="titanium"] {
  --device-frame: oklch(0.6 0.014 75);
  --df-hi: 35%;
  --df-lo: 40%;
}
[data-slot="device-frame"][data-finish="silver"] {
  --device-frame: oklch(0.84 0.005 250);
  --df-hi: 55%;
  --df-lo: 28%;
}
[data-slot="device-frame"][data-finish="gold"] {
  --device-frame: oklch(0.78 0.075 85);
  --df-hi: 35%;
  --df-lo: 38%;
}
[data-slot="device-frame"][data-finish="blue"] {
  --device-frame: oklch(0.42 0.045 255);
  --df-hi: 32%;
  --df-lo: 45%;
}
[data-slot="device-frame"][data-interacting] {
  transition-duration: 140ms, 140ms, 140ms, 140ms, 750ms;
}
[data-slot="device-frame"][data-dragging] {
  transition-duration: 50ms, 50ms, 50ms, 50ms, 750ms;
  user-select: none;
  -webkit-user-select: none;
}
[data-slot="device-frame"][data-dragging],
[data-slot="device-frame"][data-dragging] * {
  cursor: grabbing;
}

[data-slot="device-frame-stage"] {
  position: relative;
  width: 100%;
  aspect-ratio: 70 / 146;
  perspective: calc(100cqw * var(--df-persp, 5));
}
[data-orientation="landscape"] > [data-slot="device-frame-stage"] {
  aspect-ratio: 146 / 70;
}
[data-model="foldable"] > [data-slot="device-frame-stage"] {
  aspect-ratio: 146 / 104;
}
[data-slot="device-frame-float"],
[data-slot="device-frame-lift"],
[data-slot="device-frame-body"] {
  position: absolute;
  inset: 0;
  transform-style: preserve-3d;
}
[data-slot="device-frame-body"] {
  transform:
    rotateX(calc(var(--df-ax) * 1deg))
    rotateY(calc(var(--df-ay) * 1deg))
    rotateZ(calc(var(--df-rz, 0) * 1deg));
}
[data-model="foldable"] [data-slot="device-frame-body"] {
  inset-inline: calc((1 - var(--df-open)) * 25%);
}

[data-slot="device-frame-shadow"] {
  position: absolute;
  inset-inline: 12%;
  bottom: calc(var(--df-short) * -0.07);
  height: calc(var(--df-short) * 0.1);
  pointer-events: none;
}
[data-model="foldable"] > [data-slot="device-frame-shadow"] {
  inset-inline: calc(12% + (1 - var(--df-open)) * 22%);
}
[data-slot="device-frame-shadow"]::before {
  content: "";
  position: absolute;
  inset: 0;
  background: radial-gradient(closest-side, var(--device-shadow), transparent);
}

[data-slot="device-frame-slice"] {
  position: absolute;
  inset: 0;
  border-radius: var(--df-radius);
  transform: translateZ(calc(var(--df-depth) * var(--i) / -8));
  background: var(--device-frame);
}
[data-slot="device-frame-slice"][data-i="1"] { background: var(--df-light); }
[data-slot="device-frame-slice"][data-i="7"] { background: var(--df-dark); }
[data-slot="device-frame-slice"][data-i="8"] {
  background: linear-gradient(145deg, var(--df-light), var(--device-frame) 45%, var(--df-dark));
}
[data-slot="device-frame-button"] {
  position: absolute;
  border-radius: calc(var(--df-short) * 0.006);
  background: linear-gradient(90deg, var(--df-dark), var(--device-frame) 50%, var(--df-light));
  transform: translateZ(calc(var(--df-depth) * -0.5));
}
[data-slot="device-frame-button"][data-side="left"] {
  left: calc(var(--df-short) * -0.01);
  width: calc(var(--df-short) * 0.013);
  top: calc(var(--df-short) * var(--pos));
  height: calc(var(--df-short) * var(--len));
}
[data-slot="device-frame-button"][data-side="right"] {
  right: calc(var(--df-short) * -0.01);
  width: calc(var(--df-short) * 0.013);
  top: calc(var(--df-short) * var(--pos));
  height: calc(var(--df-short) * var(--len));
}
[data-orientation="landscape"] [data-slot="device-frame-button"][data-side="left"] {
  inset: auto auto calc(var(--df-short) * -0.01) calc(var(--df-short) * var(--pos));
  width: calc(var(--df-short) * var(--len));
  height: calc(var(--df-short) * 0.013);
}
[data-orientation="landscape"] [data-slot="device-frame-button"][data-side="right"] {
  inset: calc(var(--df-short) * -0.01) auto auto calc(var(--df-short) * var(--pos));
  width: calc(var(--df-short) * var(--len));
  height: calc(var(--df-short) * 0.013);
}

[data-slot="device-frame-front"] {
  position: absolute;
  inset: 0;
  border-radius: var(--df-radius);
  -webkit-backface-visibility: hidden;
  backface-visibility: hidden;
}
[data-slot="device-frame-shell"] {
  position: absolute;
  inset: 0;
  border-radius: var(--df-radius);
  background: conic-gradient(
    from calc(30deg + var(--df-ay) * 2deg),
    var(--device-frame),
    var(--df-light) 6%,
    var(--device-frame) 14%,
    var(--df-dark) 30%,
    var(--device-frame) 44%,
    var(--df-light) 52%,
    var(--device-frame) 64%,
    var(--df-dark) 82%,
    var(--device-frame)
  );
  box-shadow:
    inset 0 0 0 calc(var(--df-short) * 0.004) color-mix(in oklab, var(--df-light) 60%, transparent),
    inset 0 0 calc(var(--df-short) * 0.012) oklch(0 0 0 / 0.35);
  touch-action: none;
}
[data-slot="device-frame-bezel"] {
  position: absolute;
  inset: var(--df-rim);
  border-radius: max(0px, calc(var(--df-radius) - var(--df-rim)));
  background: var(--device-bezel-color);
  box-shadow:
    0 0 0 calc(var(--df-short) * 0.002) oklch(0 0 0 / 0.6),
    inset 0 0 0 1px oklch(1 0 0 / 0.05);
  touch-action: none;
}
[data-drag="true"] [data-slot="device-frame-shell"],
[data-drag="true"] [data-slot="device-frame-bezel"],
[data-drag="true"] [data-slot="device-frame-hinge"],
[data-drag="true"][data-drag-area="screen"] [data-slot="device-frame-screen"] {
  cursor: grab;
}
[data-slot="device-frame-screen"] {
  position: absolute;
  inset: var(--df-inset);
  border-radius: max(0px, calc(var(--df-radius) - var(--df-inset)));
  overflow: hidden;
  isolation: isolate;
  background: var(--device-screen);
  container: device-screen / inline-size;
}
[data-slot="device-frame-content"] {
  position: absolute;
  inset: 0;
}
[data-slot="device-frame-content"][data-scrollable="true"] {
  overflow-y: auto;
  overscroll-behavior: contain;
  scrollbar-width: thin;
  scrollbar-color: color-mix(in oklab, var(--foreground) 40%, transparent) transparent;
}
[data-slot="device-frame-content"][data-scrollable="true"]::-webkit-scrollbar {
  width: 6px;
}
[data-slot="device-frame-content"][data-scrollable="true"]::-webkit-scrollbar-thumb {
  border-radius: 3px;
  background: color-mix(in oklab, var(--foreground) 40%, transparent);
}
[data-slot="device-frame-content"][data-scrollable="true"]:focus-visible {
  outline: 2px solid var(--ring);
  outline-offset: -2px;
}

[data-slot="device-frame-island"] {
  position: absolute;
  top: calc(var(--df-inset) + var(--df-short) * 0.027);
  left: 50%;
  width: calc(var(--df-short) * 0.31);
  height: calc(var(--df-short) * 0.09);
  translate: -50% 0;
  border-radius: 999px;
  background: oklch(0 0 0);
  pointer-events: none;
}
[data-orientation="landscape"] [data-slot="device-frame-island"] {
  top: 50%;
  left: calc(var(--df-inset) + var(--df-short) * 0.027);
  width: calc(var(--df-short) * 0.09);
  height: calc(var(--df-short) * 0.31);
  translate: 0 -50%;
}
[data-slot="device-frame-island"]::after {
  content: "";
  position: absolute;
  top: 50%;
  right: calc(var(--df-short) * 0.028);
  width: calc(var(--df-short) * 0.034);
  aspect-ratio: 1;
  translate: 0 -50%;
  border-radius: 50%;
  background: radial-gradient(circle at 35% 35%, oklch(0.4 0.08 260), oklch(0.12 0.03 260) 60%, oklch(0 0 0));
}
[data-orientation="landscape"] [data-slot="device-frame-island"]::after {
  top: calc(var(--df-short) * 0.028);
  right: auto;
  left: 50%;
  translate: -50% 0;
}
[data-slot="device-frame-glare"] {
  position: absolute;
  inset: var(--df-inset);
  border-radius: max(0px, calc(var(--df-radius) - var(--df-inset)));
  pointer-events: none;
  background: linear-gradient(
    calc(115deg + var(--df-ax) * 0.6deg),
    transparent calc(18% - var(--df-ay) * 0.9%),
    oklch(1 0 0 / 0.13) calc(33% - var(--df-ay) * 0.9%),
    oklch(1 0 0 / 0.03) calc(46% - var(--df-ay) * 0.9%),
    transparent calc(47% - var(--df-ay) * 0.9%)
  );
}

/* Foldable parts. The spine of the hinge shows on the left of the closed
   body and slides under it while the phone opens */
[data-slot="device-frame-hinge"] {
  position: absolute;
  top: 5%;
  bottom: 5%;
  left: calc(var(--df-short) * -0.03);
  width: calc(var(--df-short) * 0.06);
  border-radius: 999px;
  background: linear-gradient(
    90deg,
    var(--df-dark),
    var(--df-light) 30%,
    var(--device-frame) 55%,
    var(--df-dark)
  );
  box-shadow: inset 0 0 0 calc(var(--df-short) * 0.003) oklch(0 0 0 / 0.25);
  transform: translateZ(calc(var(--df-depth) * -0.5));
  opacity: calc(1 - var(--df-open));
  translate: calc(var(--df-open) * var(--df-short) * 0.04) 0;
  touch-action: none;
}
[data-slot="device-frame-speaker"] {
  position: absolute;
  top: calc(var(--df-rim) + var(--df-bezel) * 0.4);
  left: 50%;
  width: calc(var(--df-short) * 0.22);
  height: max(1px, calc(var(--df-short) * 0.007));
  translate: -50% -50%;
  background: linear-gradient(
    90deg,
    oklch(0.32 0 0) 0 44%,
    transparent 44% 56%,
    oklch(0.32 0 0) 56%
  );
  border-radius: 999px;
  opacity: calc(1 - var(--df-open));
  pointer-events: none;
}
[data-slot="device-frame-camera"] {
  position: absolute;
  top: calc(var(--df-inset) + var(--df-short) * 0.04);
  right: calc(var(--df-inset) + var(--df-short) * 0.05);
  width: calc(var(--df-short) * 0.05);
  aspect-ratio: 1;
  border-radius: 50%;
  background: radial-gradient(circle at 35% 35%, oklch(0.4 0.08 260), oklch(0.12 0.03 260) 45%, oklch(0 0 0) 70%);
  box-shadow: 0 0 0 calc(var(--df-short) * 0.006) oklch(0 0 0);
  pointer-events: none;
}
[data-slot="device-frame-crease"] {
  position: absolute;
  top: 0;
  bottom: 0;
  left: 50%;
  width: calc(var(--df-short) * 0.05);
  translate: -50% 0;
  background: linear-gradient(
    90deg,
    transparent,
    oklch(0 0 0 / 0.16) 38%,
    oklch(0 0 0 / 0.5) 49%,
    oklch(1 0 0 / 0.14) 52%,
    oklch(0 0 0 / 0.08) 64%,
    transparent
  );
  opacity: var(--df-open);
  pointer-events: none;
}
/* While it opens, the body swings a little and the left leaf is in shade,
   both peak halfway. Guarded: without trig functions it simply resizes */
@supports (width: calc(1px * sin(30deg))) {
  [data-model="foldable"] [data-slot="device-frame-body"] {
    rotate: y calc(sin(var(--df-open) * 180deg) * -16deg);
  }
  [data-slot="device-frame-leaf"] {
    position: absolute;
    inset: var(--df-inset);
    right: 50%;
    border-radius: max(0px, calc(var(--df-radius) - var(--df-inset))) 0 0
      max(0px, calc(var(--df-radius) - var(--df-inset)));
    background: linear-gradient(90deg, oklch(0 0 0 / 0.55), oklch(0 0 0 / 0.15));
    opacity: calc(sin(var(--df-open) * 180deg));
    pointer-events: none;
  }
}

[data-slot="device-frame"][data-float="true"] [data-slot="device-frame-float"] {
  animation: gooseui-device-float 7s ease-in-out infinite;
}
[data-slot="device-frame"][data-float="true"] [data-slot="device-frame-shadow"]::before {
  animation: gooseui-device-float-shadow 7s ease-in-out infinite;
}
[data-slot="device-frame"][data-visible="false"] [data-slot="device-frame-float"],
[data-slot="device-frame"][data-visible="false"] [data-slot="device-frame-shadow"]::before {
  animation-play-state: paused;
}
@keyframes gooseui-device-float {
  0%, 100% { transform: translate3d(0, 0, 0) rotateX(0deg) rotateY(0deg); }
  50% { transform: translate3d(0, -1.6%, 0) rotateX(1.6deg) rotateY(-2.4deg); }
}
@keyframes gooseui-device-float-shadow {
  0%, 100% { transform: scale(1); opacity: 1; }
  50% { transform: scale(0.9); opacity: 0.7; }
}

[data-slot="device-frame"][data-intro="pending"] [data-slot="device-frame-stage"] {
  opacity: 0;
}
[data-slot="device-frame"][data-intro="play"] {
  animation: gooseui-device-intro-spin 1200ms cubic-bezier(0.2, 0.8, 0.2, 1) backwards;
}
[data-slot="device-frame"][data-intro="play"] [data-slot="device-frame-stage"] {
  animation: gooseui-device-intro 900ms cubic-bezier(0.2, 0.8, 0.2, 1) backwards;
}
@keyframes gooseui-device-intro {
  from { opacity: 0; transform: translateY(8%) scale(0.94); }
}
@keyframes gooseui-device-intro-spin {
  from { --df-iy: -28; }
}
@media (scripting: none) {
  [data-slot="device-frame"][data-intro="pending"] [data-slot="device-frame-stage"] {
    opacity: 1;
  }
}

@media (hover: hover) and (prefers-reduced-motion: no-preference) {
  [data-slot="device-frame"][data-lift="true"] [data-slot="device-frame-lift"] {
    transition: transform 450ms cubic-bezier(0.2, 0.8, 0.2, 1);
  }
  [data-slot="device-frame"][data-lift="true"] [data-slot="device-frame-shadow"] {
    transition: transform 450ms cubic-bezier(0.2, 0.8, 0.2, 1), opacity 450ms ease;
  }
  [data-slot="device-frame"][data-lift="true"]:hover [data-slot="device-frame-lift"] {
    transform: translate3d(0, -1.5%, 0) scale(1.025);
  }
  [data-slot="device-frame"][data-lift="true"]:hover [data-slot="device-frame-shadow"] {
    transform: scale(0.88);
    opacity: 0.65;
  }
}
@media (prefers-reduced-motion: reduce) {
  [data-slot="device-frame"],
  [data-slot="device-frame"][data-interacting],
  [data-slot="device-frame"][data-dragging] {
    transition: none;
  }
  [data-slot="device-frame"][data-float="true"] [data-slot="device-frame-float"],
  [data-slot="device-frame"][data-float="true"] [data-slot="device-frame-shadow"]::before,
  [data-slot="device-frame"][data-intro="play"],
  [data-slot="device-frame"][data-intro="play"] [data-slot="device-frame-stage"] {
    animation: none;
  }
  [data-slot="device-frame"][data-intro="pending"] [data-slot="device-frame-stage"] {
    opacity: 1;
  }
}
`

/**
 * A 3D phone mockup drawn with CSS layers: a metal body with an edge sheen, a
 * black bezel, a Dynamic Island, side buttons, a glass glare that follows the
 * angle and a soft contact shadow. Any content goes on the screen. The markup
 * is server-rendered; bobbing, hover lift and the intro are plain CSS, and a
 * small client island only writes the pointer-driven rotation as CSS variables.
 * `model="foldable"` draws a book-style foldable instead: `folded` switches
 * between the cover screen and the wide inner screen with a CSS transition.
 */
export function DeviceFrame({
  children,
  src,
  alt = "",
  finish = "black",
  model = "phone",
  folded = false,
  orientation = "portrait",
  island = true,
  bezel = 3.4,
  tilt = 10,
  lift = true,
  float = true,
  drag = true,
  intro = false,
  perspective = 5,
  rotateX = 0,
  rotateY = 0,
  rotateZ = 0,
  scrollable = false,
  screenLabel = "Device screen",
  className,
  style,
  ...props
}: DeviceFrameProps) {
  const picture = children == null && src != null
  const foldable = model === "foldable"
  const buttons = foldable ? FOLD_BUTTONS : BUTTONS
  const vars = {
    "--df-rx": rotateX,
    "--df-ry": rotateY,
    "--df-rz": rotateZ,
    "--df-bezel-k": bezel,
    "--df-persp": perspective,
    ...style,
  } as React.CSSProperties

  return (
    <div
      data-slot="device-frame"
      data-finish={finish}
      data-model={model}
      data-folded={foldable ? folded : undefined}
      // A foldable has its own proportions in each state; orientation is ignored
      data-orientation={foldable ? undefined : orientation}
      data-lift={lift}
      data-float={float}
      data-drag={drag}
      data-drag-area={picture ? "screen" : "frame"}
      data-intro={intro ? "pending" : "off"}
      className={cn(foldable ? "w-80" : "w-60", className)}
      style={vars}
      {...props}
    >
      <style href="gooseui-device-frame" precedence="default">
        {STYLES}
      </style>
      <span data-slot="device-frame-shadow" aria-hidden="true" />
      <div data-slot="device-frame-stage">
        <div data-slot="device-frame-float">
          <div data-slot="device-frame-lift">
            <div data-slot="device-frame-body">
              {foldable ? (
                <span data-slot="device-frame-hinge" aria-hidden="true" />
              ) : null}
              {buttons.map((button) => (
                <span
                  key={`${button.side}-${button.pos}`}
                  data-slot="device-frame-button"
                  data-side={button.side}
                  aria-hidden="true"
                  style={
                    {
                      "--pos": button.pos,
                      "--len": button.len,
                    } as React.CSSProperties
                  }
                />
              ))}
              {SLICES.map((i) => (
                <span
                  key={i}
                  data-slot="device-frame-slice"
                  data-i={i}
                  aria-hidden="true"
                  style={{ "--i": i } as React.CSSProperties}
                />
              ))}
              <div data-slot="device-frame-front">
                <span data-slot="device-frame-shell" aria-hidden="true" />
                <span data-slot="device-frame-bezel" aria-hidden="true" />
                <div data-slot="device-frame-screen">
                  <div
                    data-slot="device-frame-content"
                    data-scrollable={scrollable}
                    // A scroll area must be reachable with the keyboard
                    {...(scrollable
                      ? {
                          tabIndex: 0,
                          role: "region",
                          "aria-label": screenLabel,
                        }
                      : {})}
                  >
                    {picture ? (
                      <img
                        src={src}
                        alt={alt}
                        loading="lazy"
                        decoding="async"
                        draggable={false}
                        className={
                          scrollable
                            ? "block h-auto w-full"
                            : "block size-full object-cover"
                        }
                      />
                    ) : (
                      children
                    )}
                  </div>
                </div>
                {foldable ? (
                  <>
                    <span data-slot="device-frame-leaf" aria-hidden="true" />
                    <span data-slot="device-frame-crease" aria-hidden="true" />
                    <span data-slot="device-frame-speaker" aria-hidden="true" />
                    {island ? (
                      <span
                        data-slot="device-frame-camera"
                        aria-hidden="true"
                      />
                    ) : null}
                  </>
                ) : island ? (
                  <span data-slot="device-frame-island" aria-hidden="true" />
                ) : null}
                <span data-slot="device-frame-glare" aria-hidden="true" />
              </div>
            </div>
          </div>
        </div>
      </div>
      <DeviceFrameController
        tilt={tilt}
        drag={drag}
        float={float}
        intro={intro}
      />
    </div>
  )
}
