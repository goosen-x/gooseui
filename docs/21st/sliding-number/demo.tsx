"use client"

import * as React from "react"
import { cn } from "@/lib/utils"
import { SlidingNumber } from "./sliding-number"

const PRICE = { monthly: 24, yearly: 19 } as const
type Billing = keyof typeof PRICE

const usd: Intl.NumberFormatOptions = {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 0,
}

const stepButton = cn(
  "flex size-10 cursor-pointer items-center justify-center rounded-lg border border-border bg-background text-lg text-foreground transition-colors",
  "hover:bg-muted active:bg-muted/70 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
  "disabled:cursor-not-allowed disabled:opacity-40",
)

export default function SlidingNumberDemo() {
  const [billing, setBilling] = React.useState<Billing>("yearly")
  const [seats, setSeats] = React.useState(12)

  const perSeat = PRICE[billing]
  const total = seats * perSeat * (billing === "yearly" ? 12 : 1)

  return (
    <div className="flex min-h-[480px] w-full items-center justify-center bg-background p-4 sm:p-8">
      <div className="flex w-full max-w-3xl flex-col gap-8 rounded-2xl border border-border bg-card p-6 shadow-sm sm:p-10">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h3 className="text-xl font-semibold text-foreground">Team plan</h3>
            <p className="text-sm text-muted-foreground">
              Everything in Pro, plus shared workspaces
            </p>
          </div>
          <div
            role="radiogroup"
            aria-label="Billing period"
            className="inline-flex rounded-lg border border-border bg-muted/60 p-1"
          >
            {(["monthly", "yearly"] as const).map((b) => (
              <button
                key={b}
                type="button"
                role="radio"
                aria-checked={billing === b}
                onClick={() => setBilling(b)}
                className={cn(
                  "cursor-pointer rounded-md px-3 py-1.5 text-sm font-medium capitalize transition-colors",
                  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
                  billing === b
                    ? "bg-background text-foreground shadow-sm"
                    : "text-muted-foreground hover:text-foreground",
                )}
              >
                {b}
              </button>
            ))}
          </div>
        </div>

        <div className="flex flex-col gap-2">
          <span className="text-sm text-muted-foreground">
            {billing === "yearly" ? "Billed yearly" : "Billed monthly"}
          </span>
          <div className="flex items-end gap-3">
            <SlidingNumber
              value={total}
              format={usd}
              locale="en-US"
              aria-live="polite"
              className="text-[clamp(3.5rem,13vw,10rem)] leading-none font-semibold tracking-tight text-foreground"
            />
            {billing === "yearly" && (
              <span className="mb-3 rounded-full bg-primary/15 px-2.5 py-1 text-xs font-medium text-primary">
                Save 20%
              </span>
            )}
          </div>
          <span className="flex items-center gap-1 text-sm text-muted-foreground">
            <SlidingNumber value={perSeat} format={usd} locale="en-US" />
            per seat / month
          </span>
        </div>

        <div className="flex items-center justify-between gap-4 rounded-xl bg-muted/50 p-4">
          <div className="flex flex-col">
            <span className="text-sm font-medium text-foreground">Seats</span>
            <span className="text-xs text-muted-foreground">1 to 99 members</span>
          </div>
          <div className="flex items-center gap-3">
            <button
              type="button"
              aria-label="Remove a seat"
              disabled={seats <= 1}
              onClick={() => setSeats((s) => Math.max(1, s - 1))}
              className={stepButton}
            >
              −
            </button>
            <SlidingNumber
              value={seats}
              padStart={2}
              className="w-12 justify-center text-2xl font-semibold text-foreground"
            />
            <button
              type="button"
              aria-label="Add a seat"
              disabled={seats >= 99}
              onClick={() => setSeats((s) => Math.min(99, s + 1))}
              className={stepButton}
            >
              +
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
