"use client"

import * as React from "react"
import styles from "./morphing-dialog.module.css"

const cx = (...names: (string | false | null | undefined)[]) =>
  names.filter(Boolean).join(" ")

// The dialog opens and closes natively: the trigger is an invoker button
// (commandfor / command="show-modal"), so it works before hydration and
// without JavaScript. The script only adds the morph through the View
// Transitions API and opens the dialog where invoker commands are missing.

const MorphingDialogContext = React.createContext<string | null>(null)

function useMorphingDialogId() {
  const id = React.useContext(MorphingDialogContext)
  if (!id) {
    throw new Error(
      "MorphingDialog components must be used within MorphingDialog",
    )
  }
  return id
}

// Invoker command attributes are not in React's DOM types yet
const invoke = (target: string, command: "show-modal" | "close") =>
  ({ commandfor: target, command }) as Record<string, string>

const reducedMotion = () =>
  window.matchMedia("(prefers-reduced-motion: reduce)").matches

// Runs `update` inside a view transition that morphs `from` into `to`
function morph(from: HTMLElement, to: HTMLElement, update: () => void) {
  if (!document.startViewTransition || reducedMotion()) {
    update()
    return
  }
  const name = `morph-${to.id || from.id}`.replace(/[^a-zA-Z0-9_-]/g, "")
  const dialog = from instanceof HTMLDialogElement ? from : to
  // A morph is already running (backdrop click and closedby fire together)
  if ("vt" in dialog.dataset) return
  dialog.dataset.vt = ""
  from.style.viewTransitionName = name
  const vt = document.startViewTransition(() => {
    from.style.viewTransitionName = ""
    update()
    to.style.viewTransitionName = name
  })
  vt.ready.catch(() => {})
  vt.finished.finally(() => {
    to.style.viewTransitionName = ""
    delete dialog.dataset.vt
  })
}

function openDialog(trigger: HTMLElement, id: string) {
  const dialog = document.getElementById(id)
  if (!(dialog instanceof HTMLDialogElement) || dialog.open) return
  morph(trigger, dialog, () => {
    trigger.setAttribute("data-expanded", "true")
    dialog.showModal()
  })
}

const getTrigger = (id: string) =>
  document.querySelector<HTMLElement>(
    `[commandfor="${CSS.escape(id)}"][data-morphing-trigger]`,
  )

function closeDialog(id: string) {
  const dialog = document.getElementById(id)
  const trigger = getTrigger(id)
  if (!(dialog instanceof HTMLDialogElement) || !dialog.open) return
  const update = () => {
    trigger?.removeAttribute("data-expanded")
    dialog.close()
  }
  if (trigger) morph(dialog, trigger, update)
  else update()
}

// ============================================================================
// MorphingDialog (Root)
// ============================================================================

interface MorphingDialogProps {
  children: React.ReactNode
}

export function MorphingDialog({ children }: MorphingDialogProps) {
  const id = `morphing-dialog-${React.useId().replace(/[^a-zA-Z0-9_-]/g, "")}`
  return (
    <MorphingDialogContext.Provider value={id}>
      {children}
    </MorphingDialogContext.Provider>
  )
}

// ============================================================================
// MorphingDialogTrigger
// ============================================================================

interface MorphingDialogTriggerProps {
  children: React.ReactNode
  className?: string
  style?: React.CSSProperties
}

export function MorphingDialogTrigger({
  children,
  className,
  style,
}: MorphingDialogTriggerProps) {
  const id = useMorphingDialogId()
  return (
    <button
      type="button"
      aria-haspopup="dialog"
      data-slot="morphing-dialog-trigger"
      data-morphing-trigger=""
      {...invoke(id, "show-modal")}
      onClick={(e) => {
        // Take over the native command to animate it
        e.preventDefault()
        openDialog(e.currentTarget, id)
      }}
      className={cx(styles.trigger, className)}
      style={style}
    >
      {children}
    </button>
  )
}

// ============================================================================
// MorphingDialogContainer (Native Dialog)
// ============================================================================

interface MorphingDialogContainerProps {
  children: React.ReactNode
}

export function MorphingDialogContainer({
  children,
}: MorphingDialogContainerProps) {
  const id = useMorphingDialogId()
  return (
    <dialog
      id={id}
      data-slot="morphing-dialog"
      data-morphing-dialog=""
      // Backdrop click closes natively where closedby is supported
      {...{ closedby: "any" }}
      onCancel={(e) => {
        e.preventDefault()
        closeDialog(id)
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget) closeDialog(id)
      }}
      // Closed without the morph (for example, Esc the browser would not cancel)
      onClose={() => getTrigger(id)?.removeAttribute("data-expanded")}
      className={styles.dialog}
    >
      {children}
    </dialog>
  )
}

// ============================================================================
// MorphingDialogContent
// ============================================================================

interface MorphingDialogContentProps {
  children: React.ReactNode
  className?: string
  style?: React.CSSProperties
}

export function MorphingDialogContent({
  children,
  className,
  style,
}: MorphingDialogContentProps) {
  return (
    <div className={cx(styles.content, className)} style={style}>
      {children}
    </div>
  )
}

// ============================================================================
// MorphingDialogImage
// ============================================================================

interface MorphingDialogImageProps {
  src: string
  alt: string
  className?: string
  style?: React.CSSProperties
}

export function MorphingDialogImage({
  src,
  alt,
  className,
  style,
}: MorphingDialogImageProps) {
  return (
    <img
      src={src}
      alt={alt}
      className={cx(styles.image, className)}
      style={style}
    />
  )
}

// ============================================================================
// MorphingDialogTitle
// ============================================================================

interface MorphingDialogTitleProps {
  children: React.ReactNode
  className?: string
}

export function MorphingDialogTitle({
  children,
  className,
}: MorphingDialogTitleProps) {
  return <h2 className={cx(styles.title, className)}>{children}</h2>
}

// ============================================================================
// MorphingDialogSubtitle
// ============================================================================

interface MorphingDialogSubtitleProps {
  children: React.ReactNode
  className?: string
}

export function MorphingDialogSubtitle({
  children,
  className,
}: MorphingDialogSubtitleProps) {
  return <p className={cx(styles.subtitle, className)}>{children}</p>
}

// ============================================================================
// MorphingDialogDescription
// ============================================================================

interface MorphingDialogDescriptionProps {
  children: React.ReactNode
  className?: string
}

export function MorphingDialogDescription({
  children,
  className,
}: MorphingDialogDescriptionProps) {
  return <div className={cx(styles.description, className)}>{children}</div>
}

// ============================================================================
// MorphingDialogClose
// ============================================================================

interface MorphingDialogCloseProps {
  children?: React.ReactNode
  className?: string
}

export function MorphingDialogClose({
  children,
  className,
}: MorphingDialogCloseProps) {
  const id = useMorphingDialogId()
  return (
    <button
      type="button"
      {...invoke(id, "close")}
      onClick={(e) => {
        e.preventDefault()
        closeDialog(id)
      }}
      className={cx(styles.close, className)}
      aria-label="Close dialog"
    >
      {children || (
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
      )}
    </button>
  )
}
