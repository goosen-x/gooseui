import type * as React from "react"
import styles from "./marker.module.css"

export type MarkerProps = React.ComponentProps<"div"> & {
  variant?: "default" | "border" | "separator"
}
/** No live-region role is applied automatically. Opt in with role="status". */
function Marker({ className, variant = "default", ...props }: MarkerProps) {
  return (
    <div
      data-slot="marker"
      data-variant={variant}
      className={[styles.root, className].filter(Boolean).join(" ")}
      {...props}
    />
  )
}
function MarkerIcon({ className, ...props }: React.ComponentProps<"span">) {
  return (
    <span
      data-slot="marker-icon"
      aria-hidden="true"
      className={[styles.icon, className].filter(Boolean).join(" ")}
      {...props}
    />
  )
}
function MarkerContent({ className, ...props }: React.ComponentProps<"span">) {
  return (
    <span
      data-slot="marker-content"
      className={[styles.content, className].filter(Boolean).join(" ")}
      {...props}
    />
  )
}
export { Marker, MarkerIcon, MarkerContent }
