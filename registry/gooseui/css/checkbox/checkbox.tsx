import * as React from "react"
import styles from "./checkbox.module.css"

const variants = {
  default: styles.default,
  destructive: styles.destructive,
  success: styles.success,
} as const

const sizes = { sm: styles.sm, default: styles.md, lg: styles.lg } as const

export interface CheckboxProps
  extends Omit<React.InputHTMLAttributes<HTMLInputElement>, "size"> {
  variant?: keyof typeof variants | null
  size?: keyof typeof sizes | null
  label?: string
}

/**
 * Native checkbox with a drawn check mark. The box turns into a tick through
 * an SVG stroke animation on :checked, so it needs no JavaScript.
 */
export function Checkbox({
  className,
  variant,
  size,
  label,
  id,
  ...props
}: CheckboxProps) {
  const generatedId = React.useId()
  const inputId = id || generatedId
  return (
    <label
      htmlFor={inputId}
      data-slot="checkbox"
      className={[
        styles.root,
        variants[variant ?? "default"],
        sizes[size ?? "default"],
        className,
      ]
        .filter(Boolean)
        .join(" ")}
    >
      <input id={inputId} type="checkbox" className={styles.input} {...props} />
      <svg aria-hidden="true" className={styles.box} viewBox="-3 -3 70 70">
        <path
          className={styles.path}
          d="M 0 16 V 56 A 8 8 90 0 0 8 64 H 56 A 8 8 90 0 0 64 56 V 8 A 8 8 90 0 0 56 0 H 8 A 8 8 90 0 0 0 8 V 16 L 32 48 L 64 16 V 8 A 8 8 90 0 0 56 0 H 8 A 8 8 90 0 0 0 8 V 56 A 8 8 90 0 0 8 64 H 56 A 8 8 90 0 0 64 56 V 16"
        />
      </svg>
      {label && <span className={styles.label}>{label}</span>}
    </label>
  )
}
