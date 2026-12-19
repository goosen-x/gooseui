import type * as React from "react"
import styles from "./alert.module.css"

/**
 * Callout for important messages. Server component, no JavaScript.
 *
 * The icon is a slot: put an <svg> as the first child (shadcn/ui style) or pass
 * any node through `icon`. Without an icon the text takes the full width.
 */

type AlertVariant = "default" | "destructive"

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
  return cx(
    styles.alert,
    variant === "destructive" && styles.destructive,
    className,
  )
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

export { Alert, AlertTitle, AlertDescription, alertVariants }
