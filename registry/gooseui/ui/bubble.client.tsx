"use client"

import * as React from "react"
import { cn } from "@/lib/utils"

const popFrames = `
  0%, 100% { transform: scale(1); }
  30% { transform: scale(.93); }
  65% { transform: scale(.99); }
`

// Alternate names to replay the same animation on successive activations.
const reactionStyles = `
@keyframes gooseui-bubble-pop-a { ${popFrames} }
@keyframes gooseui-bubble-pop-b { ${popFrames} }
@media (prefers-reduced-motion: no-preference) {
  [data-slot="bubble-reaction"][data-pulse="a"] { animation: gooseui-bubble-pop-a 260ms ease-out; }
  [data-slot="bubble-reaction"][data-pulse="b"] { animation: gooseui-bubble-pop-b 260ms ease-out; }
}
`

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
    <>
      <style href="gooseui-bubble-reaction" precedence="default">
        {reactionStyles}
      </style>
      <button
        type={type}
        data-slot="bubble-reaction"
        data-pulse={pulse}
        aria-pressed={active}
        className={cn(
          "inline-flex min-h-7 cursor-pointer items-center gap-1 rounded-full border border-border/70 bg-background px-2.5 text-xs text-foreground transition-colors motion-reduce:transition-none hover:bg-accent aria-pressed:border-primary aria-pressed:bg-primary/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:opacity-50",
          className,
        )}
        {...props}
        onClick={(event) => {
          onClick?.(event)
          if (event.defaultPrevented) return
          setPulse((previous) => (previous === "a" ? "b" : "a"))
          if (pressed === undefined) setInternal(!active)
          onPressedChange?.(!active)
        }}
      />
    </>
  )
}
export { BubbleReaction }
