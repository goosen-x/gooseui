// No "use client": every variant is a plain link to #top. Appearing, hiding and
// the progress ring run on a scroll-driven CSS animation of the nearest scroller.
// The link itself lives in scroll-to-top.client.tsx: a click scrolls only the
// container, so the fragment jump does not drag the page along.
// The namespace import keeps the legacy useScrollToTop hook below usable from
// client components without pulling hooks into the server graph.
import * as React from "react"
import {
  ScrollToTopAnchor,
  type ScrollToTopTarget,
} from "./scroll-to-top.client"
import styles from "./scroll-to-top.module.css"

/* classes: sm lg */
const cx = (...names: (string | false | null | undefined)[]) =>
  names.filter(Boolean).join(" ")

interface ScrollToTopProps {
  /** Scroll distance in pixels before the button shows up */
  threshold?: number
  /** "smooth" makes the page scroll smoothly when the link is used */
  behavior?: ScrollBehavior
  /** Additional CSS classes */
  className?: string
  /** Duration of the hover and press transitions in ms */
  animationDuration?: number
  /** Accessible name of the link */
  label?: string
  /** Fallback anchor without JavaScript. "#top" scrolls to the top of the document */
  href?: string
  /**
   * Scroll container to send to the top: a CSS selector, an element or a ref.
   * By default the nearest scrolling ancestor of the button, else the page.
   * The button appears by the scroll of its own nearest scroller, so place it inside the target.
   */
  target?: ScrollToTopTarget
}

interface ScrollToTopDefaultProps extends ScrollToTopProps {
  /** Button size */
  size?: "sm" | "md" | "lg"
}

interface ScrollToTopPillProps extends ScrollToTopProps {
  /** Custom label text */
  label?: string
}

interface ScrollToTopProgressProps extends ScrollToTopProps {
  /** Progress circle color */
  progressColor?: string
  /** Progress circle background color */
  progressBgColor?: string
  /** Progress circle stroke width */
  strokeWidth?: number
}

function ArrowUpIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
    >
      <path d="m5 12 7-7 7 7" />
      <path d="M12 19V5" />
    </svg>
  )
}

function ChevronUpIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
    >
      <path d="m18 15-6-6-6 6" />
    </svg>
  )
}

/** Shared link: data attributes, scroll range and styles */
function TopLink({
  threshold = 300,
  behavior = "smooth",
  animationDuration = 300,
  href = "#top",
  target,
  label,
  className,
  children,
}: ScrollToTopProps & { children: React.ReactNode }) {
  return (
    <ScrollToTopAnchor
      href={href}
      scrollTarget={target}
      behavior={behavior}
      aria-label={label}
      data-slot="scroll-to-top"
      data-smooth={behavior === "smooth" || undefined}
      className={cx(styles.link, className)}
      style={
        {
          "--stt-from": `${threshold / 16}rem`,
          "--stt-to": `${(threshold + 80) / 16}rem`,
          "--stt-duration": `${animationDuration}ms`,
        } as React.CSSProperties
      }
    >
      {children}
    </ScrollToTopAnchor>
  )
}

/**
 * ScrollToTop - Default variant
 *
 * Circular button with arrow icon
 */
export function ScrollToTop({
  size = "md",
  label = "Scroll to top",
  className,
  ...props
}: ScrollToTopDefaultProps) {
  return (
    <TopLink
      {...props}
      label={label}
      className={cx(styles.round, size !== "md" && styles[size], className)}
    >
      <ArrowUpIcon className={styles.icon} />
    </TopLink>
  )
}

/**
 * ScrollToTopPill - Pill variant
 *
 * Elongated button with text label
 */
export function ScrollToTopPill({
  label = "Scroll to top",
  className,
  ...props
}: ScrollToTopPillProps) {
  return (
    <TopLink {...props} className={cx(styles.pill, className)}>
      <ChevronUpIcon className={styles.icon} />
      <span>{label}</span>
    </TopLink>
  )
}

