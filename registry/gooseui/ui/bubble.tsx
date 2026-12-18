import type * as React from "react"
import { cn } from "@/lib/utils"

export { BubbleReaction, type BubbleReactionProps } from "./bubble.client"

export type BubbleProps = React.ComponentProps<"div"> & {
  align?: "start" | "end"
  variant?: "default" | "secondary" | "outline"
}
function Bubble({
  className,
  align = "start",
  variant = "default",
  ...props
}: BubbleProps) {
  return (
    <div
      data-slot="bubble"
      data-align={align}
      data-variant={variant}
      className={cn(
        "w-fit min-w-0 max-w-[85%] rounded-2xl px-4 py-3 text-sm shadow-xs",
        align === "end" ? "ms-auto rounded-ee-sm" : "me-auto rounded-es-sm",
        variant === "default" && "bg-primary/10 text-foreground",
        variant === "secondary" && "bg-secondary text-secondary-foreground",
        variant === "outline" && "border bg-background text-foreground",
        className,
      )}
      {...props}
    />
  )
}
function BubbleContent({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="bubble-content"
      className={cn(
        "whitespace-pre-wrap break-words leading-relaxed",
        className,
      )}
      {...props}
    />
  )
}
export type BubbleGroupProps = React.ComponentProps<"div"> & {
  /** Use for a run of consecutive messages from one author. */
  connected?: boolean
}
function BubbleGroup({ className, connected, ...props }: BubbleGroupProps) {
  return (
    <div
      data-slot="bubble-group"
      className={cn(
        "flex min-w-0 flex-col",
        connected
          ? "gap-1.5 [&>[data-slot=bubble][data-align=start]:not(:first-child)]:rounded-ss-sm [&>[data-slot=bubble][data-align=end]:not(:first-child)]:rounded-se-sm"
          : "gap-4",
        className,
      )}
      {...props}
    />
  )
}
function BubbleReactions({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="bubble-reactions"
      className={cn("mt-3 flex flex-wrap gap-1.5 text-foreground", className)}
      {...props}
    />
  )
}
export { Bubble, BubbleContent, BubbleGroup, BubbleReactions }
