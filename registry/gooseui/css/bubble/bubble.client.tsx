"use client"

import * as React from "react"
import styles from "./bubble.module.css"

export type BubbleReactionProps = Omit<
  React.ComponentProps<"button">,
  "aria-pressed"
> & {
  "aria-label": string
  pressed?: boolean
  defaultPressed?: boolean
  onPressedChange?: (pressed: boolean) => void
}
function BubbleReaction({
  className,
  pressed,
  defaultPressed = false,
  onPressedChange,
  onClick,
  type = "button",
  ...props
}: BubbleReactionProps) {
  const [internal, setInternal] = React.useState(defaultPressed)
  const [pulse, setPulse] = React.useState<"a" | "b">()
  const active = pressed ?? internal
  return (
    <button
      type={type}
      data-slot="bubble-reaction"
      data-pulse={pulse}
      aria-pressed={active}
      className={[styles.reaction, className].filter(Boolean).join(" ")}
      {...props}
      onClick={(event) => {
        onClick?.(event)
        if (event.defaultPrevented) return
        setPulse((previous) => (previous === "a" ? "b" : "a"))
        if (pressed === undefined) setInternal(!active)
        onPressedChange?.(!active)
      }}
    />
  )
}
export { BubbleReaction }
