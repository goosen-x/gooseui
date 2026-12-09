"use client"

import * as React from "react"
import { BookOpen, Code2, Gauge, Rocket, ShieldCheck, Sparkles } from "lucide-react"
import { ScrollSpy, type ScrollSpyItem } from "./scroll-spy"

const sections: (ScrollSpyItem & { body: string[] })[] = [
  {
    id: "spy-overview",
    label: "Overview",
    icon: <BookOpen />,
    body: [
      "Relay is a small runtime for background jobs. You describe a job once, and it runs on a schedule, on a webhook or from your code, with retries and logs built in.",
      "This guide walks through the setup, the first job and the knobs you will reach for in production.",
    ],
  },
  {
    id: "spy-install",
    label: "Installation",
    icon: <Rocket />,
    body: [
      "Add the package and the CLI to your project, then run the init command. It creates a relay.config.ts file and a jobs folder next to your source code.",
      "The CLI checks your Node version and asks for the region closest to your database.",
    ],
  },
  {
    id: "spy-first-job",
    label: "Your first job",
    icon: <Code2 />,
    body: [
      "A job is a typed function with a name. Export it from the jobs folder and Relay picks it up on the next deploy.",
      "Call trigger() with a payload to run it right away, or add a cron expression to run it every morning at nine.",
    ],
  },
  {
    id: "spy-performance",
    label: "Performance",
    icon: <Gauge />,
    body: [
      "Jobs start in under 50 ms on a warm worker. Batching groups up to a thousand events into one run, which keeps the bill flat during traffic spikes.",
      "Concurrency limits apply per job and per tenant, so one noisy customer cannot block the others.",
    ],
  },
  {
    id: "spy-security",
    label: "Security",
    icon: <ShieldCheck />,
    body: [
      "Secrets are encrypted at rest and injected only into the runs that need them. Every webhook payload is signed, and the SDK verifies the signature for you.",
      "Audit logs keep a record of who changed a job and when, for ninety days.",
    ],
  },
  {
    id: "spy-whats-next",
    label: "What's next",
    icon: <Sparkles />,
    body: [
      "Connect your error tracker, set up alerts for failed runs and invite your team. The dashboard shows every run with its input, output and timing.",
      "Questions? The community forum answers most of them within a day.",
    ],
  },
]

export default function ScrollSpyDemo() {
  const scrollRef = React.useRef<HTMLDivElement>(null)

  return (
    <div className="flex min-h-[480px] w-full items-center justify-center bg-background p-4 sm:p-8">
      <div className="relative h-[min(640px,calc(100svh-4rem))] min-h-[440px] w-full max-w-4xl overflow-hidden rounded-2xl border border-border bg-card text-card-foreground shadow-sm">
        <div ref={scrollRef} className="h-full overflow-y-auto">
          <article className="mx-auto max-w-2xl py-10 pl-20 pr-6 sm:pl-24 sm:pr-10">
            <p className="text-xs font-medium uppercase tracking-widest text-primary">
              Docs · Getting started
            </p>
            <h1 className="mt-2 text-3xl font-semibold tracking-tight text-foreground">
              Background jobs with Relay
            </h1>
            <p className="mt-3 text-muted-foreground">
              Hover the rail on the left to see every section, click one to jump there.
            </p>
            {sections.map((section) => (
              <section
                key={section.id}
                id={section.id}
                className="scroll-mt-6 pt-10 outline-none"
              >
                <h2 className="text-xl font-semibold text-foreground">
                  {section.label}
                </h2>
                {section.body.map((paragraph) => (
                  <p
                    key={paragraph}
                    className="mt-3 leading-relaxed text-muted-foreground"
                  >
                    {paragraph}
                  </p>
                ))}
              </section>
            ))}
            <div className="h-40" />
          </article>
        </div>

        <ScrollSpy
          items={sections}
          root={scrollRef}
          fixed={false}
          showAfter={0}
          offset={96}
          showProgress
        />
      </div>
    </div>
  )
}
