import { ChevronLeft, Flame, X } from "lucide-react"
import type * as React from "react"
import { cn } from "@/lib/utils"
import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerTitle,
  DrawerTrigger,
} from "@/registry/gooseui/ui/drawer"

/* -------------------------------------------------------------------------- */
/* Types and default data. Replace the data through props in your app.        */
/* -------------------------------------------------------------------------- */

export interface HeaderGameLinkProps {
  href: string
  className?: string
  children: React.ReactNode
  "aria-label"?: string
}

export interface HeaderGameWay {
  /** What the player does, e.g. a game name */
  label: string
  /** Reward as text, e.g. "10" or "5-15" */
  reward: string
}

export interface HeaderGameHistoryItem {
  id: string
  label: string
  /** Positive for earned coins, negative for spent ones */
  amount: number
  /** Short time text, e.g. "Today" */
  time?: string
}

export interface HeaderGameLabels {
  home: string
  streak: string
  coins: string
  openCoins: string
  balance: string
  description: string
  earnedToday: string
  of: string
  /** `{n}` is replaced with the coins left for today */
  leftToday: string
  capReached: string
  howToEarn: string
  history: string
  close: string
}

export interface HeaderGameProps {
  /** Replace the example controls, including the mobile menu. */
  actions?: React.ReactNode
  /** Wordmark next to the mark */
  brand?: string
  /** Replaces the default mascot mark */
  logo?: React.ReactNode
  homeHref?: string
  /** Round back button before the logo, e.g. inside a game. `null` hides it */
  back?: { href: string; label: string } | null
  /** Days in a row */
  streak?: number
  /** Hide the streak pill but keep its place, so the row does not jump */
  hideStreak?: boolean
  coins?: number
  earnedToday?: number
  dailyCap?: number
  /** "How to earn" rows in the drawer */
  ways?: HeaderGameWay[]
  /** Recent coin history in the drawer */
  history?: HeaderGameHistoryItem[]
  /** Button at the bottom of the drawer, e.g. a shop of characters */
  cta?: { href: string; label: string } | null
  labels?: Partial<HeaderGameLabels>
  /** Accent for the coin, the mascot beak and the progress bar. Defaults to --primary */
  accentColor?: string
  /** Text colour on the accent (the drawer button). Defaults to --primary-foreground */
  accentForeground?: string
  /** Flame colour. Defaults to --destructive */
  streakColor?: string
  className?: string
  /** Render links with your router's link component */
  renderLink?: (props: HeaderGameLinkProps) => React.ReactNode
}

const DEFAULT_LABELS: HeaderGameLabels = {
  home: "Home",
  streak: "Day streak",
  coins: "Coins",
  openCoins: "Show details",
  balance: "Your balance",
  description:
    "Coins are earned for finished games. They never expire and can be spent on new characters.",
  earnedToday: "Earned today",
  of: "of",
  leftToday: "You can earn {n} more today",
  capReached: "That's all for today, new coins tomorrow",
  howToEarn: "Coins per win",
  history: "Recent activity",
  close: "Close",
}

const DEFAULT_WAYS: HeaderGameWay[] = [
  { label: "Riddle of the day", reward: "10" },
  { label: "Riddles from the archive", reward: "5" },
  { label: "Word builder", reward: "5" },
  { label: "Word chain", reward: "5-15" },
  { label: "Times tables", reward: "3" },
]

const DEFAULT_HISTORY: HeaderGameHistoryItem[] = [
  { id: "h1", label: "Riddle of the day", amount: 10, time: "Today" },
  { id: "h2", label: "Word chain, hard", amount: 15, time: "Today" },
  { id: "h3", label: "New character: Fox", amount: -50, time: "Yesterday" },
]

const defaultRenderLink = ({ children, ...props }: HeaderGameLinkProps) => (
  <a {...props}>{children}</a>
)

const focusRing =
  "outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50"

// Chunky rounded pill, as on the game screens
const pill =
  "inline-flex h-9 shrink-0 items-center gap-1.5 rounded-full border-2 border-border bg-muted px-3 text-[1.0625rem] leading-none font-black tabular-nums text-foreground max-[23.5rem]:px-2"

/* -------------------------------------------------------------------------- */
/* Small drawings                                                             */
/* -------------------------------------------------------------------------- */

/** Owl mascot drawn with theme tokens, the beak takes the accent */
function MascotMark({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 36 36"
      aria-hidden="true"
      className={cn("size-9 shrink-0", className)}
    >
      <path
        d="M5 12 7.5 3.5 14 8h8l6.5-4.5L31 12v10.5a13 13 0 0 1-26 0z"
        strokeWidth="2"
        strokeLinejoin="round"
        className="fill-foreground stroke-foreground"
      />
      <circle cx="12.4" cy="17" r="5.4" className="fill-background" />
      <circle cx="23.6" cy="17" r="5.4" className="fill-background" />
      <circle cx="13.3" cy="17.6" r="2.5" className="fill-foreground" />
      <circle cx="22.7" cy="17.6" r="2.5" className="fill-foreground" />
      <path
        d="M15.2 23h5.6L18 27.6z"
        strokeWidth="1.2"
        strokeLinejoin="round"
        style={{ fill: "var(--header-accent)", stroke: "var(--header-accent)" }}
      />
    </svg>
  )
}

