import { type ReactNode, useId } from "react"
import { cn } from "@/lib/utils"
import { Button } from "@/registry/gooseui/ui/button"

export type Step = {
  id: string
  title: string
  description?: string
  /** How long the step takes */
  time?: string
}
export type StepsProps = {
  title?: ReactNode
  description?: ReactNode
  items?: Step[]
  action?: { label: string; href: string }
  className?: string
}

const demo: Step[] = [
  {
    id: "ask",
    title: "Leave a request",
    description: "Tell us the address and the number of rooms.",
    time: "2 minutes",
  },
  {
    id: "confirm",
    title: "Confirm the time",
    description: "We call back and agree on the day and the price.",
    time: "Same day",
  },
  {
    id: "clean",
    title: "Get a clean home",
    description: "Check the work with the cleaner and pay after that.",
    time: "3 hours",
  },
]

/**
 * Steps in order. Up to four stand in a row on wide screens, a longer list
 * goes down next to the title.
 */
export function Steps({
  title = "How it works",
  description,
  items = demo,
  action,
  className,
}: StepsProps = {}) {
  const id = useId()
  const row = items.length <= 4
  return (
    <section
      aria-labelledby={title ? id : undefined}
      className={cn("@container", className)}
    >
      <div className={cn(!row && "gap-16 @4xl:grid @4xl:grid-cols-[2fr_3fr]")}>
        <div className={cn(!row && "@4xl:sticky @4xl:top-24 @4xl:self-start")}>
          {title && (
            <h2
              id={id}
              className="mb-8 text-3xl font-semibold tracking-tight text-balance @3xl:text-5xl"
            >
              {title}
            </h2>
          )}
          {description && (
            <p className="mb-10 max-w-2xl text-lg text-pretty text-muted-foreground">
              {description}
            </p>
          )}
          {action && !row && (
            <Button asChild size="lg" className="mb-10 hidden @4xl:inline-flex">
              <a href={action.href}>{action.label}</a>
            </Button>
          )}
        </div>
        <ol
          className={cn(
            row && "@4xl:grid @4xl:auto-cols-fr @4xl:grid-flow-col",
          )}
        >
          {items.map((item, index) => (
            <li
              key={item.id}
              className={cn(
                "group relative flex gap-5 pb-9 last:pb-0",
                row && "@4xl:flex-col @4xl:pb-0 @4xl:pe-8 @4xl:last:pe-0",
              )}
            >
              <span
                aria-hidden="true"
                className={cn(
                  "absolute start-5 top-10 bottom-0 w-px bg-border group-last:hidden",
                  row &&
                    "@4xl:start-10 @4xl:end-0 @4xl:top-5 @4xl:bottom-auto @4xl:h-px @4xl:w-auto",
                )}
              />
              <span
                aria-hidden="true"
                className="relative grid size-10 shrink-0 place-items-center rounded-full bg-primary font-semibold text-primary-foreground tabular-nums"
              >
                {index + 1}
              </span>
              <div className="min-w-0 pt-1.5">
                <h3 className="text-xl leading-tight font-semibold text-balance">
                  {item.title}
                </h3>
                {item.description && (
                  <p className="mt-2 max-w-[52ch] text-pretty text-muted-foreground">
                    {item.description}
                  </p>
                )}
                {item.time && (
                  <p className="mt-3 text-sm font-medium">{item.time}</p>
                )}
              </div>
            </li>
          ))}
        </ol>
      </div>
      {action && (
        <Button
          asChild
          size="lg"
          className={cn("mt-10", !row && "@4xl:hidden")}
        >
          <a href={action.href}>{action.label}</a>
        </Button>
      )}
    </section>
  )
}
