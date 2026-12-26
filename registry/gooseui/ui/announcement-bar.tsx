import type { CSSProperties, ReactElement, ReactNode } from "react"
import { Slot } from "@/lib/slot"
import { cn } from "@/lib/utils"
import {
  AnnouncementBarClose,
  AnnouncementBarCountdown,
  AnnouncementBarRoot,
} from "@/registry/gooseui/ui/announcement-bar.client"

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

// --bar-accent is the theme's primary, a bit darker in the light theme so that white
// text keeps 4.5:1. --bar-on-accent is white or black, whichever has more contrast
// (they are equal at a lightness of 49.4). Older browsers use --primary-foreground.
const colors =
  "[--bar-accent:color-mix(in_oklab,var(--primary)_78%,black)] dark:[--bar-accent:var(--primary)] [--bar-on-accent:var(--primary-foreground)] supports-[color:lch(from_red_clamp(0,(49.4_-_l)_*_1000,100)_0_0)]:[--bar-on-accent:lch(from_var(--bar-accent)_clamp(0,(49.4_-_l)_*_1000,100)_0_0)]"

const tones = {
  accent: "[--bar-bg:var(--bar-accent)] [--bar-text:var(--bar-on-accent)]",
  muted: "[--bar-bg:var(--muted)] [--bar-text:var(--foreground)]",
  inverted: "[--bar-bg:var(--foreground)] [--bar-text:var(--background)]",
}

// The message cuts long text and would cut the outline of a link inside it too,
// so a focused link gets a fill
const textLinks =
  "[&_a]:cursor-pointer [&_a]:rounded-xs [&_a]:underline [&_a]:underline-offset-3 [&_a]:outline-hidden [&_a]:hover:decoration-2 [&_a]:focus-visible:bg-(--bar-text) [&_a]:focus-visible:text-(--bar-bg) [&_a]:focus-visible:no-underline [&_a]:focus-visible:shadow-[0_0_0_0.125rem_var(--bar-text)]"

const focusRing =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--bar-text)"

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
      style={
        accentColor
          ? ({ "--bar-accent": accentColor } as CSSProperties)
          : undefined
      }
      className={cn(
        "group/bar relative grid w-full grid-rows-[1fr] bg-(--bar-bg) text-(--bar-text) transition-[grid-template-rows,visibility] duration-300 ease-out data-closed:invisible data-closed:grid-rows-[0fr] motion-reduce:transition-none",
        colors,
        tones[tone],
        sticky && "sticky top-0 z-40",
        className,
      )}
    >
      {/* items-end: while the bar closes, its content leaves through the top edge */}
      <div className="flex min-h-0 items-end overflow-hidden">
        <div
          className={cn(
            "relative flex min-h-11 w-full items-center justify-center px-4 py-2",
            dismissible && "px-10 sm:px-12",
            tone === "muted" && "border-b",
          )}
        >
          {/* The countdown and the button drop to a second line when they do not fit */}
          <div className="flex min-w-0 flex-wrap items-center justify-center gap-x-4 gap-y-1.5 text-[0.8125rem] leading-5 sm:text-sm sm:leading-5">
            <span
              data-slot="announcement-bar-message"
              className={cn(
                "-mx-0.5 min-w-0 max-w-[calc(100%+0.25rem)] px-0.5 font-medium",
                hasSecondRow
                  ? "truncate"
                  : "line-clamp-2 text-center text-balance break-words",
                href
                  ? "outline-current outline-offset-2 has-[a:focus-visible]:rounded-sm has-[a:focus-visible]:outline-2"
                  : textLinks,
              )}
            >
              {badge && (
                <span
                  data-slot="announcement-bar-badge"
                  className={cn(
                    "me-2.5 inline-block rounded-full px-2 align-top text-xs leading-5 font-semibold whitespace-nowrap tabular-nums",
                    tone === "accent"
                      ? "bg-(--bar-text) text-(--bar-bg)"
                      : "bg-(--bar-accent) text-(--bar-on-accent)",
                  )}
                >
                  {badge}
                </span>
              )}
              {href ? (
                // after:inset-0 stretches the link over the whole bar
                <a
                  href={href}
                  className="group/link cursor-pointer outline-none after:absolute after:inset-0"
                >
                  <span className="decoration-1 underline-offset-3 group-hover/link:underline">
                    {children}
                  </span>
                  {!action && (
                    <span className="whitespace-nowrap">
                      &nbsp;
                      <svg
                        aria-hidden="true"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        className="inline size-4 align-[-0.1875rem] transition-transform group-hover/link:translate-x-0.5 motion-reduce:transition-none rtl:-scale-x-100 rtl:group-hover/link:-translate-x-0.5"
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
              <div className="flex min-w-0 max-w-full items-center gap-3 sm:gap-4">
                {deadline !== undefined && (
                  <AnnouncementBarCountdown
                    endsAt={deadline}
                    units={labels}
                    label={labels.timeLeft}
                    classNames={{
                      // Useless without JavaScript, the close button too
                      root: "shrink-0 noscript:hidden",
                      digits:
                        "flex gap-1.5 transition-opacity duration-200 data-[ready=false]:opacity-0 motion-reduce:transition-none",
                      part: "inline-flex data-[unit=days]:group-data-last-day/bar:hidden data-[unit=seconds]:max-[22rem]:hidden",
                      value: "min-w-[2ch] text-end font-semibold tabular-nums",
                      unit: "opacity-80",
                      spoken: "sr-only",
                    }}
                  />
                )}
                {action && (
                  <Slot
                    data-slot="announcement-bar-action"
                    className={cn(
                      "relative inline-block h-7 min-w-0 cursor-pointer truncate rounded-md bg-(--bar-text) px-2.5 leading-7 font-medium text-(--bar-bg) transition-colors hover:bg-[color-mix(in_oklab,var(--bar-text)_88%,var(--bar-bg))] motion-reduce:transition-none",
                      focusRing,
                    )}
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
              className={cn(
                "absolute end-1.5 top-1/2 noscript:hidden inline-flex size-8 -translate-y-1/2 cursor-pointer items-center justify-center rounded-md transition-colors hover:bg-[color-mix(in_oklab,var(--bar-text)_14%,transparent)] motion-reduce:transition-none sm:end-2",
                focusRing,
                "focus-visible:-outline-offset-2",
              )}
            >
              <svg
                aria-hidden="true"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                className="size-4"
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
