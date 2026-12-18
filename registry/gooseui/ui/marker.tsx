import type * as React from "react"
import { cn } from "@/lib/utils"

export type MarkerProps = React.ComponentProps<"div"> & {
  variant?: "default" | "border" | "separator"
}
/** No live-region role is applied automatically. Opt in with role="status". */
function Marker({ className, variant = "default", ...props }: MarkerProps) {
  return (
    <div
      data-slot="marker"
      data-variant={variant}
      className={cn(
        "flex items-center justify-center gap-2 text-xs text-muted-foreground",
        variant === "border" && "rounded-md border px-3 py-2",
        variant === "separator" &&
          "before:h-[0.0625rem] before:flex-1 before:bg-border after:h-[0.0625rem] after:flex-1 after:bg-border",
        className,
      )}
      {...props}
    />
  )
}
function MarkerIcon({ className, ...props }: React.ComponentProps<"span">) {
  return (
    <span
      data-slot="marker-icon"
      aria-hidden="true"
      className={cn("flex shrink-0 items-center [&>svg]:size-3.5", className)}
      {...props}
    />
  )
}
function MarkerContent({ className, ...props }: React.ComponentProps<"span">) {
  return (
    <span
      data-slot="marker-content"
      className={cn("min-w-0 text-center", className)}
      {...props}
    />
  )
}
export { Marker, MarkerIcon, MarkerContent }