// Rim and shine are mixed from the accent, so any accent colour looks like a coin
const COIN_RIM = "color-mix(in oklab, var(--header-accent) 70%, black)"
const COIN_SHINE = "color-mix(in oklab, var(--header-accent) 45%, white)"

function Coin({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 20 20"
      aria-hidden="true"
      className={cn("size-[1.125em] shrink-0", className)}
    >
      <circle cx="10" cy="10" r="9.5" style={{ fill: COIN_RIM }} />
      <circle
        cx="10"
        cy="9.3"
        r="8.6"
        style={{ fill: "var(--header-accent)" }}
      />
      <circle
        cx="10"
        cy="9.3"
        r="5.6"
        fill="none"
        strokeWidth="1.4"
        style={{ stroke: COIN_RIM, opacity: 0.45 }}
      />
      <path
        d="M6.6 7.4a4.2 4.2 0 0 1 3.4-2.3"
        fill="none"
        strokeWidth="1.6"
        strokeLinecap="round"
        style={{ stroke: COIN_SHINE }}
      />
    </svg>
  )
}

/* -------------------------------------------------------------------------- */
/* Component                                                                  */
/* -------------------------------------------------------------------------- */

/**
 * Playful game header: mascot logo, optional back button, a streak pill and a
 * coin pill that opens a bottom drawer with the balance, today's progress,
 * ways to earn and recent history.
 *
 * Server component. The drawer is GooseUI Drawer on a native `<dialog>`
 * (Invoker Commands), so the header ships no JavaScript of its own.
 */
