import { Check } from "lucide-react"
import { type ReactNode, useId } from "react"
import { cn } from "@/lib/utils"
import { Badge } from "@/registry/gooseui/ui/badge"
import { Button } from "@/registry/gooseui/ui/button"

export type PlanItem = {
  id: string
  name: string
  /** Ready text: "$49", "from $49", "Free" */
  price: string
  unit?: string
  description?: string
  features?: string[]
  badge?: string
  /** Stands out from the others. Use it once */
  featured?: boolean
  action?: { label: string; href: string }
}
export type PlanRowsProps = {
  title?: ReactNode
  description?: ReactNode
  items?: PlanItem[]
  note?: ReactNode
  className?: string
}

const action = { label: "Choose", href: "#contacts" }
const demo: PlanItem[] = [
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

/** Every package takes a full row: name, contents, price and a button. */
export function PlanRows({
  title = "Prices",
  description,
  items = demo,
  note,
  className,
}: PlanRowsProps = {}) {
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
      <ul className="grid gap-5">
        {items.map((plan) => (
          <li
            key={plan.id}
            className={cn(
              "grid overflow-hidden rounded-xl border bg-card text-card-foreground @4xl:grid-cols-[1fr_17rem]",
              plan.featured && "border-primary ring-1 ring-primary",
            )}
          >
            <div className="p-6 @4xl:p-8">
              <div className="flex flex-wrap items-center gap-3">
                <h3 className="text-2xl leading-tight font-semibold">
                  {plan.name}
                </h3>
                {plan.badge && (
                  <Badge className="border-transparent bg-foreground text-background">
                    {plan.badge}
                  </Badge>
                )}
              </div>
              {plan.description && (
                <p className="mt-2 max-w-[60ch] text-pretty text-muted-foreground">
                  {plan.description}
                </p>
              )}
              {plan.features && (
                <ul className="mt-6 grid gap-x-8 gap-y-2.5 @2xl:grid-cols-2">
                  {plan.features.map((feature) => (
                    <li key={feature} className="flex gap-2.5">
                      <Check
                        aria-hidden="true"
                        className="mt-0.5 size-5 shrink-0 text-primary"
                      />
                      {feature}
                    </li>
                  ))}
                </ul>
              )}
            </div>
            <div className="flex flex-wrap items-center justify-between gap-5 border-t bg-foreground/4 p-6 @4xl:flex-col @4xl:items-stretch @4xl:justify-center @4xl:border-s @4xl:border-t-0">
              <p className="@4xl:text-center">
                <span className="block text-4xl font-semibold tracking-tight whitespace-nowrap tabular-nums">
                  {plan.price}
                </span>
                {plan.unit && (
                  <span className="text-foreground/75">{plan.unit}</span>
                )}
              </p>
              {plan.action && (
                <Button
                  asChild
                  size="lg"
                  variant={plan.featured ? "default" : "outline"}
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
