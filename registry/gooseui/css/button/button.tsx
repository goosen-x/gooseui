import type * as React from "react"
import { Slot } from "@/lib/slot"
import styles from "./button.module.css"

const variantClass = {
  default: styles.default,
  destructive: styles.destructive,
  outline: styles.outline,
  secondary: styles.secondary,
  ghost: styles.ghost,
  link: styles.link,
}
const sizeClass = {
  default: styles.md,
  sm: styles.sm,
  lg: styles.lg,
  icon: styles.icon,
}

export type ButtonVariant = keyof typeof variantClass
export type ButtonSize = keyof typeof sizeClass

/** Class names of the button look, for links and other elements styled as a button. */
function buttonVariants({
  variant,
  size,
  className,
}: {
  variant?: ButtonVariant | null
  size?: ButtonSize | null
  className?: string
} = {}) {
  return [
    styles.button,
    variantClass[variant ?? "default"],
    sizeClass[size ?? "default"],
    className,
  ]
    .filter(Boolean)
    .join(" ")
}

function Button({
  className,
  variant,
  size,
  asChild = false,
  squircle = false,
  ...props
}: React.ComponentProps<"button"> & {
  variant?: ButtonVariant | null
  size?: ButtonSize | null
  asChild?: boolean
  /** Apply iOS-style squircle corners (Chrome 139+, fallback to rounded) */
  squircle?: boolean
}) {
  const Comp = asChild ? Slot : "button"
  return (
    <Comp
      data-slot="button"
      className={buttonVariants({
        variant,
        size,
        className: [squircle && styles.squircle, className]
          .filter(Boolean)
          .join(" "),
      })}
      {...props}
    />
  )
}

export { Button, buttonVariants }
