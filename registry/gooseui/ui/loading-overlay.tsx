import type * as React from "react"
import { cn } from "@/lib/utils"
import { Spinner } from "@/registry/gooseui/ui/spinner"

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

const css = `
@keyframes goose-loading-overlay-dot {
  0%, 80%, 100% { transform: translateY(0); opacity: 0.45; }
  40% { transform: translateY(-0.5rem); opacity: 1; }
}
@keyframes goose-loading-overlay-bar {
  0%, 100% { transform: scaleY(0.35); }
  50% { transform: scaleY(1); }
}
@keyframes goose-loading-overlay-fade {
  0%, 100% { opacity: 1; }
  50% { opacity: 0.4; }
}

[data-slot="loading-overlay-layer"] {
  opacity: 0;
  visibility: hidden;
  transition: opacity 200ms ease-out, visibility 0s linear 200ms;
}
[data-slot="loading-overlay"][data-loading="true"] > [data-slot="loading-overlay-layer"] {
  opacity: 1;
  visibility: visible;
  transition:
    opacity 200ms ease-out var(--loading-overlay-delay, 200ms),
    visibility 0s linear var(--loading-overlay-delay, 200ms);
}

/* the indicator grows in slightly and shrinks on the way out */
[data-slot="loading-overlay-indicator"] {
  transform: scale(0.92);
  transition: transform 200ms ease-out;
}
[data-slot="loading-overlay"][data-loading="true"] > [data-slot="loading-overlay-layer"] > [data-slot="loading-overlay-indicator"] {
  transform: scale(1);
  transition-delay: var(--loading-overlay-delay, 200ms);
}

[data-slot="loading-overlay-dot"] {
  animation: goose-loading-overlay-dot 1.2s ease-in-out infinite;
}
[data-slot="loading-overlay-bar"] {
  transform-origin: center;
  animation: goose-loading-overlay-bar 1s ease-in-out infinite;
}

/* no animation work while the layer is hidden */
[data-slot="loading-overlay"]:not([data-loading="true"]) > [data-slot="loading-overlay-layer"] * {
  animation-play-state: paused !important;
}

/* fullscreen: lock page scroll while loading */
:root:has([data-slot="loading-overlay"][data-fullscreen][data-loading="true"]) {
  overflow: hidden;
}

@media (prefers-reduced-motion: reduce) {
  [data-slot="loading-overlay-indicator"],
  [data-slot="loading-overlay"][data-loading="true"] > [data-slot="loading-overlay-layer"] > [data-slot="loading-overlay-indicator"] {
    transform: none;
    transition: none;
  }
  [data-slot="loading-overlay-dot"],
  [data-slot="loading-overlay-bar"],
  [data-slot="loading-overlay-layer"] [data-slot="spinner"] svg {
    transform: none;
    animation: goose-loading-overlay-fade 2s ease-in-out infinite;
  }
  [data-slot="loading-overlay-bar"] { transform: scaleY(0.7); }
}
`

function Dots() {
  return (
    <span className="flex items-center gap-1.5">
      {[0, 160, 320].map((delay) => (
        <span
          key={delay}
          data-slot="loading-overlay-dot"
          className="size-2.5 rounded-full bg-current"
          style={{ animationDelay: `${delay}ms` }}
        />
      ))}
    </span>
  )
}

function Bars() {
  return (
    <span className="flex h-8 items-center gap-1">
      {[0, 100, 200, 300, 400].map((delay) => (
        <span
          key={delay}
          data-slot="loading-overlay-bar"
          className="h-full w-1 rounded-full bg-current"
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
      return <Spinner className="size-8" />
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
      className={cn(!fullscreen && "relative", className)}
      style={
        {
          "--loading-overlay-delay": `${Math.max(0, delay)}ms`,
          ...style,
        } as React.CSSProperties
      }
      {...props}
    >
      <style href="gooseui-loading-overlay" precedence="default">
        {css}
      </style>

      {children !== undefined && children !== null ? (
        <div
          data-slot="loading-overlay-content"
          className="contents"
          inert={loading}
          aria-busy={loading ? true : undefined}
        >
          {children}
        </div>
      ) : null}

      <div
        data-slot="loading-overlay-layer"
        aria-hidden="true"
        className={cn(
          "inset-0 flex flex-col items-center justify-center gap-3 overflow-hidden bg-background/60 p-4 text-primary",
          fullscreen ? "fixed z-50" : "absolute z-10 rounded-[inherit]",
          blur && "backdrop-blur-sm",
          overlayClassName,
        )}
      >
        <div
          data-slot="loading-overlay-indicator"
          className="flex w-full flex-col items-center gap-3"
        >
          {indicator ?? <Indicator variant={variant} />}
          {message ? (
            <p className="max-w-xs text-balance text-center text-sm font-medium text-foreground">
              {message}
            </p>
          ) : null}
        </div>
      </div>

      <span role="status" className="sr-only">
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
