import type * as React from "react"
import { Slot } from "@/lib/slot"
import styles from "./stat-card.module.css"

/**
 * One number in large type: what it is, how it changed and, if you like, a small
 * chart. Server component, no JavaScript.
 *
 * With `href` or `asChild` the link of the label covers the card. The chart lies
 * above that link and keeps its own hover, taps and arrow keys.
 */

const cx = (...names: (string | false | null | undefined)[]) =>
  names.filter(Boolean).join(" ")

function Arrow() {
  return (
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
      <path d="M5 12h14M13 6l6 6-6 6" />
    </svg>
  )
}

type ChangeProps = {
  /** Percent. A ready text such as "+3 orders" shows its direction by the first character */
  value: number | string
  goodWhen: "up" | "down" | "none"
  quiet: number
  locale: string
}

/** The arrow and the sign say where the number went, colour only adds good or bad */
function Change({ value, goodWhen, quiet, locale }: ChangeProps) {
  let text = String(value)
  let step = /^\s*\+/.test(text) ? 1 : /^\s*[-−–]/.test(text) ? -1 : 0
  let loud = step !== 0
  if (typeof value === "number") {
    // Round first, so that the text, the arrow and the colour agree
    const digits = Math.abs(value) < 10 ? 1 : 0
    const percent = Number(value.toFixed(digits))
    step = Math.sign(percent)
    loud = Math.abs(percent) >= quiet && step !== 0
    text = new Intl.NumberFormat(locale, {
      style: "percent",
      signDisplay: "exceptZero",
      maximumFractionDigits: digits,
    })
      .format(percent / 100)
      // Screen readers often skip a hyphen and always read a minus
      .replace("-", "−")
  }
  const good = step === (goodWhen === "up" ? 1 : -1)
  return (
    <span
      className={styles.change}
      data-step={step}
      data-mood={
        loud && goodWhen !== "none" ? (good ? "good" : "bad") : undefined
      }
    >
      <Arrow />
      {/* Keeps the sign before the number on a right to left page */}
      <bdi>{text}</bdi>
    </span>
  )
}

/** A grey bar as large as the text or the chart inside, so the card keeps its height */
function Bar({ children }: { children?: React.ReactNode }) {
  return (
    <div className={styles.bar}>
      <div className={styles.unseen}>{children}</div>
    </div>
  )
}

export type StatCardLabels = {
  /** Read aloud while the card waits for its number */
  loading: string
  /** Shown in place of a missing number */
  missing: string
}

const defaultLabels: StatCardLabels = { loading: "Loading", missing: "No data" }

export type StatCardProps = React.ComponentProps<"div"> & {
  /** What the number is. With asChild it is the text of your link */
  label?: React.ReactNode
  /** Numbers are formatted for the locale, anything else is shown as is. null is a missing number */
  value?: React.ReactNode
  /** What the change is compared with, or why there is no number */
  hint?: React.ReactNode
  /** Percent, or a ready text such as "+3 orders" */
  change?: number | string
  /** Which way is good. "none" keeps the change grey */
  goodWhen?: "up" | "down" | "none"
  /** Changes below this many percent stay grey: small steps are noise */
  quiet?: number
  /** BCP 47 locale for Intl.NumberFormat */
  locale?: string
  /** Place for a small chart */
  chart?: React.ReactNode
  /** Makes the card a link to the place the number comes from */
  href?: string
  /** The child is your own link, such as Link of your framework, with the label inside */
  asChild?: boolean
  /** Without a value a ready card says by itself that there is no data */
  state?: "ready" | "loading" | "missing"
  labels?: Partial<StatCardLabels>
}

export function StatCard({
  label,
  value,
  hint,
  change,
  goodWhen = "up",
  quiet = 10,
  locale = "en",
  chart,
  href,
  asChild = false,
  state: stateProp = "ready",
  labels: labelsProp,
  className,
  children,
  ...props
}: StatCardProps) {
  const labels = { ...defaultLabels, ...labelsProp }
  const linked = asChild || href !== undefined
  const absent = value == null || Number.isNaN(value)
  const state = stateProp === "ready" && absent ? "missing" : stateProp
  const loading = state === "loading"
  // A change from zero is Infinity or NaN percent: better to say nothing
  const changed =
    state === "ready" &&
    change !== undefined &&
    (typeof change === "string" || Number.isFinite(change))
  return (
    <div
      data-slot="stat-card"
      data-state={state}
      aria-busy={loading || undefined}
      className={cx(styles.card, linked && styles.linked, className)}
      {...props}
    >
      <div className={styles.label}>
        <span className={styles.name}>
          {asChild ? (
            <Slot className={styles.link}>{children}</Slot>
          ) : linked ? (
            <a href={href} className={styles.link}>
              {label}
            </a>
          ) : (
            label
          )}
        </span>
        {linked && <Arrow />}
      </div>

      <div className={styles.value}>
        {state === "missing" ? (
          <span className={styles.missing}>{labels.missing}</span>
        ) : loading ? (
          <>
            <span className={styles.hidden}>{labels.loading}</span>
            <Bar>00000</Bar>
          </>
        ) : typeof value === "number" ? (
          new Intl.NumberFormat(locale).format(value)
        ) : (
          value
        )}
      </div>

      {(hint || changed) && (
        <div className={styles.hint}>
          {changed && (
            <>
              <Change
                value={change}
                goodWhen={goodWhen}
                quiet={quiet}
                locale={locale}
              />{" "}
            </>
          )}
          {loading ? <Bar>{hint}</Bar> : hint}
        </div>
      )}

      {chart && (
        <div className={styles.chart}>
          {loading ? <Bar>{chart}</Bar> : chart}
        </div>
      )}
    </div>
  )
}
