import type * as React from "react"
import styles from "./bubble.module.css"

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
      className={[styles.root, className].filter(Boolean).join(" ")}
      {...props}
    />
  )
}
function BubbleContent({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="bubble-content"
      className={[styles.content, className].filter(Boolean).join(" ")}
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
      className={[styles.group, className].filter(Boolean).join(" ")}
      data-connected={connected}
      {...props}
    />
  )
}
function BubbleReactions({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="bubble-reactions"
      className={[styles.reactions, className].filter(Boolean).join(" ")}
      {...props}
    />
  )
}
export { Bubble, BubbleContent, BubbleGroup, BubbleReactions }
