import { type ReactNode, useId } from "react"
import { cn } from "@/lib/utils"
import { Button } from "@/registry/gooseui/ui/button"

export type StepTimelineProps = {
  title?: ReactNode
  description?: ReactNode
  items?: {
    id: string
    title: string
    description?: string
    /** Stands to the left of the line: a time, a day or a duration */
    time?: string
  }[]
  action?: { label: string; href: string }
  className?: string
}

const demo = [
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

/** Steps along a line, with the time of each on the left. */
export function StepTimeline({
  title = "How the day goes",
  description,
  items = demo,
  action,
  className,
}: StepTimelineProps = {}) {
  const id = useId()
  const timed = items.some((item) => item.time)
  return (
    <section
      aria-labelledby={title ? id : undefined}
      className={cn("@container", className)}
    >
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
      <ol className={cn("max-w-4xl", timed && "@2xl:ms-44")}>
        {items.map((item) => (
          <li
            key={item.id}
            className="group relative border-s ps-8 pb-10 last:border-transparent last:pb-0"
          >
            <span
              aria-hidden="true"
              className="absolute -start-[calc(0.4375rem+0.5px)] top-1.5 size-3.5 rounded-full border-2 border-primary bg-background group-first:bg-primary"
            />
            {item.time && (
              <p className="mb-1 font-semibold tabular-nums @2xl:absolute @2xl:-start-44 @2xl:mb-0 @2xl:w-36 @2xl:text-end @2xl:leading-7">
                {item.time}
              </p>
            )}
            <h3 className="text-xl leading-7 font-semibold text-balance">
              {item.title}
            </h3>
            {item.description && (
              <p className="mt-1.5 max-w-[60ch] text-pretty text-muted-foreground">
                {item.description}
              </p>
            )}
          </li>
        ))}
      </ol>
      {action && (
        <Button
          asChild
          size="lg"
          className={cn("mt-10", timed && "@2xl:ms-44")}
        >
          <a href={action.href}>{action.label}</a>
        </Button>
      )}
    </section>
  )
}
