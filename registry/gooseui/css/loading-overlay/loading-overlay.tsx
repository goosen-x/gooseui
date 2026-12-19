import type * as React from "react"
import styles from "./loading-overlay.module.css"

/**
 * Loading overlay over a block or the whole viewport. Server component, no
 * JavaScript: everything is driven by the `loading` prop and CSS.
 *
 * - The content under the overlay gets `inert` and `aria-busy` while loading,
 *   so it can not be clicked, focused or read.
 * - The visual layer stays in the DOM and fades with opacity + visibility, so
 *   there is an exit animation; when hidden it takes no clicks and is not read.
 * - Showing waits `delay` ms (transition-delay), so short loads do not flash.
 * - A separate visually hidden role="status" region announces `label` and
 *   `message`; the visual layer itself is aria-hidden.
 * - `fullscreen` pins the layer to the viewport and locks page scroll with
 *   `:root:has(...)`, no JavaScript.
 */

type LoadingOverlayVariant = "spinner" | "dots" | "bars"

function Dots() {
  return (
    <span className={styles.dots}>
      {[0, 160, 320].map((delay) => (
        <span
          key={delay}
          data-slot="loading-overlay-dot"
          className={styles.dot}
          style={{ animationDelay: `${delay}ms` }}
        />
      ))}
    </span>
  )
}

function Bars() {
  return (
    <span className={styles.bars}>
      {[0, 100, 200, 300, 400].map((delay) => (
        <span
          key={delay}
          data-slot="loading-overlay-bar"
          className={styles.bar}
          style={{ animationDelay: `${delay}ms` }}
        />
      ))}
    </span>
  )
}

function Indicator({ variant }: { variant: LoadingOverlayVariant }) {
  switch (variant) {
    case "dots":
      return <Dots />
    case "bars":
      return <Bars />
    default:
      return (
        <span
          data-slot="spinner"
          className={styles.spinner}
          aria-hidden="true"
        />
      )
  }
}

type LoadingOverlayProps = Omit<React.ComponentProps<"div">, "children"> & {
  /** Shows the overlay and makes the content inert. Default false. */
  loading?: boolean
  /** Built-in indicator. Default "spinner". */
  variant?: LoadingOverlayVariant
  /** Cover the whole viewport (position: fixed) and lock page scroll. Default false. */
  fullscreen?: boolean
  /** Text for screen readers. Default "Loading". */
  label?: string
  /** Visible text under the indicator; also announced to screen readers. */
  message?: React.ReactNode
  /** Blur the content under the overlay. Default true. */
  blur?: boolean
  /** Milliseconds before the overlay appears, so short loads do not flash. Default 200. */
  delay?: number
  /** Custom indicator instead of the built-in variant. */
  indicator?: React.ReactNode
  /** Classes for the overlay layer (background, z-index, radius). */
  overlayClassName?: string
  /** Content under the overlay. */
  children?: React.ReactNode
}

function LoadingOverlay({
  loading = false,
  variant = "spinner",
  fullscreen = false,
  label = "Loading",
  message,
  blur = true,
  delay = 200,
  indicator,
  overlayClassName,
  className,
  style,
  children,
  ...props
}: LoadingOverlayProps) {
  return (
    <div
      data-slot="loading-overlay"
      data-loading={loading ? "true" : "false"}
      data-variant={variant}
      data-fullscreen={fullscreen ? "" : undefined}
      className={[styles.root, className].filter(Boolean).join(" ")}
      style={
        {
          "--loading-overlay-delay": `${Math.max(0, delay)}ms`,
          ...style,
        } as React.CSSProperties
      }
      {...props}
    >
      {children !== undefined && children !== null ? (
        <div
          data-slot="loading-overlay-content"
          className={styles.content}
          inert={loading}
          aria-busy={loading ? true : undefined}
        >
          {children}
        </div>
      ) : null}

      <div
        data-slot="loading-overlay-layer"
        aria-hidden="true"
        data-blur={blur || undefined}
        className={[styles.layer, overlayClassName].filter(Boolean).join(" ")}
      >
        <div data-slot="loading-overlay-indicator" className={styles.indicator}>
          {indicator ?? <Indicator variant={variant} />}
          {message ? <p className={styles.message}>{message}</p> : null}
        </div>
      </div>

      <span role="status" className={styles.srOnly}>
        {loading ? (
          <>
            {label}
            {message ? <>. {message}</> : null}
          </>
        ) : null}
      </span>
    </div>
  )
}

export { LoadingOverlay }
export type { LoadingOverlayProps, LoadingOverlayVariant }
