"use client"

import * as React from "react"
import { Rating } from "./rating"

const WORDS = ["Terrible", "Poor", "Okay", "Great", "Excellent"]

export default function RatingDemo() {
  const [value, setValue] = React.useState<number | null>(4)
  const [sent, setSent] = React.useState(false)

  return (
    <div className="flex min-h-[480px] w-full items-center justify-center bg-background p-4 sm:p-8">
      <form
        className="flex w-full max-w-3xl flex-col gap-6 rounded-2xl border border-border bg-card p-6 shadow-sm sm:p-10"
        onSubmit={(e) => {
          e.preventDefault()
          setSent(true)
        }}
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <h3 className="text-xl font-semibold text-foreground">
              How was your stay?
            </h3>
            <p className="text-sm text-muted-foreground">
              Aurora Loft, Lisbon · 3 nights
            </p>
          </div>
          <div className="flex flex-col items-end gap-1">
            <div className="flex items-center gap-1.5">
              <span className="text-sm font-semibold text-foreground tabular-nums">
                4.7
              </span>
              <Rating readOnly value={4.7} size="sm" />
            </div>
            <span className="text-xs text-muted-foreground">1,284 reviews</span>
          </div>
        </div>

        <div className="flex flex-col items-center gap-3 rounded-xl bg-muted/50 py-12">
          <Rating
            allowClear
            size="xl"
            value={value}
            onValueChange={(v) => {
              setValue(v)
              setSent(false)
            }}
            labels={{ group: "Rate your stay" }}
          />
          <p
            aria-live="polite"
            className="h-6 text-base font-medium text-muted-foreground"
          >
            {value ? WORDS[value - 1] : "Tap a star to rate"}
          </p>
        </div>

        <textarea
          rows={3}
          placeholder="What made it memorable? (optional)"
          className="w-full resize-none rounded-lg border border-input bg-background px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
        />

        <div className="flex items-center justify-between gap-4">
          <span className="text-sm text-muted-foreground" aria-live="polite">
            {sent ? "Thanks for your feedback!" : "Click the star again to clear"}
          </span>
          <button
            type="submit"
            disabled={!value}
            className="cursor-pointer rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-opacity hover:opacity-90 active:opacity-80 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:opacity-50"
          >
            Submit review
          </button>
        </div>
      </form>
    </div>
  )
}
