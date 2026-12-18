import type * as React from "react"
import styles from "./switch.module.css"

export type SwitchProps = Omit<
  React.ComponentProps<"input">,
  "size" | "type"
> & {
  size?: "sm" | "default" | "lg"
}

/** The same Switch as in the registry, styled with switch.module.css instead of Tailwind classes. */
export function Switch({ className, size = "default", ...props }: SwitchProps) {
  return (
    <span
      data-slot="switch"
      data-size={size}
      className={[styles.root, className].filter(Boolean).join(" ")}
    >
      <input
        {...props}
        type="checkbox"
        role="switch"
        className={styles.input}
      />
      <svg viewBox="0 0 44 24" aria-hidden="true" className={styles.icon}>
        <rect width="44" height="24" rx="12" className={styles.track} />
        <rect
          x="2"
          y="2"
          width="20"
          height="20"
          rx="10"
          className={styles.thumb}
        />
      </svg>
    </span>
  )
}
