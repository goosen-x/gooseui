import {
  Children,
  type ComponentProps,
  type CSSProperties,
  isValidElement,
  type ReactElement,
} from "react"
import styles from "./avatar-group.module.css"

const cx = (...names: (string | false | null | undefined)[]) =>
  names.filter(Boolean).join(" ")

export type AvatarSize = "sm" | "md" | "lg"
export type AvatarStatus = "online" | "away" | "busy"
export type AvatarGroupSpacing = "tight" | "normal" | "loose"

export type AvatarProps = Omit<ComponentProps<"span">, "children"> & {
  /** Full name. Used for initials, the fallback color and the accessible label */
  name?: string
  /** Image URL. Initials show while it loads, when it is missing and when it fails */
  src?: string
  /** Accessible label. Defaults to `name` */
  alt?: string
  /** Defaults to the size of the surrounding `AvatarGroup`, or `"md"` */
  size?: AvatarSize
  /** Presence dot in the bottom corner */
  status?: AvatarStatus
  /** Words for the status in the accessible label */
  statusLabels?: Partial<Record<AvatarStatus, string>>
}

export type AvatarGroupProps = ComponentProps<"div"> & {
  /** Avatars shown before the "+N" bubble. Shows all when omitted */
  max?: number
  size?: AvatarSize
  /** How much the avatars overlap at rest */
  spacing?: AvatarGroupSpacing
  /** Spread the avatars apart on hover and keyboard focus */
  fanOut?: boolean
  /** Turns the "+N" bubble into a link, e.g. to the full member list */
  overflowHref?: string
  /** Text for the "+N" tooltip and accessible name */
  overflowLabel?: (count: number, names: string[]) => string
  /** Makes each avatar a button. Client components only: functions cannot cross the server boundary */
  onAvatarClick?: (avatar: { index: number; name?: string }) => void
  /** Makes the "+N" bubble a button. Client components only */
  onOverflowClick?: () => void
}

const SIZES: Record<AvatarSize, { size: string; font: string }> = {
  sm: { size: "1.75rem", font: "0.6875rem" },
  md: { size: "2.25rem", font: "0.75rem" },
  lg: { size: "3rem", font: "0.875rem" },
}
const OVERLAP: Record<AvatarGroupSpacing, number> = {
  tight: 0.45,
  normal: 0.3,
  loose: 0.15,
}
const STATUS_LABELS: Record<AvatarStatus, string> = {
  online: "online",
  away: "away",
  busy: "busy",
}

// Size comes from --avatar-size / --avatar-font: an Avatar with a size prop
// sets them inline, otherwise it inherits them from the group (no context, so
// both components stay server components).
// The image is a background layer over the initials: a URL that fails to load
// paints nothing, so the initials stay visible without onError or JavaScript.
// Stacking order and stagger come from the item's position. Where
// sibling-index()/sibling-count() exist they are used directly; elsewhere the
// same rules read --i/--n, which are set inline on every item.
/* classes: online away busy */

function hueFromName(name: string) {
  let hash = 0
  for (let i = 0; i < name.length; i++) {
    hash = (hash * 31 + name.charCodeAt(i)) | 0
  }
  return Math.abs(hash) % 360
}

function initialsFromName(name: string) {
  const words = name.trim().split(/\s+/).filter(Boolean)
  if (words.length === 0) return ""
  const first = words[0][0] ?? ""
  const last = words.length > 1 ? (words[words.length - 1][0] ?? "") : ""
  return (first + last).toUpperCase()
}

function sizeVars(size: AvatarSize | undefined) {
  if (!size) return undefined
  return {
    "--avatar-size": SIZES[size].size,
    "--avatar-font": SIZES[size].font,
  }
}

