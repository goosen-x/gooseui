import type * as React from "react"
import styles from "./alert.module.css"

/**
 * Callout for important messages. Server component, no JavaScript.
 *
 * The icon is a slot: put an <svg> as the first child (shadcn/ui style) or pass
 * any node through `icon`. Without an icon the text takes the full width.
 *
 * role="alert" makes screen readers announce the message at once. It suits a
 * message that appears after an action. Pass role="note" or role="status" for a
 * notice that is on the page from the start.
 */

const variants = {
  default: undefined,
  destructive: styles.destructive,
  success: styles.success,
  warning: styles.warning,
  info: styles.info,
} as const

type AlertVariant = keyof typeof variants

const cx = (...names: (string | false | null | undefined)[]) =>
  names.filter(Boolean).join(" ")

/** Class names of the alert look for other elements. */
function alertVariants({
  variant,
  className,
}: {
  variant?: AlertVariant | null
  className?: string
} = {}) {
  return cx(styles.alert, variant && variants[variant], className)
}

export type AlertProps = React.ComponentProps<"div"> & {
  variant?: AlertVariant | null
  /** Icon in the first column. An <svg> child works the same way */
  icon?: React.ReactNode
}

function Alert({ className, variant, icon, children, ...props }: AlertProps) {
  return (
    <div
      data-slot="alert"
      role="alert"
      className={alertVariants({ variant, className })}
      {...props}
    >
      {icon != null && (
        <span data-slot="alert-icon" aria-hidden="true" className={styles.icon}>
          {icon}
        </span>
      )}
      {children}
    </div>
  )
}

function AlertTitle({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="alert-title"
      className={cx(styles.title, className)}
      {...props}
    />
  )
}

function AlertDescription({
  className,
  ...props
}: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="alert-description"
      className={cx(styles.description, className)}
      {...props}
    />
  )
}

/**
 * Place for one button or link. It sits at the end of the row and moves under
 * the text when the alert itself is narrow, whatever the width of the screen.
 */
function AlertAction({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="alert-action"
      className={cx(styles.action, className)}
      {...props}
    />
  )
}

export { Alert, AlertTitle, AlertDescription, AlertAction, alertVariants }
