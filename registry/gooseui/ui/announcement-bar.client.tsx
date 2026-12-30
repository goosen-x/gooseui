"use client"

import {
  type ComponentProps,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from "react"

/*
 * Runs while the browser parses the HTML, before the first paint. The server does
 * not know who closed the bar and cannot rely on its clock on a static page, so it
 * always sends the bar. Without this line a closed or expired bar would flash and
 * then pull the page up. The text never changes: a strict CSP can allow it by hash.
 */
const BEFORE_PAINT = `{const b=document.currentScript.parentNode,d=b.dataset,left=d.endsAt-Date.now();b.hidden=left<=0;b.toggleAttribute("data-last-day",left<=86399e3);try{if(d.storageKey&&localStorage.getItem(d.storageKey))b.hidden=true}catch{}}`

const DAY = 86_400
const ROOT = "[data-slot=announcement-bar]"

const never = () => () => {}

function isClosed(storageKey: string | undefined) {
  try {
    return Boolean(storageKey && localStorage.getItem(storageKey))
  } catch {
    // Storage is blocked: the bar shows again on the next visit
    return false
  }
}

const isOver = (endsAt: number | undefined) =>
  endsAt !== undefined && endsAt <= Date.now()

/** The height goes to zero in CSS, then the bar leaves the layout */
function collapse(bar: HTMLElement | null | undefined) {
  if (!bar || bar.hidden) return
  bar.dataset.closed = ""
  // With reduced motion there are no transitions to wait for
  Promise.allSettled(bar.getAnimations().map((a) => a.finished)).then(() => {
    bar.hidden = bar.dataset.closed !== undefined
  })
}

function expand(bar: HTMLElement) {
  if (bar.hidden) {
    bar.dataset.closed = ""
    bar.hidden = false
    // Lay out the closed state first, so there is something to animate from
    bar.getBoundingClientRect()
  }
  // A bar that is still closing turns back halfway
  delete bar.dataset.closed
}

/** Hides the bar for people who closed it and keeps open tabs in step */
export function AnnouncementBarRoot({
  storageKey,
  endsAt,
  children,
  ...props
}: ComponentProps<"section"> & { storageKey?: string; endsAt?: number }) {
  const ref = useRef<HTMLElement>(null)
  // The script only makes sense in server HTML: React never runs it on the client
  const isServerHtml = useSyncExternalStore(
    never,
    () => false,
    () => true,
  )

  useLayoutEffect(() => {
    const bar = ref.current
    if (!bar) return
    // Also covers client-side navigation, where the script above did not run
    bar.hidden = isOver(endsAt) || isClosed(storageKey)
    // Another key or date is another announcement: it opens after a closed one
    if (!bar.hidden) delete bar.dataset.closed
    if (!storageKey) return
    const onStorage = (event: StorageEvent) => {
      if (event.key !== storageKey && event.key !== null) return
      if (isClosed(storageKey)) collapse(bar)
      else if (!isOver(endsAt)) expand(bar)
    }
    window.addEventListener("storage", onStorage)
    return () => window.removeEventListener("storage", onStorage)
  }, [storageKey, endsAt])

  return (
    <section
      ref={ref}
      data-slot="announcement-bar"
      data-storage-key={storageKey}
      data-ends-at={endsAt}
      // The script may add "hidden" and "data-last-day" before hydration
      suppressHydrationWarning
      {...props}
    >
      {isServerHtml && (
        <script dangerouslySetInnerHTML={{ __html: BEFORE_PAINT }} />
      )}
      {children}
    </section>
  )
}

export function AnnouncementBarClose({
  storageKey,
  ...props
}: ComponentProps<"button"> & { storageKey?: string }) {
  return (
    <button
      type="button"
      data-slot="announcement-bar-close"
      {...props}
      onClick={(event) => {
        try {
          if (storageKey) localStorage.setItem(storageKey, "1")
        } catch {
          // Storage is blocked: the bar stays closed until the page reloads
        }
        collapse(event.currentTarget.closest<HTMLElement>(ROOT))
      }}
    />
  )
}

type Units = Record<"days" | "hours" | "minutes" | "seconds", string>

/** "Time left: 2 days 14 hours 9 minutes" in the language of the page */
function describe(label: string, minutes: number) {
  const lang = document.documentElement.lang || undefined
  const text = (
    [
      ["day", Math.floor(minutes / 1440)],
      ["hour", Math.floor(minutes / 60) % 24],
      ["minute", minutes % 60],
    ] as const
  )
    .filter(([, value]) => value > 0)
    .map(([unit, value]) =>
      new Intl.NumberFormat(lang, {
        style: "unit",
        unit,
        unitDisplay: "long",
      }).format(value),
    )
  return `${label}: ${text.join(" ")}`
}

export function AnnouncementBarCountdown({
  endsAt,
  units,
  label,
  classNames,
}: {
  endsAt: number
  units: Units
  label: string
  classNames: Record<
    "root" | "digits" | "part" | "value" | "unit" | "spoken",
    string
  >
}) {
  const ref = useRef<HTMLSpanElement>(null)
  // Seconds left. The server cannot know them, so it sends invisible zeros
  // that already take the final width.
  const [left, setLeft] = useState<number | null>(null)

  useLayoutEffect(() => {
    const bar = ref.current?.closest<HTMLElement>(ROOT)
    let timer = 0
    const tick = () => {
      const ms = endsAt - Date.now()
      if (ms <= 0) return collapse(bar)
      if (!bar?.hidden) setLeft(Math.ceil(ms / 1000))
      timer = window.setTimeout(tick, ms % 1000 || 1000)
    }
    tick()
    return () => window.clearTimeout(timer)
  }, [endsAt])

  // Hides the days in the same frame as the digits change
  useLayoutEffect(() => {
    if (left === null) return
    const bar = ref.current?.closest<HTMLElement>(ROOT)
    bar?.toggleAttribute("data-last-day", left < DAY)
  }, [left])

  const minutes = left === null ? null : Math.ceil(left / 60)
  // Changes once a minute, and role="timer" is not announced on its own
  const spoken = useMemo(
    () => (minutes === null ? "" : describe(label, minutes)),
    [label, minutes],
  )

  const seconds = left ?? 0
  const parts = [
    ["days", Math.floor(seconds / DAY)],
    ["hours", Math.floor(seconds / 3600) % 24],
    ["minutes", Math.floor(seconds / 60) % 60],
    ["seconds", seconds % 60],
  ] as const

  return (
    <span
      ref={ref}
      role="timer"
      data-slot="announcement-bar-countdown"
      className={classNames.root}
    >
      <span
        aria-hidden="true"
        data-ready={left !== null}
        className={classNames.digits}
      >
        {parts.map(([unit, value]) => (
          <span key={unit} data-unit={unit} className={classNames.part}>
            <span className={classNames.value}>
              {String(value).padStart(2, "0")}
            </span>
            <span className={classNames.unit}>{units[unit]}</span>
          </span>
        ))}
      </span>
      <span className={classNames.spoken}>{spoken}</span>
    </span>
  )
}
