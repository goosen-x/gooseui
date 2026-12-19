"use client"

import * as React from "react"
import styles from "./github-star-dialog.module.css"

const cx = (...names: (string | false | null | undefined)[]) =>
  names.filter(Boolean).join(" ")

// Native <dialog>: the browser gives focus trapping, Esc and the top layer.
// Entry and exit run on @starting-style + transition-behavior: allow-discrete.
//
// The background is inspired by Aurora Dots and Film Grain from Glint UI (MIT),
// https://github.com/gabbygab18/glint-ui. Their version is a WebGL shader; this
// one is pure CSS: blurred color blobs drift on keyframes and a dot-grid mask
// cuts them into lit dots. A second layer with bigger dots only catches the
// blob cores, so dots in the light look larger. A tiny SVG noise adds grain.
//
// JavaScript fetches the star count, ticks the counter, opens on a trigger or
// a timer and remembers the choice in localStorage.

// ============================================================================
// Icons
// ============================================================================

const STAR_PATH =
  "M11.525 2.295a.53.53 0 0 1 .95 0l2.31 4.679a2.123 2.123 0 0 0 1.595 1.16l5.166.756a.53.53 0 0 1 .294.904l-3.736 3.638a2.123 2.123 0 0 0-.611 1.878l.882 5.14a.53.53 0 0 1-.771.56l-4.618-2.428a2.122 2.122 0 0 0-1.973 0L6.396 21.01a.53.53 0 0 1-.77-.56l.881-5.139a2.122 2.122 0 0 0-.611-1.879L2.16 9.795a.53.53 0 0 1 .294-.906l5.165-.755a2.122 2.122 0 0 0 1.597-1.16z"

function StarIcon({
  className,
  strokeWidth = 2,
}: {
  className?: string
  strokeWidth?: number
}) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d={STAR_PATH} />
    </svg>
  )
}

function CloseIcon({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      aria-hidden="true"
    >
      <path d="M18 6 6 18M6 6l12 12" />
    </svg>
  )
}

function GitHubIcon({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      fill="currentColor"
      viewBox="0 0 24 24"
      aria-hidden="true"
    >
      <path d="M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12" />
    </svg>
  )
}

// ============================================================================
// Aurora stage
// ============================================================================

function AuroraBlobs() {
  return (
    <>
      <span className={cx(styles.blob, styles.b1)} />
      <span className={cx(styles.blob, styles.b2)} />
      <span className={cx(styles.blob, styles.b3)} />
      <span className={cx(styles.blob, styles.b4)} />
    </>
  )
}

/** Dim dot grid, lit dots, bigger dots in the cores, bottom fade, grain */
function AuroraStage() {
  return (
    <div className={styles.stage} aria-hidden="true">
      <div className={cx(styles.layer, styles.base)} />
      {/* Faint unmasked glow, so the light also bleeds between the dots */}
      <div className={cx(styles.layer, styles.glow)}>
        <AuroraBlobs />
      </div>
      <div className={cx(styles.layer, styles.dots)}>
        <AuroraBlobs />
      </div>
      <div className={cx(styles.layer, styles.dotsLarge)}>
        <AuroraBlobs />
      </div>
      <div className={cx(styles.layer, styles.fade)} />
      <div className={cx(styles.layer, styles.grain)} />
    </div>
  )
}

// ============================================================================
// Confetti
// ============================================================================

const CONFETTI_COLORS = [
  "rgb(251 191 36)",
  "rgb(253 230 138)",
  "rgb(34 211 238)",
  "var(--primary)",
]

const BITS = Array.from({ length: 18 }, (_, i) => {
  const angle = (i / 18) * Math.PI * 2 + (i % 2 ? 0.2 : 0)
  const dist = 70 + ((i * 37) % 60)
  return {
    dx: `${Math.round(Math.cos(angle) * dist * 1.3)}px`,
    dy: `${Math.round(Math.sin(angle) * dist - 30)}px`,
    r: `${(i % 2 ? 1 : -1) * (120 + i * 20)}deg`,
    size: 10 + ((i * 7) % 10),
    color: CONFETTI_COLORS[i % CONFETTI_COLORS.length],
  }
})

