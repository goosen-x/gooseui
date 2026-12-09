"use client"

import * as React from "react"
import { cn } from "@/lib/utils"
import { DashedLine } from "./dashed-line"

type Status = "done" | "running" | "queued"

const STEPS: {
  id: string
  name: string
  status: Status
  icon: React.ReactNode
  log: { time: string; text: string }[]
}[] = [
  {
    id: "commit",
    name: "Commit",
    status: "done",
    icon: <path d="M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8ZM3 12h5m8 0h5" />,
    log: [
      { time: "14:02", text: "Merged PR 418 into main" },
      { time: "14:02", text: "Signed by release bot" },
      { time: "14:02", text: "Pipeline triggered" },
    ],
  },
  {
    id: "build",
    name: "Build",
    status: "done",
    icon: <path d="m14 7 3 3M5 19l9-9m-2-6 8 8-3 3-8-8z" />,
    log: [
      { time: "14:03", text: "Installed 812 packages" },
      { time: "14:05", text: "Compiled 214 routes in 41s" },
      { time: "14:05", text: "Bundle 182 kB gzip, -4 kB" },
    ],
  },
  {
    id: "deploy",
    name: "Deploy",
    status: "running",
    icon: <path d="M12 3v12m0 0-4-4m4 4 4-4M5 21h14" />,
    log: [
      { time: "14:06", text: "Uploading build to edge" },
      { time: "14:06", text: "Warming 12 regions" },
      { time: "14:07", text: "Shifting traffic 25%…" },
    ],
  },
  {
    id: "verify",
    name: "Verify",
    status: "queued",
    icon: <path d="m5 12 4 4L19 6" />,
    log: [
      { time: "--:--", text: "Smoke tests wait for deploy" },
      { time: "--:--", text: "Lighthouse budget check" },
      { time: "--:--", text: "Notify #releases" },
    ],
  },
]

const statusText: Record<Status, string> = {
  done: "Done",
  running: "Running",
  queued: "Queued",
}

function Connector({ from, to }: { from: Status; to: Status }) {
  if (from === "done" && to === "done") {
    return <DashedLine thickness={2} fade={0} className="text-primary" />
  }
  if (from === "done") {
    // Active hop: marching dashes show where work flows right now
    return (
      <DashedLine
        animated
        speed={28}
        dash={8}
        gap={5}
        thickness={2}
        fade={0}
        className="text-primary"
      />
    )
  }
  return <DashedLine variant="dotted" thickness={3} gap={5} fade={0} />
}

export default function DashedLineDemo() {
  const [selected, setSelected] = React.useState("deploy")
  const step = STEPS.find((s) => s.id === selected) ?? STEPS[0]

  return (
    <div className="flex min-h-[480px] w-full items-center justify-center bg-background p-4 sm:p-8">
      <div className="flex w-full max-w-4xl flex-col gap-7 rounded-2xl border border-border bg-card p-5 shadow-sm sm:p-10">
        <div className="flex items-center justify-between gap-4">
          <div>
            <h3 className="text-lg font-semibold text-foreground">
              Release v2.4.0
            </h3>
            <p className="text-sm text-muted-foreground">main · 3 min ago</p>
          </div>
          <span className="flex items-center gap-2 rounded-full bg-primary/15 px-3 py-1 text-xs font-medium text-primary">
            <span className="size-1.5 rounded-full bg-primary motion-safe:animate-pulse" />
            Deploying
          </span>
        </div>

        <div className="flex items-start">
          {STEPS.map((s, i) => (
            <React.Fragment key={s.id}>
              {i > 0 && (
                <div className="mt-7 flex min-w-4 flex-1 items-center px-1.5 sm:px-3">
                  <Connector from={STEPS[i - 1].status} to={s.status} />
                </div>
              )}
              <button
                type="button"
                aria-pressed={selected === s.id}
                aria-label={`${s.name}: ${statusText[s.status]}`}
                onClick={() => setSelected(s.id)}
                className="group flex cursor-pointer flex-col items-center gap-2 rounded-xl p-1 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
              >
                <span
                  className={cn(
                    "flex size-12 items-center justify-center rounded-full border-2 transition-all group-hover:scale-105 group-active:scale-95",
                    s.status === "done" &&
                      "border-primary bg-primary text-primary-foreground",
                    s.status === "running" &&
                      "border-primary bg-primary/15 text-primary",
                    s.status === "queued" &&
                      "border-border bg-muted text-muted-foreground",
                    selected === s.id && "ring-4 ring-primary/25",
                  )}
                >
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth={2}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                    className="size-6"
                  >
                    {s.icon}
                  </svg>
                </span>
                <span
                  className={cn(
                    "text-xs font-medium sm:text-sm",
                    selected === s.id
                      ? "text-foreground"
                      : "text-muted-foreground group-hover:text-foreground",
                  )}
                >
                  {s.name}
                </span>
              </button>
            </React.Fragment>
          ))}
        </div>

        <DashedLine
          label={`${step.name} · ${statusText[step.status]}`}
          dash={4}
          gap={4}
          fade={40}
        />

        <ol className="flex flex-col" aria-label={`${step.name} log`}>
          {step.log.map((entry, i) => (
            <li key={entry.text} className="flex gap-3">
              <div className="flex w-3 flex-col items-center">
                <span
                  className={cn(
                    "mt-1.5 size-2.5 shrink-0 rounded-full",
                    step.status === "queued" ? "bg-muted-foreground/40" : "bg-primary",
                  )}
                />
                {i < step.log.length - 1 && (
                  <div className="flex min-h-6 flex-1 py-1">
                    <DashedLine
                      orientation="vertical"
                      variant="dotted"
                      thickness={2}
                      gap={3}
                      fade={0}
                    />
                  </div>
                )}
              </div>
              <div className="flex flex-1 items-baseline justify-between gap-4 pb-3">
                <span className="text-sm text-foreground sm:text-base">{entry.text}</span>
                <span className="font-mono text-xs text-muted-foreground tabular-nums">
                  {entry.time}
                </span>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </div>
  )
}
