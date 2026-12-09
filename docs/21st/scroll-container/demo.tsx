"use client"

import { ScrollContainer } from "./scroll-container"

const activity = [
  { name: "Maya Chen", action: "merged pull request #482", target: "Billing redesign", time: "2m" },
  { name: "Leo Park", action: "commented on", target: "Onboarding flow v3", time: "8m" },
  { name: "Aisha Khan", action: "deployed", target: "api@2.14.0 to production", time: "15m" },
  { name: "Tom Becker", action: "opened issue", target: "Safari scroll jitter", time: "32m" },
  { name: "Sofia Rossi", action: "approved", target: "Dark mode tokens", time: "1h" },
  { name: "Noah Kim", action: "pushed 6 commits to", target: "feat/search", time: "1h" },
  { name: "Maya Chen", action: "closed issue", target: "Broken focus ring in dialogs", time: "2h" },
  { name: "Leo Park", action: "created branch", target: "fix/date-picker", time: "3h" },
  { name: "Aisha Khan", action: "rotated secret", target: "STRIPE_WEBHOOK_KEY", time: "4h" },
  { name: "Tom Becker", action: "reviewed", target: "Table virtualization", time: "5h" },
  { name: "Sofia Rossi", action: "published", target: "Design system 1.8", time: "6h" },
  { name: "Noah Kim", action: "invited", target: "two new members", time: "8h" },
]

const releases = [
  {
    version: "v2.14.0",
    date: "Dec 8",
    notes: [
      "Command palette opens with ⌘K from anywhere",
      "Faster cold start for the dashboard, down to 380 ms",
      "New empty states for projects and reports",
    ],
  },
  {
    version: "v2.13.2",
    date: "Dec 1",
    notes: [
      "Fixed scroll position reset after closing a modal",
      "Keyboard focus returns to the trigger button",
    ],
  },
  {
    version: "v2.13.0",
    date: "Nov 24",
    notes: [
      "Team roles: viewer, editor and admin",
      "CSV export for every table",
      "Audit log keeps 90 days of history",
    ],
  },
  {
    version: "v2.12.0",
    date: "Nov 12",
    notes: [
      "Dark theme follows the system setting",
      "Inline editing for project names",
    ],
  },
  {
    version: "v2.11.0",
    date: "Oct 30",
    notes: ["Webhooks with retries and signed payloads", "Usage charts per member"],
  },
]

const initials = (name: string) =>
  name
    .split(" ")
    .map((part) => part[0])
    .join("")

export default function ScrollContainerDemo() {
  return (
    <div className="flex min-h-[480px] w-full items-center justify-center bg-background p-4 sm:p-8">
      <div className="grid w-full max-w-4xl gap-4 md:grid-cols-2">
        <section className="flex flex-col overflow-hidden rounded-xl border border-border bg-card text-card-foreground shadow-sm">
          <header className="flex items-center justify-between border-b border-border px-4 py-3">
            <h3 className="text-sm font-semibold">Team activity</h3>
            <span className="rounded-full bg-muted px-2 py-0.5 text-xs text-muted-foreground">
              default · fade edges
            </span>
          </header>
          <ScrollContainer height="min(440px, calc(100svh - 9rem))" fadeEdges label="Team activity">
            <ul className="divide-y divide-border">
              {activity.map((item, i) => (
                <li
                  key={i}
                  className="flex cursor-pointer items-start gap-3 px-4 py-3 transition-colors hover:bg-muted/60"
                >
                  <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-primary/10 text-xs font-semibold text-primary">
                    {initials(item.name)}
                  </span>
                  <p className="min-w-0 flex-1 text-sm leading-snug">
                    <span className="font-medium text-foreground">{item.name}</span>{" "}
                    <span className="text-muted-foreground">{item.action}</span>{" "}
                    <span className="font-medium text-foreground">{item.target}</span>
                  </p>
                  <time className="shrink-0 text-xs text-muted-foreground">{item.time}</time>
                </li>
              ))}
            </ul>
          </ScrollContainer>
        </section>

        <section className="flex flex-col overflow-hidden rounded-xl border border-border bg-card text-card-foreground shadow-sm">
          <header className="flex items-center justify-between border-b border-border px-4 py-3">
            <h3 className="text-sm font-semibold">Release notes</h3>
            <span className="rounded-full bg-primary/10 px-2 py-0.5 text-xs text-primary">
              primary · stable gutter
            </span>
          </header>
          <ScrollContainer
            height="min(440px, calc(100svh - 9rem))"
            variant="primary"
            forceVisible
            fadeEdges={24}
            label="Release notes"
          >
            <ol className="space-y-5 px-4 py-4">
              {releases.map((release) => (
                <li key={release.version} className="relative border-l-2 border-primary/30 pl-4">
                  <span className="absolute -left-[5px] top-1.5 size-2 rounded-full bg-primary" />
                  <div className="flex items-baseline gap-2">
                    <span className="font-mono text-sm font-semibold text-foreground">
                      {release.version}
                    </span>
                    <span className="text-xs text-muted-foreground">{release.date}</span>
                  </div>
                  <ul className="mt-2 space-y-1.5 text-sm text-muted-foreground">
                    {release.notes.map((note) => (
                      <li key={note} className="leading-snug">
                        {note}
                      </li>
                    ))}
                  </ul>
                </li>
              ))}
            </ol>
          </ScrollContainer>
        </section>
      </div>
    </div>
  )
}
