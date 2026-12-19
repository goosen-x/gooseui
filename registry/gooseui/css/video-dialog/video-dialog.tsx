import * as React from "react"
import styles from "./video-dialog.module.css"

const cx = (...names: (string | false | null | undefined)[]) =>
  names.filter(Boolean).join(" ")

import { VideoDialogClient } from "./video-dialog.client"

export type VideoDialogLabels = {
  /** Accessible name of the preview button */
  play?: string
  /** Accessible name of the close button */
  close?: string
}

export type VideoDialogProps = Omit<
  React.ComponentProps<"button">,
  "children" | "onClick"
> & {
  /** Video shown in the dialog */
  src: string
  /** Poster image for the preview and the player */
  poster?: string
  /** Dialog title, visually hidden, read by screen readers */
  title?: string
  labels?: VideoDialogLabels
  /** Restart from the beginning every time the dialog opens */
  restartOnOpen?: boolean
  /** Called when the dialog opens or closes. Works from client components */
  onOpenChange?: (open: boolean) => void
  /** Classes for the dialog frame around the player */
  dialogClassName?: string
}

const DEFAULT_LABELS: Required<VideoDialogLabels> = {
  play: "Play video",
  close: "Close video",
}

// Invoker command attributes are not in React's DOM types yet
const invoke = (target: string, command: "show-modal" | "close") =>
  ({ commandfor: target, command }) as Record<string, string>

function PlayIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
      className={styles.playIcon}
    >
      <path d="M7 4.5v15a1 1 0 0 0 1.5.86l12.5-7.5a1 1 0 0 0 0-1.72L8.5 3.64A1 1 0 0 0 7 4.5Z" />
    </svg>
  )
}

function CloseIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      aria-hidden="true"
      className={styles.closeIcon}
    >
      <path d="M18 6 6 18M6 6l12 12" />
    </svg>
  )
}

/**
 * Poster button that opens a native modal <dialog> with the player.
 * Opening and closing work without JavaScript (invoker commands and
 * <form method="dialog">). A tiny client island starts playback inside
 * the click, so Safari allows sound, and pauses the video on close.
 */
export function VideoDialog({
  src,
  poster,
  title = "Video",
  labels,
  restartOnOpen = false,
  onOpenChange,
  className,
  dialogClassName,
  ...props
}: VideoDialogProps) {
  const text = { ...DEFAULT_LABELS, ...labels }
  const dialogId = `video-dialog-${React.useId().replace(/[^a-zA-Z0-9_-]/g, "")}`

  return (
    <>
      <button
        type="button"
        aria-label={text.play}
        aria-haspopup="dialog"
        data-slot="video-dialog-trigger"
        className={cx(styles.trigger, className)}
        {...invoke(dialogId, "show-modal")}
        {...props}
      >
        {poster ? (
          <img
            src={poster}
            alt=""
            draggable={false}
            className={styles.poster}
          />
        ) : null}
        <span className={styles.shade} />
        <span className={styles.play}>
          <PlayIcon />
        </span>
      </button>

      <dialog
        id={dialogId}
        aria-label={title}
        data-slot="video-dialog-content"
        // Backdrop click closes where closedby is supported; the island covers the rest
        {...{ closedby: "any" }}
        className={cx(styles.dialog, dialogClassName)}
      >
        <video
          src={src}
          poster={poster}
          controls
          playsInline
          preload="none"
          className={styles.video}
        />
        <form method="dialog" className={styles.form}>
          <button
            type="submit"
            aria-label={text.close}
            className={styles.close}
          >
            <CloseIcon />
          </button>
        </form>
      </dialog>
      <VideoDialogClient
        dialogId={dialogId}
        restartOnOpen={restartOnOpen}
        onOpenChange={onOpenChange}
      />
    </>
  )
}
