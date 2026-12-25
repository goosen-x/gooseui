"use client"

import { Check } from "lucide-react"
import { type ReactNode, useId, useState } from "react"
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
  /** Chosen at the start */
  featured?: boolean
  action?: { label: string; href: string }
}
export type PlanPickerProps = {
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

/** Pick a package on the left, see what is inside on the right. */
export function PlanPicker({
  title = "Prices",
  description,
  items = demo,
  note,
  className,
}: PlanPickerProps = {}) {
  const id = useId()
  const [picked, setPicked] = useState(
    () => (items.find((plan) => plan.featured) ?? items[0])?.id,
  )
  const plan = items.find((item) => item.id === picked) ?? items[0]
  if (!plan) return null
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
      <div className="grid gap-5 @4xl:grid-cols-[3fr_2fr] @4xl:gap-8">
        <fieldset aria-labelledby={title ? id : undefined} className="min-w-0">
          <div className="grid gap-3">
            {items.map((item) => (
              <label
                key={item.id}
                className="flex cursor-pointer items-center gap-4 rounded-xl border bg-card p-5 text-card-foreground transition-colors hover:border-foreground/30 has-checked:border-primary has-checked:ring-1 has-checked:ring-primary has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-ring"
              >
                <input
                  type="radio"
                  name={id}
                  value={item.id}
                  checked={item.id === plan.id}
                  onChange={() => setPicked(item.id)}
                  className="size-5 shrink-0 cursor-pointer accent-primary outline-none"
                />
                <span className="flex min-w-0 flex-1 flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
                  <span className="flex flex-wrap items-center gap-2 text-lg leading-tight font-semibold">
                    {item.name}
                    {item.badge && (
                      <Badge className="border-transparent bg-foreground text-background">
                        {item.badge}
                      </Badge>
                    )}
                  </span>
                  <span className="whitespace-nowrap">
                    <span className="text-xl font-semibold tabular-nums">
                      {item.price}
                    </span>
                    {item.unit && (
                      <span className="text-muted-foreground">
                        {" "}
                        {item.unit}
                      </span>
                    )}
                  </span>
                </span>
              </label>
            ))}
          </div>
        </fieldset>
        <div className="flex flex-col rounded-xl border bg-card p-6 text-card-foreground @4xl:p-8">
          <h3 className="text-2xl leading-tight font-semibold">{plan.name}</h3>
          {plan.description && (
            <p className="mt-2 text-pretty text-muted-foreground">
              {plan.description}
            </p>
          )}
          {plan.features && (
            <ul className="mt-6 space-y-2.5">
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
          {plan.action && (
            <div className="mt-auto pt-8">
              <Button asChild size="lg" className="w-full">
                <a
                  href={plan.action.href}
                  data-topic={plan.name}
                  aria-label={`${plan.action.label}: ${plan.name}`}
                >
                  {plan.action.label}
                </a>
              </Button>
            </div>
          )}
        </div>
      </div>
      {note && <p className="mt-6 text-sm text-muted-foreground">{note}</p>}
    </section>
  )
}
