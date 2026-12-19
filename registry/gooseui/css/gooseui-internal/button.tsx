import type * as React from "react"
import styles from "./button.module.css"

type Props = React.ComponentProps<"button"> & {
  variant?:
    | "default"
    | "outline"
    | "secondary"
    | "ghost"
    | "link"
    | "destructive"
    | null
  size?: "default" | "icon" | "sm" | "lg" | null
  squircle?: boolean
}

export function Button({
  type = "button",
  variant,
  size,
  squircle,
  className,
  ...props
}: Props) {
  return (
    <button
      type={type}
      data-slot="button"
      data-variant={variant ?? "default"}
      data-size={size ?? "default"}
      data-squircle={squircle || undefined}
      className={[styles.button, className].filter(Boolean).join(" ")}
      {...props}
    />
  )
}