function StarBurst() {
  return (
    <div aria-hidden="true">
      {BITS.map((b) => (
        <svg
          key={`${b.dx}${b.dy}`}
          className={styles.bit}
          width={b.size}
          height={b.size}
          viewBox="0 0 24 24"
          style={
            {
              "--dx": b.dx,
              "--dy": b.dy,
              "--r": b.r,
              fill: b.color,
            } as React.CSSProperties
          }
        >
          <path d={STAR_PATH} />
        </svg>
      ))}
    </div>
  )
}

// ============================================================================
// Stars data
// ============================================================================

function useGitHubStars(owner: string, repo: string, initialStars?: number) {
  const [stars, setStars] = React.useState<number | null>(initialStars ?? null)
  const [isLoading, setIsLoading] = React.useState(initialStars === undefined)

  React.useEffect(() => {
    if (initialStars !== undefined) {
      setStars(initialStars)
      setIsLoading(false)
      return
    }
    const controller = new AbortController()
    fetch(`https://api.github.com/repos/${owner}/${repo}`, {
      headers: { Accept: "application/vnd.github.v3+json" },
      signal: controller.signal,
    })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data) setStars(data.stargazers_count ?? null)
      })
      .catch(() => {})
      .finally(() => {
        if (!controller.signal.aborted) setIsLoading(false)
      })
    return () => controller.abort()
  }, [owner, repo, initialStars])

  return { stars, isLoading }
}

function readStorage(key?: string) {
  if (!key) return false
  try {
    return localStorage.getItem(key) !== null
  } catch {
    return false
  }
}

function writeStorage(key: string | undefined, value: string) {
  if (!key) return
  try {
    localStorage.setItem(key, value)
  } catch {
    // Storage unavailable (private mode, blocked cookies)
  }
}

function prefersReducedMotion() {
  return (
    typeof window !== "undefined" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  )
}

