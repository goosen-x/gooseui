import type * as React from "react"
import styles from "./separator.module.css"

export function Separator({
  className,
  orientation = "horizontal",
  decorative = true,
  ...props
}: React.ComponentProps<"hr"> & {
  orientation?: "horizontal" | "vertical"
  decorative?: boolean
}) {
  return (
    <hr
      data-slot="separator"
      data-orientation={orientation}
      role={decorative ? "none" : "separator"}
      aria-orientation={
        !decorative && orientation === "vertical" ? "vertical" : undefined
      }
      className={[styles.separator, className].filter(Boolean).join(" ")}
      {...props}
    />
  )
}