export function HeaderGame({
  actions,
  brand = "hoot arcade",
  logo,
  homeHref = "/",
  back = { href: "#games", label: "Back to games" },
  streak = 7,
  hideStreak = false,
  coins = 120,
  earnedToday = 40,
  dailyCap = 100,
  ways = DEFAULT_WAYS,
  history = DEFAULT_HISTORY,
  cta = { href: "#characters", label: "Characters" },
  labels: labelsProp,
  accentColor,
  accentForeground,
  streakColor,
  className,
  renderLink = defaultRenderLink,
}: HeaderGameProps) {
  const labels = { ...DEFAULT_LABELS, ...labelsProp }
  const left = Math.max(0, dailyCap - earnedToday)
  const progress =
    dailyCap > 0 ? Math.min(100, (earnedToday / dailyCap) * 100) : 0

  const style = {
    "--header-accent": accentColor ?? "var(--primary)",
    "--header-accent-foreground":
      accentForeground ?? "var(--primary-foreground)",
    "--header-streak": streakColor ?? "var(--destructive)",
  } as React.CSSProperties

  return (
    <header
      style={style}
      className={cn("w-full bg-background text-foreground", className)}
    >
      <div className="mx-auto flex max-w-4xl items-center justify-between gap-3 px-4 py-3">
        <div className="flex min-w-0 items-center gap-2">
          {back &&
            renderLink({
              href: back.href,
              "aria-label": back.label,
              className: cn(
                "inline-flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-full border-2 border-b-4 border-border bg-card text-foreground transition-[border-width,translate] hover:bg-muted active:translate-y-px active:border-b-[3px] motion-reduce:transition-none",
                focusRing,
              ),
              children: (
                <ChevronLeft
                  aria-hidden="true"
                  strokeWidth={3.2}
                  className="-ml-0.5 size-6"
                />
              ),
            })}
          {renderLink({
            href: homeHref,
            className: cn(
              "inline-flex min-h-11 min-w-0 cursor-pointer items-center gap-2 rounded-xl",
              focusRing,
            ),
            children: (
              <>
                <span className="sr-only">{labels.home}</span>
                {logo ?? <MascotMark />}
                <span
                  className={cn(
                    "truncate text-[1.1875rem] font-extrabold tracking-[-0.015em] text-foreground [font-family:ui-rounded,system-ui,sans-serif]",
                    // The wordmark makes room for the pills on narrow screens
                    !actions &&
                      (back ? "max-[27rem]:hidden" : "max-[23.5rem]:hidden"),
                  )}
                >
                  {brand}
                </span>
              </>
            ),
          })}
        </div>

        {actions ?? (
          <div className="flex shrink-0 items-center gap-1.5">
            <span
              className={cn(pill, hideStreak && "invisible")}
              aria-hidden={hideStreak || undefined}
            >
              <Flame
                aria-hidden="true"
                className="size-[1.125em] fill-[var(--header-streak)] text-[var(--header-streak)]"
              />
              <span className="sr-only">{labels.streak}:</span>
              {streak}
            </span>

            <Drawer>
              <DrawerTrigger
                aria-label={`${labels.coins}: ${coins}. ${labels.openCoins}`}
                className={cn(
                  pill,
                  "cursor-pointer transition-colors hover:bg-card active:translate-y-px motion-reduce:transition-none",
                  focusRing,
                )}
              >
                <Coin />
                {coins}
              </DrawerTrigger>
              <DrawerContent className="sm:mx-auto sm:max-w-md sm:rounded-t-3xl">
                <DrawerClose
                  aria-label={labels.close}
                  className={cn(
                    "absolute top-3 right-3 inline-flex size-9 cursor-pointer items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-muted hover:text-foreground",
                    focusRing,
                  )}
                >
                  <X aria-hidden="true" className="size-5" />
                </DrawerClose>

                <div className="flex flex-col gap-4 px-5 pt-1 pb-6">
                  <div className="flex flex-col items-center gap-2 text-center">
                    <DrawerTitle className="flex items-center gap-2 text-4xl font-black tabular-nums">
                      <span className="sr-only">{labels.balance}:</span>
                      <Coin />
                      {coins}
                    </DrawerTitle>
                    <DrawerDescription className="max-w-xs text-balance">
                      {labels.description}
                    </DrawerDescription>
                  </div>

                  <div className="flex flex-col gap-2 rounded-2xl border-2 border-border bg-muted/50 p-4">
                    <div className="flex items-center justify-between gap-3 text-sm">
                      <span className="text-muted-foreground">
                        {labels.earnedToday}
                      </span>
                      <b className="font-black tabular-nums">
                        {earnedToday} {labels.of} {dailyCap}
                      </b>
                    </div>
                    <div
                      role="progressbar"
                      aria-label={labels.earnedToday}
                      aria-valuemin={0}
                      aria-valuemax={dailyCap}
                      aria-valuenow={earnedToday}
                      className="h-3 overflow-hidden rounded-full bg-background"
                    >
                      <div
                        className="h-full rounded-full bg-[var(--header-accent)]"
                        style={{ width: `${progress}%` }}
                      />
                    </div>
                    <p className="text-xs text-muted-foreground">
                      {left > 0
                        ? labels.leftToday.replace("{n}", String(left))
                        : labels.capReached}
                    </p>
                  </div>

                  {ways.length > 0 && (
                    <section className="flex flex-col gap-1">
                      <h3 className="text-xs font-bold tracking-wide text-muted-foreground uppercase">
                        {labels.howToEarn}
                      </h3>
                      <ul className="divide-y divide-border">
                        {ways.map((way) => (
                          <li
                            key={way.label}
                            className="flex items-center justify-between gap-3 py-1.5 text-sm"
                          >
                            <span>{way.label}</span>
                            <b className="inline-flex shrink-0 items-center gap-1 font-black tabular-nums">
                              +{way.reward}
                              <Coin />
                            </b>
                          </li>
                        ))}
                      </ul>
                    </section>
                  )}

                  {history.length > 0 && (
                    <section className="flex flex-col gap-1">
                      <h3 className="text-xs font-bold tracking-wide text-muted-foreground uppercase">
                        {labels.history}
                      </h3>
                      <ul className="divide-y divide-border">
                        {history.map((item) => (
                          <li
                            key={item.id}
                            className="flex items-center justify-between gap-3 py-1.5 text-sm"
                          >
                            <span className="flex min-w-0 flex-col">
                              <span className="truncate">{item.label}</span>
                              {item.time && (
                                <span className="text-xs text-muted-foreground">
                                  {item.time}
                                </span>
                              )}
                            </span>
                            <b
                              className={cn(
                                "shrink-0 font-black tabular-nums",
                                item.amount < 0 && "text-muted-foreground",
                              )}
                            >
                              {item.amount > 0
                                ? `+${item.amount}`
                                : item.amount}
                            </b>
                          </li>
                        ))}
                      </ul>
                    </section>
                  )}

                  {cta &&
                    renderLink({
                      href: cta.href,
                      className: cn(
                        "inline-flex h-12 w-full cursor-pointer items-center justify-center rounded-2xl border-b-4 border-[color-mix(in_oklab,var(--header-accent)_72%,black)] bg-[var(--header-accent)] text-base font-black text-[var(--header-accent-foreground)] transition-[filter,translate] hover:brightness-105 active:translate-y-px motion-reduce:transition-none",
                        focusRing,
                      ),
                      children: cta.label,
                    })}
                </div>
              </DrawerContent>
            </Drawer>
          </div>
        )}
      </div>
    </header>
  )
}
