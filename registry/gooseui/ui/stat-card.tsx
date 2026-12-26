import type * as React from "react"
import { Slot } from "@/lib/slot"
import { cn } from "@/lib/utils"

/**
 * One number in large type: what it is, how it changed and, if you like, a small
 * chart. Server component, no JavaScript.
 *
 * With `href` or `asChild` the link of the label covers the card, so nothing else
 * in it can be clicked. Only a chart that takes focus lies above the link and
 * keeps its own hover, taps and arrow keys.
 */

/** React draws nothing for these */
const blank = (node: React.ReactNode) =>
  node == null || node === "" || typeof node === "boolean"

/** Screen readers often skip a hyphen and always read a minus */
const minus = (text: string) => text.replace("-", "−")

function Arrow({ className }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={cn("size-4 shrink-0", className)}
    >
      <path d="M5 12h14M13 6l6 6-6 6" />
    </svg>
  )
}

/** A number or a ready text of one, such as "$1,284.00" or "52 min" */
const NUMBER = /^\p{L}{0,3}[^\p{L}]*\d[^\p{L}]*\p{L}{0,3}\.?$/u

/** A number that breaks between its digits is read wrong, so a long one gets smaller in a narrow card */
function Figure({ children }: { children: string }) {
  return (
    // A container has no width of its own: 8rem hold a card that is as wide as its text
    <span className="@container block [contain-intrinsic-inline-size:8rem]">
      <bdi
        className="[font-size:min(1em,calc(100cqi/(var(--signs)*0.62)))] whitespace-nowrap"
        style={{ "--signs": children.length } as React.CSSProperties}
      >
        {children}
      </bdi>
    </span>
  )
}

type ChangeProps = {
  /** Percent. A ready text such as "+3 orders" shows its direction by the first character */
  value: number | string
  goodWhen: "up" | "down" | "none"
  quiet: number
  locale: string
}

/** From zero a change is Infinity or NaN percent, and a lone dash means that there is none */
const tells = (change: number | string | undefined) =>
  typeof change === "string"
    ? /[\p{L}\p{N}]/u.test(change)
    : Number.isFinite(change)

/** The arrow and the sign say where the number went, colour only adds good or bad */
function Change({ value, goodWhen, quiet, locale }: ChangeProps) {
  let text = String(value)
  // Before the sign Intl may put an invisible mark of a right to left language
  const sign = /^[\s\u200e\u200f\u061c]*([+\-−–])/.exec(text)?.[1]
  let step = sign === "+" ? 1 : sign ? -1 : 0
  let loud = step !== 0
  if (typeof value === "number") {
    // Round first, so that the text, the arrow and the colour agree
    const digits = Math.abs(value) < 10 ? 1 : 0
    const percent = Number(value.toFixed(digits))
    step = Math.sign(percent)
    loud = Math.abs(percent) >= quiet && step !== 0
    text = minus(
      new Intl.NumberFormat(locale, {
        style: "percent",
        signDisplay: "exceptZero",
        maximumFractionDigits: digits,
      }).format(percent / 100),
    )
  }
  const good = step === (goodWhen === "up" ? 1 : -1)
  return (
    <span
      className={cn(
        "-ms-0.5 me-0.5 inline-flex max-w-full items-baseline gap-0.5 font-medium",
        loud &&
          goodWhen !== "none" &&
          (good ? "text-success" : "text-destructive"),
      )}
    >
      <Arrow
        className={cn(
          "self-center",
          step > 0 && "-rotate-45",
          step < 0 && "rotate-45",
        )}
      />
      {/* Keeps the sign before the number on a right to left page */}
      <bdi className="min-w-0">{text}</bdi>
    </span>
  )
}

