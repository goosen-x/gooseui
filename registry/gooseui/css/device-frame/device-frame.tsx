import type * as React from "react"
import styles from "./device-frame.module.css"

const cx = (...names: (string | false | null | undefined)[]) =>
  names.filter(Boolean).join(" ")

import { DeviceFrameController } from "./device-frame.client"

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
      className={cx(styles.frame, className)}
      style={vars}
      {...props}
    >
      <span
        data-slot="device-frame-shadow"
        className={styles.shadow}
        aria-hidden="true"
      />
      <div data-slot="device-frame-stage" className={styles.stage}>
        <div data-slot="device-frame-float" className={styles.float}>
          <div data-slot="device-frame-lift" className={styles.lift}>
            <div data-slot="device-frame-body" className={styles.body}>
              {foldable ? (
                <span
                  data-slot="device-frame-hinge"
                  className={styles.hinge}
                  aria-hidden="true"
                />
              ) : null}
              {buttons.map((button) => (
                <span
                  key={`${button.side}-${button.pos}`}
                  data-slot="device-frame-button"
                  className={styles.button}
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
                  className={styles.slice}
                  data-i={i}
                  aria-hidden="true"
                  style={{ "--i": i } as React.CSSProperties}
                />
              ))}
              <div data-slot="device-frame-front" className={styles.front}>
                <span
                  data-slot="device-frame-shell"
                  className={styles.shell}
                  aria-hidden="true"
                />
                <span
                  data-slot="device-frame-bezel"
                  className={styles.bezel}
                  aria-hidden="true"
                />
                <div data-slot="device-frame-screen" className={styles.screen}>
                  <div
                    data-slot="device-frame-content"
                    className={styles.content}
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
                          scrollable ? styles.imageScroll : styles.image
                        }
                      />
                    ) : (
                      children
                    )}
                  </div>
                </div>
                {foldable ? (
                  <>
                    <span
                      data-slot="device-frame-leaf"
                      className={styles.leaf}
                      aria-hidden="true"
                    />
                    <span
                      data-slot="device-frame-crease"
                      className={styles.crease}
                      aria-hidden="true"
                    />
                    <span
                      data-slot="device-frame-speaker"
                      className={styles.speaker}
                      aria-hidden="true"
                    />
                    {island ? (
                      <span
                        data-slot="device-frame-camera"
                        className={styles.camera}
                        aria-hidden="true"
                      />
                    ) : null}
                  </>
                ) : island ? (
                  <span
                    data-slot="device-frame-island"
                    className={styles.island}
                    aria-hidden="true"
                  />
                ) : null}
                <span
                  data-slot="device-frame-glare"
                  className={styles.glare}
                  aria-hidden="true"
                />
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