/**
 * ScrollToTopMinimal - Minimal variant
 *
 * Icon-only button without background
 */
export function ScrollToTopMinimal({
  label = "Scroll to top",
  className,
  ...props
}: ScrollToTopProps) {
  return (
    <TopLink {...props} label={label} className={cx(styles.minimal, className)}>
      <ArrowUpIcon className={styles.icon} />
    </TopLink>
  )
}

/**
 * ScrollToTopProgress - Progress variant
 *
 * Circular button with a ring that fills as the page scrolls
 */
export function ScrollToTopProgress({
  label = "Scroll to top",
  className,
  progressColor,
  progressBgColor,
  strokeWidth = 3,
  ...props
}: ScrollToTopProgressProps) {
  const size = 48
  const radius = (size - strokeWidth) / 2

  return (
    <TopLink
      {...props}
      label={label}
      className={cx(styles.progress, className)}
    >
      <svg
        className={styles.ring}
        width={size}
        height={size}
        viewBox={`0 0 ${size} ${size}`}
        aria-hidden="true"
      >
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={progressBgColor || "currentColor"}
          strokeWidth={strokeWidth}
          className={styles.ringTrack}
        />
        <circle
          data-stt-progress=""
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={progressColor || "currentColor"}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          pathLength={100}
          strokeDasharray="100 100"
          strokeDashoffset={100}
          className={cx(styles.ringFill, styles.fillByScroll)}
        />
      </svg>
      <ArrowUpIcon className={styles.progressIcon} />
    </TopLink>
  )
}

/**
 * ScrollToTopText - Text variant with a progress circle
 *
 * Minimal text link with a circle that fills as the page scrolls
 */
export function ScrollToTopText({
  label = "Scroll to top",
  className,
  ...props
}: ScrollToTopPillProps) {
  return (
    <TopLink {...props} className={cx(styles.text, className)}>
      <span className={styles.textLabel}>{label}</span>
      <svg
        width="20"
        height="20"
        viewBox="0 0 24 24"
        fill="none"
        className={styles.textIcon}
        aria-hidden="true"
      >
        <circle
          cx="12"
          cy="12"
          r="10"
          fill="none"
          stroke="currentColor"
          strokeWidth={1.5}
          className={styles.textTrack}
        />
        <circle
          data-stt-progress=""
          cx="12"
          cy="12"
          r="10"
          fill="none"
          stroke="currentColor"
          strokeWidth={1.5}
          strokeLinecap="round"
          pathLength={100}
          strokeDasharray="100 100"
          strokeDashoffset={100}
          className={cx(styles.textFill, styles.fillByScroll)}
        />
        <path
          className={styles.draw}
          d="M12 16V8M8 12l4-4 4 4"
          strokeLinecap="round"
          strokeLinejoin="round"
          stroke="currentColor"
          strokeWidth={1.5}
          strokeDasharray={20}
          strokeDashoffset={0}
        />
      </svg>
    </TopLink>
  )
}

/**
 * Legacy hook: scroll position and a scrollToTop helper for client components.
 * The components above do not use it.
 */
function useScrollToTop(threshold: number = 300) {
  const [isVisible, setIsVisible] = React.useState(false)
  const [scrollProgress, setScrollProgress] = React.useState(0)

  React.useEffect(() => {
    const handleScroll = () => {
      const scrollTop = window.scrollY
      const docHeight =
        document.documentElement.scrollHeight - window.innerHeight
      setIsVisible(scrollTop > threshold)
      setScrollProgress(docHeight > 0 ? (scrollTop / docHeight) * 100 : 0)
    }
    handleScroll()
    window.addEventListener("scroll", handleScroll, { passive: true })
    return () => window.removeEventListener("scroll", handleScroll)
  }, [threshold])

  const scrollToTop = React.useCallback(
    (behavior: ScrollBehavior = "smooth") => {
      window.scrollTo({ top: 0, behavior })
    },
    [],
  )

  return { isVisible, scrollProgress, scrollToTop }
}

export { useScrollToTop }
