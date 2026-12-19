import {
  type ComponentProps,
  type CSSProperties,
  type ReactNode,
  useId,
} from "react"
import styles from "./responsive-hint.module.css"

const cx = (...names: (string | false | null | undefined)[]) =>
  names.filter(Boolean).join(" ")

export type ResponsiveHintMode = "auto" | "tooltip" | "sheet"

export type ResponsiveHintProps = Omit<
  ComponentProps<"button">,
  "children" | "title" | "content"
> & {
  /** Hint body. Shown in the tooltip and in the sheet. */
  children: ReactNode
  /** Optional heading. In the sheet it becomes the dialog title. */
  title?: ReactNode
  /** Custom trigger icon. */
  icon?: ReactNode
  /** Below this width (px) the sheet is used even with a mouse. */
  breakpoint?: number
  /** Force one presentation instead of choosing it with media queries. */
  mode?: ResponsiveHintMode
  side?: "top" | "right" | "bottom" | "left"
  align?: "start" | "center" | "end"
  /** Hover delay before the tooltip shows, in ms. */
  delayDuration?: number
  contentClassName?: string
  labels?: { trigger?: string; close?: string; title?: string }
}

/* A custom breakpoint cannot live in a static stylesheet (media queries do not
   take custom properties), so only a non-default value adds this one rule.
   It targets data attributes, not module classes. */
const autoCss = (bp: number) => `
@media (hover: hover) and (pointer: fine) and (min-width: ${bp}px) {
  [data-slot="responsive-hint"][data-mode="auto"][data-bp="${bp}"] > [role="tooltip"] { display: block }
  [data-slot="responsive-hint"][data-mode="auto"][data-bp="${bp}"] > [role="dialog"] { display: none }
}
`

function HelpIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
    >
      <circle cx="12" cy="12" r="10" />
      <path d="M9.1 9a3 3 0 0 1 5.8 1c0 2-3 3-3 3M12 17h.01" />
    </svg>
  )
}

function CloseIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
    >
      <path d="M18 6 6 18M6 6l12 12" />
    </svg>
  )
}

/**
 * Server component, no client JavaScript. With a mouse the hint is a CSS
 * tooltip on hover and keyboard focus; on touch screens (or narrower than
 * `breakpoint`) the button opens a bottom sheet built on a native popover.
 */
export function ResponsiveHint({
  children,
  title,
  icon,
  breakpoint = 768,
  mode = "auto",
  side = "top",
  align = "center",
  delayDuration = 150,
  contentClassName,
  labels,
  className,
  ...props
}: ResponsiveHintProps) {
  const id = useId().replace(/[^a-zA-Z0-9_-]/g, "")
  const tipId = `hint-tip-${id}`
  const sheetId = `hint-sheet-${id}`
  const titleId = `hint-title-${id}`
  const triggerLabel = labels?.trigger ?? "More information"
  const hasSheet = mode !== "tooltip"

  return (
    <span
      data-slot="responsive-hint"
      className={styles.hint}
      data-mode={mode}
      data-bp={breakpoint}
      style={
        {
          "--hint-anchor": `--${tipId}`,
          "--hint-delay": `${delayDuration}ms`,
        } as CSSProperties
      }
    >
      {mode === "auto" && breakpoint !== 768 && (
        <style
          href={`gooseui-responsive-hint-${breakpoint}`}
          precedence="default"
        >
          {autoCss(breakpoint)}
        </style>
      )}
      <button
        type="button"
        aria-label={triggerLabel}
        aria-describedby={tipId}
        popoverTarget={hasSheet ? sheetId : undefined}
        className={cx(styles.trigger, className)}
        {...props}
      >
        {icon ?? <HelpIcon />}
      </button>
      <span
        id={tipId}
        role="tooltip"
        data-side={side}
        data-align={align}
        className={cx(styles.tip, contentClassName)}
      >
        {title && <span className={styles.tipTitle}>{title}</span>}
        <span className={styles.tipBody}>{children}</span>
      </span>
      {hasSheet && (
        <span
          id={sheetId}
          popover="auto"
          role="dialog"
          aria-labelledby={titleId}
          className={cx(styles.sheet, contentClassName)}
        >
          <span aria-hidden className={styles.handle} />
          <span className={styles.sheetHeader}>
            <span
              id={titleId}
              className={cx(styles.sheetTitle, !title && styles.srOnly)}
            >
              {title ?? labels?.title ?? triggerLabel}
            </span>
            <button
              type="button"
              popoverTarget={sheetId}
              popoverTargetAction="hide"
              aria-label={labels?.close ?? "Close"}
              className={styles.close}
            >
              <CloseIcon />
            </button>
          </span>
          <span
            className={cx(
              styles.sheetBody,
              Boolean(title) && styles.sheetBodySpaced,
            )}
          >
            {children}
          </span>
        </span>
      )}
    </span>
  )
}
