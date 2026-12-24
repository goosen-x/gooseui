import { Clock } from "lucide-react"
import { type ReactNode, useId } from "react"
import { cn } from "@/lib/utils"
import { Button } from "@/registry/gooseui/ui/button"

export type StepCardsProps = {
  title?: ReactNode
  description?: ReactNode
  items?: {
    id: string
    title: string
    description?: string
    /** How long the step takes */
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

/** Steps as cards with a large number. */
export function StepCards({
  title = "How it works",
  description,
  items = demo,
  action,
  className,
}: StepCardsProps = {}) {
  const id = useId()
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
      <ol
        className={cn(
          "grid gap-5 @2xl:grid-cols-2",
          items.length % 4 === 0
            ? "@5xl:grid-cols-4"
            : items.length > 2 && "@4xl:grid-cols-3",
        )}
      >
        {items.map((item, index) => (
          <li
            key={item.id}
            className="flex gap-5 rounded-xl border bg-card p-6 text-card-foreground @2xl:flex-col @2xl:gap-0 @5xl:p-8"
          >
            <span
              aria-hidden="true"
              className="text-5xl leading-none font-semibold tracking-tight text-primary tabular-nums @2xl:mb-14 @2xl:text-7xl"
            >
              {index + 1}
            </span>
            <div className="flex flex-1 flex-col">
              <h3 className="text-xl leading-tight font-semibold text-balance">
                {item.title}
              </h3>
              {item.description && (
                <p className="mt-2 text-pretty text-muted-foreground">
                  {item.description}
                </p>
              )}
              {item.time && (
                <p className="mt-auto flex items-center gap-2 pt-5 text-sm font-medium">
                  <Clock aria-hidden="true" className="size-4 text-primary" />
                  {item.time}
                </p>
              )}
            </div>
          </li>
        ))}
      </ol>
      {action && (
        <Button asChild size="lg" className="mt-10">
          <a href={action.href}>{action.label}</a>
        </Button>
      )}
    </section>
  )
}
