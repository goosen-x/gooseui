import type * as React from "react"
import { cn } from "@/lib/utils"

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

const STYLES = `
@keyframes gooseui-attachment-enter{from{opacity:0;translate:0 .5rem;scale:.98}to{opacity:1;translate:0 0;scale:1}}
@keyframes gooseui-attachment-download{0%,100%{translate:0 0}45%{translate:0 .2rem}70%{translate:0 -.1rem}}
[data-slot=attachment][data-animated=true]{animation:gooseui-attachment-enter .32s cubic-bezier(.22,1,.36,1);transition:opacity .2s,translate .2s,display .2s allow-discrete,border-color .2s,box-shadow .2s}
[data-slot=attachment][hidden]{display:none;opacity:0;translate:0 -.375rem;animation:none}
[data-slot=attachment][data-animated=true] [data-slot=attachment-media]{transition:rotate .25s,scale .25s,background-color .2s}
[data-slot=attachment][data-animated=true] :is([data-slot=attachment-action],[download]){transition:scale .18s cubic-bezier(.2,.8,.2,1),background-color .18s,color .18s}
[data-slot=attachment][data-animated=true] :is([data-slot=attachment-action],[download]):active{scale:.9}
@media(hover:hover) and (pointer:fine){
  [data-slot=attachment][data-animated=true]:hover{border-color:var(--ring)}
  [data-slot=attachment][data-animated=true]:hover [data-slot=attachment-media]{rotate:-4deg;scale:1.04}
  [data-slot=attachment][data-animated=true] [download]:hover svg{animation:gooseui-attachment-download .45s ease}
}
@media(prefers-reduced-motion:reduce){
  [data-slot=attachment][data-animated=true],
  [data-slot=attachment][data-animated=true] [data-slot=attachment-media],
  [data-slot=attachment][data-animated=true] :is([data-slot=attachment-action],[download]),
  [data-slot=attachment][data-animated=true] [download] svg{animation:none!important;transition:none!important;translate:none!important;scale:1!important;rotate:none!important}
}
`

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
    <>
      <style href="gooseui-attachment-motion" precedence="default">
        {STYLES}
      </style>
      <div
        data-slot="attachment"
        data-animated={animated}
        data-status={status}
        aria-busy={busy}
        className={cn(
          "grid min-w-0 gap-3 rounded-lg border bg-card p-3 text-card-foreground data-[status=error]:border-destructive",
          className,
        )}
        {...props}
      >
        {children}
        {statusText && (
          <p
            data-slot="attachment-status"
            className="text-xs text-muted-foreground"
          >
            {statusText}
          </p>
        )}
        {busy && (
          <progress
            aria-label={progressLabel}
            max={100}
            value={status === "uploading" ? value : undefined}
            className="h-1.5 w-full accent-primary"
          />
        )}
        {status === "error" && error && (
          <p data-slot="attachment-error" className="text-sm text-destructive">
            {error}
          </p>
        )}
      </div>
    </>
  )
}
function AttachmentMedia({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="attachment-media"
      className={cn(
        "flex min-h-12 items-center justify-center overflow-hidden rounded-md bg-muted [&>img]:h-auto [&>img]:w-full [&>img]:object-cover [&>svg]:size-6",
        className,
      )}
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
      className={cn("min-w-0 space-y-1", className)}
      {...props}
    />
  )
}
function AttachmentTitle({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="attachment-title"
      className={cn("break-words text-sm font-medium", className)}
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
      className={cn("text-xs text-muted-foreground", className)}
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
      className={cn("flex flex-wrap items-center gap-2", className)}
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
      className={cn(
        "inline-flex min-h-8 cursor-pointer items-center justify-center gap-1 rounded-md border px-2 text-xs font-medium hover:bg-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:opacity-50",
        className,
      )}
      {...props}
    />
  )
}
function AttachmentGroup({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="attachment-group"
      className={cn("grid w-full gap-3 sm:grid-cols-2", className)}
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
