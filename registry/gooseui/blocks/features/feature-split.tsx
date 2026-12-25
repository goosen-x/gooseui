import { Clock, FileText, type LucideIcon, ShieldCheck } from "lucide-react"
import { type ReactNode, useId } from "react"
import { cn } from "@/lib/utils"

export type FeatureSplitProps = {
  title?: ReactNode
  description?: ReactNode
  items?: {
    id: string
    icon?: LucideIcon
    title: string
    description?: string
  }[]
  className?: string
}

const demo = [
  {
    id: "time",
    icon: Clock,
    title: "We arrive on time",
    description: "You choose a two-hour window. We call before we leave.",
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

/** Title on the left that stays in view while the reasons scroll by. */
export function FeatureSplit({
  title = "Why people stay with us",
  description,
  items = demo,
  className,
}: FeatureSplitProps = {}) {
  const id = useId()
  return (
    <section
      aria-labelledby={title ? id : undefined}
      className={cn("@container", className)}
    >
      <div className="grid gap-x-16 @4xl:grid-cols-[2fr_3fr]">
        <div className="@4xl:sticky @4xl:top-24 @4xl:self-start">
          {title && (
            <h2
              id={id}
              className="mb-8 text-3xl font-semibold tracking-tight text-balance @3xl:text-5xl"
            >
              {title}
            </h2>
          )}
          {description && (
            <p className="mb-10 max-w-[44ch] text-lg text-pretty text-muted-foreground">
              {description}
            </p>
          )}
        </div>
        <ul className="divide-y border-y">
          {items.map(({ id, icon: Icon, title, description }) => (
            <li key={id} className="flex gap-5 py-7">
              {Icon && (
                <Icon
                  aria-hidden="true"
                  strokeWidth={1.5}
                  className="size-7 shrink-0 text-primary"
                />
              )}
              <div>
                <h3 className="text-xl leading-tight font-semibold text-balance">
                  {title}
                </h3>
                {description && (
                  <p className="mt-2 max-w-[56ch] text-pretty text-muted-foreground">
                    {description}
                  </p>
                )}
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
