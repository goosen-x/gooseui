import { Check } from "lucide-react"
import { type ReactNode, useId } from "react"
import { cn } from "@/lib/utils"
import { Badge } from "@/registry/gooseui/ui/badge"
import { Button } from "@/registry/gooseui/ui/button"

export type Plan = {
  id: string
  name: string
  /** Ready text: "$49", "from $49", "Free" */
  price: string
  /** Next to the price: "per month", "for two rooms" */
  unit?: string
  description?: string
  features?: string[]
  badge?: string
  /** Stands out from the others. Use it once */
  featured?: boolean
  action?: { label: string; href: string }
}
export type PlansProps = {
  title?: ReactNode
  description?: ReactNode
  /** From one to four */
  items?: Plan[]
  note?: ReactNode
  className?: string
}

const action = { label: "Choose", href: "#contacts" }
const demo: Plan[] = [
  {
    id: "regular",
    name: "Regular",
    price: "$49",
    unit: "per visit",
    description: "Keeps the home tidy between big cleanings.",
    features: ["Dust and floors", "Kitchen outside", "Bathroom"],
    action,
  },
  {
    id: "deep",
    name: "Deep",
    price: "$120",
    unit: "per visit",
    description: "Every corner, once or twice a year.",
    features: ["Everything in Regular", "Oven and fridge inside", "Tiles"],
    badge: "Popular",
    featured: true,
    action,
  },
  {
    id: "move",
    name: "After repairs",
    price: "$190",
    unit: "per visit",
    description: "Removes building dust and traces of paint.",
    features: ["Everything in Deep", "Windows", "Rubbish removal"],
    action,
  },
]
const columns: Record<number, string> = {
  1: "max-w-md",
  2: "@3xl:grid-cols-2",
  3: "@4xl:grid-cols-3",
  4: "@2xl:grid-cols-2 @5xl:grid-cols-4",
}

/** Packages with a price written as text. For subscriptions with a monthly and yearly switch use Pricing Table. */
export function Plans({
  title = "Prices",
  description,
  items = demo,
  note,
  className,
}: PlansProps = {}) {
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
      <ul className={cn("grid gap-5", columns[items.length])}>
        {items.map((plan) => (
          <li
            key={plan.id}
            className={cn(
              // Names, prices and lists line up across the cards.
              "row-span-4 grid grid-rows-subgrid gap-y-5 rounded-xl border bg-card p-6 text-card-foreground @5xl:p-8",
              plan.featured && "border-primary ring-1 ring-primary",
            )}
          >
            <div>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-xl leading-tight font-semibold">
                  {plan.name}
                </h3>
                {plan.badge && (
                  <Badge className="border-transparent bg-foreground text-background">
                    {plan.badge}
                  </Badge>
                )}
              </div>
              {plan.description && (
                <p className="mt-2 text-pretty text-muted-foreground">
                  {plan.description}
                </p>
              )}
            </div>
            <p className="flex flex-wrap items-baseline gap-x-2">
              <span className="text-4xl font-semibold tracking-tight tabular-nums">
                {plan.price}
              </span>
              {plan.unit && (
                <span className="text-muted-foreground">{plan.unit}</span>
              )}
            </p>
            <ul className="space-y-2.5">
              {plan.features?.map((feature) => (
                <li key={feature} className="flex gap-2.5">
                  <Check
                    aria-hidden="true"
                    className="mt-0.5 size-5 shrink-0 text-primary"
                  />
                  {feature}
                </li>
              ))}
            </ul>
            <div className="self-end">
              {plan.action && (
                <Button
                  asChild
                  size="lg"
                  variant={plan.featured ? "default" : "outline"}
                  className="w-full"
                >
                  <a
                    href={plan.action.href}
                    data-topic={plan.name}
                    aria-label={`${plan.action.label}: ${plan.name}`}
                  >
                    {plan.action.label}
                  </a>
                </Button>
              )}
            </div>
          </li>
        ))}
      </ul>
      {note && <p className="mt-6 text-sm text-muted-foreground">{note}</p>}
    </section>
  )
}
