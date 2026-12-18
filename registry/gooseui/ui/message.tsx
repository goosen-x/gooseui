import type * as React from "react"
import { cn } from "@/lib/utils"

export type MessageProps = React.ComponentProps<"article"> & {
  side?: "start" | "end"
  animated?: boolean
}
const STYLES = `
@keyframes gooseui-message-enter{from{opacity:0;translate:0 .625rem}to{opacity:1;translate:0 0}}
@keyframes gooseui-message-avatar{from{opacity:0;scale:.85}to{opacity:1;scale:1}}
[data-slot=message][data-animated=true]{animation:gooseui-message-enter .36s cubic-bezier(.22,1,.36,1) backwards}
[data-slot=message][data-animated=true] [data-slot=message-avatar]{animation:gooseui-message-avatar .4s .06s cubic-bezier(.22,1,.36,1) backwards}
[data-slot=message][data-animated=true] [data-slot=message-action]{transition:scale .18s,background-color .18s,color .18s}
[data-slot=message][data-animated=true] [data-slot=message-action]:active{scale:.94}
@media(prefers-reduced-motion:reduce){[data-slot=message][data-animated=true],[data-slot=message][data-animated=true] [data-slot=message-avatar],[data-slot=message][data-animated=true] [data-slot=message-action]{animation:none;transition:none;scale:1;translate:none}}
`
function Message({
  className,
  side = "start",
  animated = true,
  ...props
}: MessageProps) {
  return (
    <>
      <style href="gooseui-message-motion" precedence="default">
        {STYLES}
      </style>
      <article
        data-slot="message"
        data-side={side}
        data-animated={animated}
        className={cn(
          "group/message flex min-w-0 items-start gap-3 [&>div]:min-w-0",
          side === "end" && "flex-row-reverse",
          className,
        )}
        {...props}
      />
    </>
  )
}
function MessageAvatar({ className, ...props }: React.ComponentProps<"span">) {
  return (
    <span
      data-slot="message-avatar"
      className={cn(
        "flex size-8 shrink-0 items-center justify-center overflow-hidden rounded-full bg-muted text-xs font-medium [&>img]:size-full [&>img]:object-cover",
        className,
      )}
      {...props}
    />
  )
}
function MessageHeader({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="message-header"
      className={cn(
        "mb-1.5 flex flex-wrap items-baseline gap-x-2 gap-y-1",
        className,
      )}
      {...props}
    />
  )
}
function MessageAuthor({ className, ...props }: React.ComponentProps<"span">) {
  return (
    <span
      data-slot="message-author"
      className={cn("text-sm font-medium", className)}
      {...props}
    />
  )
}
function MessageContent({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="message-content"
      className={cn("break-words text-sm leading-relaxed", className)}
      {...props}
    />
  )
}
function MessageFooter({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="message-footer"
      className={cn(
        "mt-2 flex flex-wrap items-center gap-2 text-xs text-muted-foreground",
        className,
      )}
      {...props}
    />
  )
}
function MessageActions({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="message-actions"
      className={cn("flex flex-wrap items-center gap-1", className)}
      {...props}
    />
  )
}
function MessageAction({
  className,
  type = "button",
  ...props
}: React.ComponentProps<"button"> & { "aria-label": string }) {
  return (
    <button
      type={type}
      data-slot="message-action"
      className={cn(
        "inline-flex min-h-8 cursor-pointer items-center justify-center gap-1 rounded-md px-2 text-xs text-muted-foreground transition-colors motion-reduce:transition-none hover:bg-accent hover:text-accent-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:opacity-50",
        className,
      )}
      {...props}
    />
  )
}
export {
  Message,
  MessageAvatar,
  MessageHeader,
  MessageAuthor,
  MessageContent,
  MessageFooter,
  MessageActions,
  MessageAction,
}