/** A grey bar as large as the text or the chart inside, so the card keeps its height */
function Bar({ className, children }: React.ComponentProps<"div">) {
  return (
    <div
      className={cn(
        "w-fit animate-pulse rounded-md bg-muted motion-reduce:animate-none",
        className,
      )}
    >
      <div className="invisible">{children}</div>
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

export type StatCardProps = Omit<
  React.ComponentProps<"div">,
  "title" | "children"
> & {
  /** Numbers are formatted for the locale, anything else is shown as is. null is a missing number */
  value?: React.ReactNode
  /** What the change is compared with, or why there is no number */
  description?: React.ReactNode
  /**
   * Percent, or a ready text such as "+3 orders". Pass the old one or any other
   * while the card loads: it holds the place of the new one
   */
  change?: number | string
  /** Which way is good. "none" keeps the change grey */
  goodWhen?: "up" | "down" | "none"
  /** Changes below this many percent stay grey: small steps are noise */
  quiet?: number
  /** BCP 47 locale for Intl.NumberFormat */
  locale?: string
  /** Place for a small chart */
  chart?: React.ReactNode
  /** Without a value a ready card says by itself that there is no data */
  state?: "ready" | "loading" | "missing"
  labels?: Partial<StatCardLabels>
} & (
    | {
        /** What the number is */
        label: React.ReactNode
        /** Makes the card a link to the place the number comes from */
        href?: string
        asChild?: false
        children?: never
      }
    | {
        /** The child is your own link, such as Link of your framework, with the label inside */
        asChild: true
        children: React.ReactElement
        label?: never
        href?: never
      }
  )

export function StatCard({
  label,
  value,
  description,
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
  const absent =
    blank(value) || (typeof value === "number" && !Number.isFinite(value))
  const state = stateProp === "ready" && absent ? "missing" : stateProp
  const loading = state === "loading"
  const changed = change !== undefined && state !== "missing" && tells(change)
  const about = (
    <>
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
      {description}
    </>
  )
  // The link covers the whole card with its border and draws the focus ring
  const link =
    "cursor-pointer outline-none after:absolute after:-inset-px after:z-1 after:rounded-xl focus-visible:after:border focus-visible:after:border-ring focus-visible:after:ring-[3px] focus-visible:after:ring-ring/50"
  return (
    <div
      data-slot="stat-card"
      data-state={state}
      aria-busy={loading || undefined}
      className={cn(
        "group/stat relative isolate flex min-w-0 flex-col gap-1 rounded-xl border bg-card p-4 text-card-foreground shadow-sm",
        linked &&
          "transition-colors hover:bg-[color-mix(in_oklab,var(--accent)_50%,var(--card))] motion-reduce:transition-none",
        state === "missing" && "border-dashed shadow-none",
        className,
      )}
      {...props}
    >
      <div className="flex items-start justify-between gap-2 text-sm text-muted-foreground">
        <span className="min-w-0 wrap-anywhere">
          {asChild ? (
            <Slot className={link}>{children}</Slot>
          ) : linked ? (
            <a href={href} className={link}>
              {label}
            </a>
          ) : (
            label
          )}
        </span>
        {linked && (
          <Arrow className="mt-0.5 transition-transform group-hover/stat:translate-x-0.5 motion-reduce:transition-none rtl:-scale-x-100 rtl:group-hover/stat:-translate-x-0.5" />
        )}
      </div>

      <div className="text-3xl font-semibold tracking-tight wrap-anywhere">
        {state === "missing" ? (
          // Small and grey in a line of the same height: nobody takes it for a zero
          <span className="text-base font-normal tracking-normal text-muted-foreground">
            {labels.missing}
          </span>
        ) : loading ? (
          <>
            <span className="sr-only">{labels.loading}</span>
            <Bar>00000</Bar>
          </>
        ) : typeof value === "number" ? (
          <Figure>{minus(new Intl.NumberFormat(locale).format(value))}</Figure>
        ) : typeof value === "string" && NUMBER.test(value) ? (
          <Figure>{value}</Figure>
        ) : (
          value
        )}
      </div>

      {(changed || !blank(description)) && (
        <div className="text-sm text-muted-foreground wrap-anywhere">
          {loading ? <Bar>{about}</Bar> : about}
        </div>
      )}

      {!blank(chart) && chart !== 0 && (
        <div
          className={cn(
            "mt-auto pt-2",
            linked &&
              "pointer-events-none relative z-2 [&_:is(a,button,[tabindex])]:pointer-events-auto",
          )}
        >
          {loading ? <Bar className="w-full">{chart}</Bar> : chart}
        </div>
      )}
    </div>
  )
}
