"use client"

import * as React from "react"
import styles from "./toggle.module.css"

const variantClass = { default: styles.default, outline: styles.outline }
const sizeClass = {
  default: styles.md,
  sm: styles.sm,
  lg: styles.lg,
  icon: styles.icon,
}

export type ToggleVariant = keyof typeof variantClass
export type ToggleSize = keyof typeof sizeClass

/** Class names of the toggle look, for labels and other elements. */
function toggleVariants({
  variant,
  size,
  className,
}: {
  variant?: ToggleVariant | null
  size?: ToggleSize | null
  className?: string
} = {}) {
  return [
    styles.toggle,
    variantClass[variant ?? "default"],
    sizeClass[size ?? "default"],
    className,
  ]
    .filter(Boolean)
    .join(" ")
}

function Toggle({
  className,
  variant,
  size,
  pressed,
  defaultPressed = false,
  onPressedChange,
  onClick,
  ...props
}: Omit<React.ComponentProps<"button">, "onChange"> & {
  pressed?: boolean
  defaultPressed?: boolean
  onPressedChange?: (pressed: boolean) => void
  variant?: ToggleVariant | null
  size?: ToggleSize | null
}) {
  const [internal, setInternal] = React.useState(defaultPressed)
  const active = pressed ?? internal
  return (
    <button
      type="button"
      aria-pressed={active}
      data-state={active ? "on" : "off"}
      onClick={(event) => {
        onClick?.(event)
        if (!event.defaultPrevented) {
          if (pressed === undefined) setInternal(!active)
          onPressedChange?.(!active)
        }
      }}
      data-slot="toggle"
      className={toggleVariants({ variant, size, className })}
      {...props}
    />
  )
}

export { Toggle, toggleVariants }