/** Ticks from `from` to `to` once `active` turns true, eased */
function useTicker(active: boolean, from: number, to: number) {
  const [value, setValue] = React.useState(to)
  React.useEffect(() => {
    if (!active) return
    if (prefersReducedMotion()) {
      setValue(to)
      return
    }
    setValue(from)
    let frame = 0
    const start = performance.now() + 150
    const tick = (now: number) => {
      const t = Math.min(1, Math.max(0, (now - start) / 1200))
      setValue(Math.round(from + (to - from) * (1 - (1 - t) ** 3)))
      if (t < 1) frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [active, from, to])
  return value
}

/** 1st, 2nd, 3rd, 4th, 11th, 12th, 13th, 21st, 112th */
function ordinal(n: number, format: (n: number) => string) {
  const mod100 = n % 100
  const suffix =
    mod100 >= 11 && mod100 <= 13
      ? "th"
      : (({ 1: "st", 2: "nd", 3: "rd" } as Record<number, string>)[n % 10] ??
        "th")
  return `${format(n)}${suffix}`
}

type Render<A extends unknown[]> =
  | React.ReactNode
  | ((...args: A) => React.ReactNode)

function render<A extends unknown[]>(value: Render<A>, ...args: A) {
  return typeof value === "function" ? value(...args) : value
}

// ============================================================================
// GitHubStarDialog
// ============================================================================

interface GitHubStarDialogProps {
  /** GitHub repository owner */
  owner: string
  /** GitHub repository name */
  repo: string
  /** Star goal. When set, a slim progress bar toward it is shown under the counter */
  goal?: number
  /** Override fetched star count (SSR, tests, rate limits) */
  initialStars?: number
  /** Locale for number formatting, e.g. "ru". Defaults to "en-US" */
  locale?: string
  /**
   * Dialog title. Defaults to "Be the {next}th", where next = stars + 1.
   * A function gets the next number and its formatted form
   */
  title?: Render<[next: number, formatted: string]>
  /** Text under the title. A function gets the next number and its formatted form */
  description?: Render<[next: number, formatted: string]>
  /**
   * Pill under the counter. Defaults to "{stars} people have already starred".
   * A function gets the star count and its formatted form. Pass null to hide
   */
  badge?: Render<[stars: number, formatted: string]> | null
  /** Title after the GitHub button is clicked */
  thanksText?: React.ReactNode
  /** Text next to the progress bar. Gets stars left and the formatted goal */
  goalText?: Render<[remaining: number, goal: string]>
  /** Accessible name of the progress bar */
  progressLabel?: string
  /** Accessible name of the close button */
  closeLabel?: string
  /** Secondary button text */
  dismissText?: React.ReactNode
  /** Primary button text */
  ctaText?: React.ReactNode
  /** Element that opens the dialog. Gets an onClick handler */
  trigger?: React.ReactElement<{
    onClick?: (event: React.MouseEvent<HTMLElement>) => void
  }>
  /** Controlled open state */
  open?: boolean
  /** Controlled open state handler */
  onOpenChange?: (open: boolean) => void
  /** Open automatically on mount */
  defaultOpen?: boolean
  /** Delay before auto open, ms */
  delay?: number
  /** localStorage key. Once dismissed or starred, the dialog stops auto opening */
  storageKey?: string
  /** Called when the user clicks the GitHub button */
  onStar?: () => void
  /** Additional classes for the dialog content */
  className?: string
}

function GitHubStarDialog({
  owner,
  repo,
  goal,
  initialStars,
  locale = "en-US",
  title,
  description,
  badge,
  thanksText = "Thank you!",
  goalText,
  progressLabel = "Stars progress",
  closeLabel = "Close",
  dismissText = "Maybe later",
  ctaText = "Star on GitHub",
  trigger,
  open: openProp,
  onOpenChange,
  defaultOpen = false,
  delay = 0,
  storageKey,
  onStar,
  className,
}: GitHubStarDialogProps) {
  const dialogRef = React.useRef<HTMLDialogElement>(null)
  const titleId = React.useId()
  const descriptionId = React.useId()
  const [uncontrolledOpen, setUncontrolledOpen] = React.useState(false)
  const isControlled = openProp !== undefined
  const open = isControlled ? openProp : uncontrolledOpen
  const { stars, isLoading } = useGitHubStars(owner, repo, initialStars)
  const [starred, setStarred] = React.useState(false)
  const [burst, setBurst] = React.useState(0)
  const closeTimer = React.useRef<ReturnType<typeof setTimeout>>(undefined)

  const format = React.useCallback(
    (n: number) => n.toLocaleString(locale),
    [locale],
  )

  const setOpen = React.useCallback(
    (next: boolean) => {
      if (!isControlled) setUncontrolledOpen(next)
      onOpenChange?.(next)
    },
    [isControlled, onOpenChange],
  )

  React.useEffect(() => {
    if (!defaultOpen || readStorage(storageKey)) return
    const timer = setTimeout(() => setOpen(true), delay)
    return () => clearTimeout(timer)
  }, [defaultOpen, delay, storageKey, setOpen])

  // Sync React state with the native dialog
  React.useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return
    if (open && !dialog.open) {
      setStarred(false)
      dialog.showModal()
    }
    if (!open && dialog.open) dialog.close()
  }, [open])

  React.useEffect(() => () => clearTimeout(closeTimer.current), [])

  // Esc, the close buttons and a backdrop click close the dialog natively.
  // If React still thinks it is open, the user dismissed it.
  const handleClose = () => {
    clearTimeout(closeTimer.current)
    if (!open) return
    if (!starred) writeStorage(storageKey, "dismissed")
    setOpen(false)
  }

  const handleStar = () => {
    writeStorage(storageKey, "starred")
    onStar?.()
    setStarred(true)
    if (prefersReducedMotion()) {
      setOpen(false)
      return
    }
    setBurst((b) => b + 1)
    clearTimeout(closeTimer.current)
    closeTimer.current = setTimeout(() => setOpen(false), 1100)
  }

  const count = stars ?? 0
  const next = count + 1
  const shown = useTicker(
    open && stars !== null,
    Math.max(0, count - 25),
    count,
  )

  const titleNode = starred
    ? thanksText
    : title !== undefined
      ? render(title, next, format(next))
      : `Be the ${ordinal(next, format)}`
  const descriptionNode =
    description !== undefined
      ? render(description, next, format(next))
      : `Every star lifts the project in GitHub search. Yours will be number ${format(next)}.`
  const badgeNode =
    badge === null
      ? null
      : badge !== undefined
        ? render(badge, count, format(count))
        : `${format(count)} ${count === 1 ? "person has" : "people have"} already starred`

  const progress = goal ? Math.min(100, (count / goal) * 100) : 0
  const remaining = goal ? Math.max(0, goal - count) : 0
  const goalNode =
    goal === undefined
      ? null
      : goalText !== undefined
        ? render(goalText, remaining, format(goal))
        : remaining > 0
          ? `${format(remaining)} to go`
          : "Goal reached!"

  const triggerElement = React.isValidElement(trigger)
    ? React.cloneElement(trigger, {
        onClick: (event: React.MouseEvent<HTMLElement>) => {
          trigger.props.onClick?.(event)
          if (!event.defaultPrevented) setOpen(true)
        },
      })
    : null

  return (
    <>
      {triggerElement}
      <dialog
        ref={dialogRef}
        aria-labelledby={titleId}
        aria-describedby={descriptionId}
        onClose={handleClose}
        onClick={(event) => {
          // A click on the dialog element itself is a click on ::backdrop,
          // the content fills the box completely
          if (event.target === event.currentTarget) event.currentTarget.close()
        }}
        data-slot="github-star-dialog"
        className={cx(styles.dialog, className)}
      >
        <AuroraStage />

        <div className={styles.body}>
          <form method="dialog">
            <button
              type="submit"
              aria-label={closeLabel}
              className={cx(styles.ghost, styles.close)}
            >
              <CloseIcon className={styles.icon} />
            </button>
          </form>

          <div className={styles.number} aria-hidden="true">
            {isLoading ? (
              <span className={styles.skeleton} />
            ) : stars === null ? (
              "—"
            ) : (
              format(starred ? next : shown)
            )}
          </div>

          {badgeNode !== null && stars !== null && (
            <p className={styles.badge}>
              <StarIcon className={styles.badgeStar} />
              {badgeNode}
            </p>
          )}

          {goal !== undefined && stars !== null && (
            <div className={styles.goal}>
              <div
                className={styles.goalTrack}
                role="progressbar"
                aria-valuemin={0}
                aria-valuemax={goal}
                aria-valuenow={count}
                aria-label={progressLabel}
                style={{ "--progress": `${progress}%` } as React.CSSProperties}
              >
                <div className={styles.goalFill} />
              </div>
              <span>{goalNode}</span>
            </div>
          )}

          <h2 id={titleId} className={styles.title}>
            {titleNode}
          </h2>
          <p id={descriptionId} className={styles.description}>
            {descriptionNode}
          </p>

          <div className={styles.actions}>
            <a
              href={`https://github.com/${owner}/${repo}`}
              target="_blank"
              rel="noopener noreferrer"
              onClick={handleStar}
              className={styles.cta}
            >
              <GitHubIcon className={styles.ctaIcon} />
              <span className={styles.ctaText}>{ctaText}</span>
              <StarIcon className={styles.ctaStar} strokeWidth={1.5} />
            </a>
            {burst > 0 && <StarBurst key={burst} />}
          </div>

          <form method="dialog" className={styles.dismissForm}>
            <button type="submit" className={cx(styles.ghost, styles.dismiss)}>
              {dismissText}
            </button>
          </form>
        </div>
      </dialog>
    </>
  )
}

export { GitHubStarDialog, type GitHubStarDialogProps }
