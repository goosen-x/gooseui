import type * as React from "react"
import styles from "./message.module.css"

export type MessageProps = React.ComponentProps<"article"> & {
  side?: "start" | "end"
  animated?: boolean
}

function Message({
  className,
  side = "start",
  animated = true,
  ...props
}: MessageProps) {
  return (
    <article
      data-slot="message"
      data-side={side}
      data-animated={animated}
      className={[styles.root, className].filter(Boolean).join(" ")}
      {...props}
    />
  )
}
function MessageAvatar({ className, ...props }: React.ComponentProps<"span">) {
  return (
    <span
      data-slot="message-avatar"
      className={[styles.avatar, className].filter(Boolean).join(" ")}
      {...props}
    />
  )
}
function MessageHeader({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="message-header"
      className={[styles.header, className].filter(Boolean).join(" ")}
      {...props}
    />
  )
}
function MessageAuthor({ className, ...props }: React.ComponentProps<"span">) {
  return (
    <span
      data-slot="message-author"
      className={[styles.author, className].filter(Boolean).join(" ")}
      {...props}
    />
  )
}
function MessageContent({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="message-content"
      className={[styles.content, className].filter(Boolean).join(" ")}
      {...props}
    />
  )
}
function MessageFooter({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="message-footer"
      className={[styles.footer, className].filter(Boolean).join(" ")}
      {...props}
    />
  )
}
function MessageActions({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="message-actions"
      className={[styles.actions, className].filter(Boolean).join(" ")}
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
      className={[styles.action, className].filter(Boolean).join(" ")}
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
