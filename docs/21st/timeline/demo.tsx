"use client"

import * as React from "react"
import {
  Timeline,
  TimelineConnector,
  TimelineContent,
  TimelineDescription,
  TimelineItem,
  TimelineMarker,
  TimelineTime,
  TimelineTitle,
} from "./timeline"

const steps = [
  {
    title: "Order placed",
    description: "Payment confirmed, receipt sent to your email.",
    time: "Dec 9, 09:14",
    dateTime: "2026-12-09T09:14",
  },
  {
    title: "Packed at the warehouse",
    description: "2 items checked and sealed in Rotterdam.",
    time: "Dec 9, 16:40",
    dateTime: "2026-12-09T16:40",
  },
  {
    title: "In transit",
    description: "Handed to the courier, tracking NL 4821 77 30.",
    time: "Dec 10, 08:05",
    dateTime: "2026-12-10T08:05",
  },
  {
    title: "Out for delivery",
    description: "The courier will call 30 minutes before arrival.",
    time: "Expected Dec 11",
    dateTime: "2026-12-11",
  },
  {
    title: "Delivered",
    description: "Leave a review and get 10% off the next order.",
    time: "Expected Dec 11",
    dateTime: "2026-12-11",
  },
]

export default function TimelineDemo() {
  const [step, setStep] = React.useState({ active: 2, from: 2 })
  const go = (next: number) =>
    setStep((s) => ({
      from: s.active,
      active: Math.min(Math.max(next, 0), steps.length),
    }))
  const done = step.active >= steps.length

  return (
    <div className="flex min-h-[480px] w-full items-center justify-center bg-background p-4 sm:p-10">
      <section className="w-full max-w-xl rounded-2xl border border-border bg-card p-6 text-card-foreground shadow-sm sm:p-8">
        <header className="mb-7 flex flex-wrap items-start justify-between gap-3">
          <div>
            <p className="text-sm text-muted-foreground">Order #48213</p>
            <h2 className="mt-1 text-xl font-semibold tracking-tight">
              {done ? "Delivered" : steps[step.active].title}
            </h2>
          </div>
          <span className="rounded-full bg-primary/10 px-3 py-1 text-xs font-medium tabular-nums text-primary">
            {Math.min(step.active, steps.length)} of {steps.length} done
          </span>
        </header>

        <Timeline
          activeIndex={step.active}
          fromIndex={step.from}
          aria-label="Order progress"
          className="[--timeline-marker:1.75rem]"
        >
          {steps.map((s) => (
            <TimelineItem key={s.title}>
              <TimelineMarker />
              <TimelineConnector />
              <TimelineContent>
                <div className="flex flex-wrap items-baseline justify-between gap-x-4">
                  <TimelineTitle className="text-base">{s.title}</TimelineTitle>
                  <TimelineTime dateTime={s.dateTime}>{s.time}</TimelineTime>
                </div>
                <TimelineDescription>{s.description}</TimelineDescription>
              </TimelineContent>
            </TimelineItem>
          ))}
        </Timeline>

        <footer className="mt-8 flex items-center justify-between gap-3 border-t border-border pt-5">
          <button
            type="button"
            onClick={() => go(step.active - 1)}
            disabled={step.active === 0}
            className="h-9 cursor-pointer rounded-md border border-border bg-background px-4 text-sm font-medium transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50"
          >
            Step back
          </button>
          <button
            type="button"
            onClick={() => go(done ? 0 : step.active + 1)}
            className="h-9 cursor-pointer rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background active:scale-[0.98]"
          >
            {done ? "Start over" : "Next update"}
          </button>
        </footer>
      </section>
    </div>
  )
}
