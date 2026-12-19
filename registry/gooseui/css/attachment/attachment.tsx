import type * as React from "react"
import styles from "./attachment.module.css"

export type AttachmentStatus =
  | "idle"
  | "uploading"
  | "processing"
  | "error"
  | "done"
export type AttachmentProps = React.ComponentProps<"div"> & {
  animated?: boolean
  status?: AttachmentStatus
  progress?: number
  progressLabel?: string
  statusText?: string
  error?: React.ReactNode
}

/** Presentation only: callers own uploads, retries, downloads and object URLs. */
function Attachment({
  className,
  animated = true,
  status = "idle",
  progress,
  progressLabel = "Upload progress",
  statusText,
  error,
  children,
  ...props
}: AttachmentProps) {
  const busy = status === "uploading" || status === "processing"
  const value =
    typeof progress === "number" && Number.isFinite(progress)
      ? Math.min(100, Math.max(0, progress))
      : undefined
  return (
    <div
      data-slot="attachment"
      data-animated={animated}
      data-status={status}
      aria-busy={busy}
      className={[styles.root, className].filter(Boolean).join(" ")}
      {...props}
    >
      {children}
      {statusText && (
        <p data-slot="attachment-status" className={styles.status}>
          {statusText}
        </p>
      )}
      {busy && (
        <progress
          aria-label={progressLabel}
          max={100}
          value={status === "uploading" ? value : undefined}
          className={styles.progress}
        />
      )}
      {status === "error" && error && (
        <p data-slot="attachment-error" className={styles.error}>
          {error}
        </p>
      )}
    </div>
  )
}
function AttachmentMedia({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="attachment-media"
      className={[styles.media, className].filter(Boolean).join(" ")}
      {...props}
    />
  )
}
function AttachmentContent({
  className,
  ...props
}: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="attachment-content"
      className={[styles.content, className].filter(Boolean).join(" ")}
      {...props}
    />
  )
}
function AttachmentTitle({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="attachment-title"
      className={[styles.title, className].filter(Boolean).join(" ")}
      {...props}
    />
  )
}
function AttachmentDescription({
  className,
  ...props
}: React.ComponentProps<"p">) {
  return (
    <p
      data-slot="attachment-description"
      className={[styles.description, className].filter(Boolean).join(" ")}
      {...props}
    />
  )
}
function AttachmentActions({
  className,
  ...props
}: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="attachment-actions"
      className={[styles.actions, className].filter(Boolean).join(" ")}
      {...props}
    />
  )
}
function AttachmentAction({
  className,
  type = "button",
  ...props
}: React.ComponentProps<"button"> & { "aria-label": string }) {
  return (
    <button
      type={type}
      data-slot="attachment-action"
      className={[styles.action, className].filter(Boolean).join(" ")}
      {...props}
    />
  )
}
function AttachmentGroup({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="attachment-group"
      className={[styles.group, className].filter(Boolean).join(" ")}
      {...props}
    />
  )
}
export {
  Attachment,
  AttachmentMedia,
  AttachmentContent,
  AttachmentTitle,
  AttachmentDescription,
  AttachmentActions,
  AttachmentAction,
  AttachmentGroup,
}
