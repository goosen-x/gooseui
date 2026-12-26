import type { CSSProperties, ReactElement, ReactNode } from "react"
import { Slot } from "@/lib/slot"
import {
  AnnouncementBarClose,
  AnnouncementBarCountdown,
  AnnouncementBarRoot,
} from "./announcement-bar.client"
import styles from "./announcement-bar.module.css"

export type AnnouncementBarLabels = {
  /** Name of the region for screen readers */
  region: string
  close: string
  /** Read before the time that is left */
  timeLeft: string
  /** Short units shown after the numbers */
  days: string
  hours: string
  minutes: string
  seconds: string
}

export type AnnouncementBarProps = {
  /** One short line. Links inside the text are underlined */
  children: ReactNode
  /** Turns the whole message into a link */
  href?: string
  /** Short highlight before the message, such as a discount */
  badge?: ReactNode
  /** Shows a countdown and hides the bar when time is up. Name the time zone: "2027-03-01T00:00:00Z" */
  endsAt?: string | number | Date
  /** One link or button after the message. The bar styles it */
  action?: ReactElement
  /** Shows the close button. On by default when storageKey is set */
  dismissible?: boolean
  /** Remembers the closed bar in localStorage. Take a new key for a new announcement */
  storageKey?: string
  tone?: "accent" | "muted" | "inverted"
  /** Any CSS color instead of the theme's primary. The text turns light or dark to match */
  accentColor?: string
  /** Keeps the bar at the top while the page scrolls */
  sticky?: boolean
  labels?: Partial<AnnouncementBarLabels>
  className?: string
}

const defaultLabels: AnnouncementBarLabels = {
  region: "Announcement",
  close: "Close announcement",
  timeLeft: "Time left",
  days: "d",
  hours: "h",
  minutes: "m",
  seconds: "s",
}

export function AnnouncementBar({
  children,
  href,
  badge,
  endsAt,
  action,
  storageKey,
  dismissible = storageKey !== undefined,
  tone = "accent",
  accentColor,
  sticky = false,
  labels: labelsProp,
  className,
}: AnnouncementBarProps) {
  const labels = { ...defaultLabels, ...labelsProp }
  // An unreadable date gives NaN: then there is no countdown
  const deadline = endsAt ? new Date(endsAt).getTime() || undefined : undefined
  const hasSecondRow = deadline !== undefined || action !== undefined

  return (
    <AnnouncementBarRoot
      storageKey={storageKey}
      endsAt={deadline}
      aria-label={labels.region}
      data-tone={tone}
      data-sticky={sticky || undefined}
      style={
        accentColor
          ? ({ "--bar-accent": accentColor } as CSSProperties)
          : undefined
      }
      className={[styles.root, className].filter(Boolean).join(" ")}
    >
      <div className={styles.clip}>
        <div data-dismissible={dismissible || undefined} className={styles.row}>
          <div className={styles.content}>
            <span
              data-slot="announcement-bar-message"
              data-single={hasSecondRow || undefined}
              className={styles.message}
            >
              {badge && (
                <span
                  data-slot="announcement-bar-badge"
                  className={styles.badge}
                >
                  {badge}
                </span>
              )}
              {href ? (
                <a href={href} className={styles.link}>
                  <span className={styles.text}>{children}</span>
                  {!action && (
                    <span className={styles.tail}>
                      &nbsp;
                      <svg
                        aria-hidden="true"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        className={styles.arrow}
                      >
                        <path d="M5 12h14" />
                        <path d="m13 6 6 6-6 6" />
                      </svg>
                    </span>
                  )}
                </a>
              ) : (
                children
              )}
            </span>

            {hasSecondRow && (
              <div className={styles.extra}>
                {deadline !== undefined && (
                  <AnnouncementBarCountdown
                    endsAt={deadline}
                    units={labels}
                    label={labels.timeLeft}
                    classNames={{
                      root: styles.countdown,
                      digits: styles.digits,
                      part: styles.part,
                      value: styles.value,
                      unit: styles.unit,
                      spoken: styles.spoken,
                    }}
                  />
                )}
                {action && (
                  <Slot
                    data-slot="announcement-bar-action"
                    className={styles.action}
                  >
                    {action}
                  </Slot>
                )}
              </div>
            )}
          </div>

          {dismissible && (
            <AnnouncementBarClose
              storageKey={storageKey}
              aria-label={labels.close}
              className={styles.close}
            >
              <svg
                aria-hidden="true"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                className={styles.icon}
              >
                <path d="M18 6 6 18" />
                <path d="m6 6 12 12" />
              </svg>
            </AnnouncementBarClose>
          )}
        </div>
      </div>
    </AnnouncementBarRoot>
  )
}
