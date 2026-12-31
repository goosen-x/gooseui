import type * as React from "react"
import { Slot } from "@/lib/slot"
import styles from "./badge.module.css"

const variants = {
  default: styles.default,
  secondary: styles.secondary,
  destructive: styles.destructive,
  outline: styles.outline,
  success: styles.success,
  warning: styles.warning,
  info: styles.info,
  danger: styles.danger,
  neutral: styles.neutral,
  beta: styles.beta,
  draft: styles.draft,
  experimental: styles.experimental,
  status: styles.status,
} as const

const tones = {
  success: styles.toneSuccess,
  info: styles.toneInfo,
  warning: styles.toneWarning,
  muted: styles.toneMuted,
  danger: styles.toneDanger,
} as const

const sizes = { sm: styles.sm, default: styles.md, lg: styles.lg } as const

const cx = (...names: (string | false | undefined)[]) =>
  names.filter(Boolean).join(" ")

export type BadgeProps = React.ComponentProps<"span"> & {
  variant?: keyof typeof variants
  size?: keyof typeof sizes
  /** Colour of the dot. With `variant="status"` it also sets the text style. Needs `dot` */
  tone?: keyof typeof tones
  /** Status dot before the text. `"pulse"` adds a pulsing ring (off under reduced motion) */
  dot?: boolean | "pulse"
  /** Render the only child (`<a>`, `<button>`) with badge styles. Dot is not added in this mode */
  asChild?: boolean
}

export function Badge({
  className,
  variant = "default",
  size = "default",
  dot = false,
  tone,
  asChild = false,
  children,
  ...props
}: BadgeProps) {
  const Comp = asChild ? Slot : "span"
  return (
    <Comp
      data-slot="badge"
      className={cx(
        styles.badge,
        sizes[size],
        variants[variant],
        tone && tones[tone],
        asChild && styles.interactive,
        className,
      )}
      {...props}
    >
      {dot && !asChild ? (
        <>
          <span aria-hidden="true" className={styles.dot}>
            {dot === "pulse" && <span className={styles.pulse} />}
          </span>
          {children}
        </>
      ) : (
        children
      )}
    </Comp>
  )
}

/** Round cross button for removable badges (tags). Pass `onClick` from a client component */
export function BadgeRemove({
  className,
  children,
  "aria-label": ariaLabel = "Remove",
  ...props
}: React.ComponentProps<"button">) {
  return (
    <button
      type="button"
      data-slot="badge-remove"
      aria-label={ariaLabel}
      className={cx(styles.remove, className)}
      {...props}
    >
      {children ?? (
        <svg
          viewBox="0 0 12 12"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.75"
          strokeLinecap="round"
          aria-hidden="true"
        >
          <path d="M2.5 2.5l7 7M9.5 2.5l-7 7" />
        </svg>
      )}
    </button>
  )
}

/** Round counter for notifications. Place it with `position: absolute` over an icon or a button */
export function BadgeCount({
  className,
  count,
  max = 99,
  children,
  ...props
}: Omit<React.ComponentProps<"span">, "children"> & {
  count?: number
  max?: number
  children?: React.ReactNode
}) {
  const text =
    children ?? (count !== undefined && count > max ? `${max}+` : count)
  return (
    <span
      data-slot="badge-count"
      className={cx(styles.count, className)}
      {...props}
    >
      {text}
    </span>
  )
}