/** Round avatar with an initials fallback and a color derived from the name */
export function Avatar({
  name,
  src,
  alt,
  size,
  status,
  statusLabels,
  className,
  style,
  title,
  ...props
}: AvatarProps) {
  const label = alt ?? name
  const statusText = status
    ? (statusLabels?.[status] ?? STATUS_LABELS[status])
    : undefined
  const fullLabel = label
    ? statusText
      ? `${label} (${statusText})`
      : label
    : statusText
  const initials = name ? initialsFromName(name) : ""

  return (
    <span
      data-slot="avatar"
      data-size={size}
      data-status={status}
      data-tinted={name ? "" : undefined}
      role="img"
      aria-label={fullLabel}
      title={title ?? fullLabel}
      className={cx(styles.avatar, className)}
      style={
        {
          ...sizeVars(size),
          "--avatar-hue": name ? hueFromName(name) : undefined,
          // JSON.stringify quotes and escapes the URL for the CSS string
          "--avatar-src": src ? `url(${JSON.stringify(src)})` : undefined,
          ...style,
        } as CSSProperties
      }
      {...props}
    >
      {initials ? (
        <span aria-hidden="true">{initials}</span>
      ) : (
        <svg
          aria-hidden="true"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          className={styles.placeholder}
        >
          <circle cx="12" cy="8" r="5" />
          <path d="M20 21a8 8 0 0 0-16 0" />
        </svg>
      )}
      {src && (
        <span
          data-slot="avatar-image"
          aria-hidden="true"
          className={styles.image}
        />
      )}
      {status && (
        <span
          data-slot="avatar-status"
          aria-hidden="true"
          className={cx(styles.status, styles[status])}
        />
      )}
    </span>
  )
}

const defaultOverflowLabel = (count: number, names: string[]) =>
  names.length > 0 ? `${count} more: ${names.join(", ")}` : `${count} more`

/** Overlapping stack of `Avatar`s with a "+N" bubble that fans out on hover and focus */
export function AvatarGroup({
  max,
  size = "md",
  spacing = "normal",
  fanOut = true,
  overflowHref,
  overflowLabel = defaultOverflowLabel,
  onAvatarClick,
  onOverflowClick,
  className,
  style,
  children,
  ...props
}: AvatarGroupProps) {
  const all = Children.toArray(children).filter(isValidElement) as ReactElement<
    Partial<AvatarProps>
  >[]
  const limit = max != null && max < all.length ? Math.max(0, max) : all.length
  const visible = all.slice(0, limit)
  const hidden = all.slice(limit)
  const hiddenNames = hidden
    .map((child) => child.props.name)
    .filter((name): name is string => Boolean(name))
  const count = visible.length + (hidden.length > 0 ? 1 : 0)
  const moreLabel = overflowLabel(hidden.length, hiddenNames)

  const itemStyle = (index: number) =>
    ({ "--i": index + 1, "--n": count }) as CSSProperties

  const bubbleClasses = cx(
    styles.overflow,
    Boolean(overflowHref || onOverflowClick) && styles.interactive,
  )

  return (
    <div
      data-slot="avatar-group"
      data-fan-out={fanOut ? "" : undefined}
      role="list"
      className={cx(styles.group, className)}
      style={
        {
          "--avatar-size": SIZES[size].size,
          "--avatar-font": SIZES[size].font,
          "--avatar-overlap": OVERLAP[spacing],
          ...style,
        } as CSSProperties
      }
      {...props}
    >
      {visible.map((child, index) => (
        <div
          key={child.key ?? index}
          role="listitem"
          data-slot="avatar-group-item"
          className={styles.item}
          style={itemStyle(index)}
        >
          {onAvatarClick ? (
            <button
              type="button"
              className={styles.avatarButton}
              onClick={() => onAvatarClick({ index, name: child.props.name })}
            >
              {child}
            </button>
          ) : (
            child
          )}
        </div>
      ))}
      {hidden.length > 0 && (
        <div
          role="listitem"
          data-slot="avatar-group-item"
          className={styles.item}
          style={itemStyle(visible.length)}
        >
          {onOverflowClick ? (
            <button
              type="button"
              data-slot="avatar-group-overflow"
              title={moreLabel}
              aria-label={moreLabel}
              onClick={onOverflowClick}
              className={bubbleClasses}
            >
              +{hidden.length}
            </button>
          ) : overflowHref ? (
            <a
              href={overflowHref}
              data-slot="avatar-group-overflow"
              title={moreLabel}
              aria-label={moreLabel}
              className={bubbleClasses}
            >
              +{hidden.length}
            </a>
          ) : (
            <span
              data-slot="avatar-group-overflow"
              role="img"
              title={moreLabel}
              aria-label={moreLabel}
              className={bubbleClasses}
            >
              +{hidden.length}
            </span>
          )}
        </div>
      )}
    </div>
  )
}
