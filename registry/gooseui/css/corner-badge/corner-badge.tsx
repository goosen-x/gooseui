import type { ComponentProps, CSSProperties } from "react"
import styles from "./corner-badge.module.css"

const cx = (...names: (string | false | null | undefined)[]) =>
  names.filter(Boolean).join(" ")

export type CornerBadgeCorner = "tl" | "tr" | "bl" | "br"

export type CornerBadgeColor =
  | "primary"
  | "secondary"
  | "muted"
  | "foreground"
  | "destructive"
  | "background"

export type CornerBadgeVariant = "badge" | "photo"

export type CornerBadgeProps = ComponentProps<"div"> & {
  /**
   * `badge` fills the shape with a color. `photo` cuts the corner out of
   * the card with a CSS mask and sets an image or children into the cut.
   * The badge must be a direct child of the card
   */
  variant?: CornerBadgeVariant
  /** Image URL for the `photo` variant */
  src?: string
  /** Alt text of the image. Empty string marks it as decorative */
  alt?: string
  /** Shape of the inset photo */
  shape?: "circle" | "rounded"
  /** Gap between the photo and the cut edge in px (`--corner-photo-gap`) */
  gap?: number
  /** Card corner the badge sits in */
  corner?: CornerBadgeCorner
  /** Badge side in px (`--corner-photo-size` for `photo`) */
  size?: number
  /**
   * Radius of the concave notches in px. Default: 40% of size.
   * For `photo` it is the fillet where the cut meets the card edges
   * (default 16, `--corner-photo-fillet`)
   */
  notch?: number
  /**
   * Radius of the badge's inner corner in px. Default: same as notch.
   * For `photo` with `shape="rounded"` it is the photo radius
   * (default 25% of size, `--corner-photo-radius`)
   */
  radius?: number
  /**
   * Token color of the `badge` variant. Override with `--corner-badge-bg`
   * (any CSS background, gradients included) and `--corner-badge-fg`.
   * The `photo` variant has no fill and ignores it
   */
  color?: CornerBadgeColor
}

const PHOTO_DEFAULTS = { size: 48, gap: 4, fillet: 16, radius: 12 }

/**
 * Badge for a card corner with concave notches on both sides.
 * The card needs `position: relative`. The outer corner inherits
 * the card's border radius, so it fits any rounding.
 * With `variant="photo"` the corner is cut out of the card by a mask.
 */
export function CornerBadge({
  variant = "badge",
  src,
  alt = "",
  shape = "circle",
  gap = 4,
  corner = "tr",
  size = 48,
  notch,
  radius,
  color,
  className,
  style,
  children,
  ...props
}: CornerBadgeProps) {
  if (variant === "photo") {
    const d = {
      size,
      gap,
      fillet: notch ?? PHOTO_DEFAULTS.fillet,
      radius: radius ?? Math.round(size * 0.25),
    }
    // The mask lives on the card, which cannot read the badge's own custom
    // properties. Values other than the defaults are handed to the card by
    // one small rule; --corner-photo-* set on the card still win.
    const custom = (Object.keys(d) as (keyof typeof d)[]).filter(
      (k) => d[k] !== PHOTO_DEFAULTS[k],
    )
    const key = `${corner}-${shape}-${d.size}-${d.gap}-${d.fillet}-${d.radius}`
    return (
      <div
        data-slot="corner-badge"
        data-corner={corner}
        data-shape={shape}
        data-corner-photo={custom.length ? key : undefined}
        className={cx(styles.photo, className)}
        style={style}
        {...props}
      >
        {custom.length > 0 && (
          <style href={`gooseui-corner-badge-${key}`} precedence="default">
            {`*:has(> [data-corner-photo="${key}"]) { ${custom
              .map((k) => `--cbp-${k}: ${d[k]};`)
              .join(" ")} }`}
          </style>
        )}
        {(src || children) && (
          <span className={styles.frame}>
            {src ? (
              <img
                src={src}
                alt={alt}
                loading="lazy"
                className={styles.image}
              />
            ) : (
              children
            )}
          </span>
        )}
      </div>
    )
  }

  const n = notch ?? Math.round(size * 0.4)
  return (
    <div
      data-slot="corner-badge"
      data-corner={corner}
      data-color={color ?? "primary"}
      className={cx(styles.badge, className)}
      style={
        {
          "--cb-size": size,
          "--cb-notch": n,
          "--cb-radius": radius ?? n,
          ...style,
        } as CSSProperties
      }
      {...props}
    >
      <span aria-hidden="true" className={cx(styles.notch, styles.notchX)} />
      <span aria-hidden="true" className={cx(styles.notch, styles.notchY)} />
      {children}
    </div>
  )
}
