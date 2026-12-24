import { Clock, FileText, type LucideIcon, ShieldCheck } from "lucide-react"
import { type ReactNode, useId } from "react"
import { cn } from "@/lib/utils"

export type FeatureListItem = {
  id: string
  icon?: LucideIcon
  title: string
  description?: string
}
export type FeatureListProps = {
  title?: ReactNode
  description?: ReactNode
  items?: FeatureListItem[]
  className?: string
}

const demo: FeatureListItem[] = [
  {
    id: "time",
    icon: Clock,
    title: "We arrive on time",
    description:
      "You choose a two-hour window. We call when we are on the way.",
  },
  {
    id: "price",
    icon: FileText,
    title: "The price stays the same",
    description: "It depends on the number of rooms and is known in advance.",
  },
  {
    id: "safe",
    icon: ShieldCheck,
    title: "Your things are insured",
    description: "If something breaks, we pay for the repair or a replacement.",
  },
]

/** Reasons to choose you, as plain columns without boxes. */
export function FeatureList({
  title = "Why people stay with us",
  description,
  items = demo,
  className,
}: FeatureListProps = {}) {
  const id = useId()
  return (
    <section
      aria-labelledby={title ? id : undefined}
      className={cn("@container", className)}
    >
      {title && (
        <h2
          id={id}
          className="mb-8 max-w-[20ch] text-3xl font-semibold tracking-tight text-balance @3xl:text-5xl"
        >
          {title}
        </h2>
      )}
      {description && (
        <p className="mb-10 max-w-2xl text-lg text-pretty text-muted-foreground">
          {description}
        </p>
      )}
      <ul
        className={cn(
          "grid gap-x-12 gap-y-10 @2xl:grid-cols-2",
          items.length % 4 === 0
            ? "@5xl:grid-cols-4"
            : items.length > 2 && "@4xl:grid-cols-3",
        )}
      >
        {items.map(({ id, icon: Icon, title, description }) => (
          <li key={id}>
            {Icon && (
              <Icon
                aria-hidden="true"
                strokeWidth={1.5}
                className="mb-4 size-8 text-primary"
              />
            )}
            <h3 className="text-xl leading-tight font-semibold text-balance">
              {title}
            </h3>
            {description && (
              <p className="mt-2 text-pretty text-muted-foreground">
                {description}
              </p>
            )}
          </li>
        ))}
      </ul>
    </section>
  )
}
