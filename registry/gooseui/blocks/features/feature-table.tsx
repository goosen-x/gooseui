import {
  Clock,
  FileText,
  Leaf,
  type LucideIcon,
  ShieldCheck,
  Truck,
  Wallet,
} from "lucide-react"
import { type ReactNode, useId } from "react"
import { cn } from "@/lib/utils"

export type FeatureTableProps = {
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
    title: "On time",
    description: "We arrive within a two-hour window.",
  },
  {
    id: "price",
    icon: FileText,
    title: "One price",
    description: "It is known before we start.",
  },
  {
    id: "safe",
    icon: ShieldCheck,
    title: "Insurance",
    description: "We pay for anything we break.",
  },
  {
    id: "eco",
    icon: Leaf,
    title: "Mild supplies",
    description: "Safe for children and pets.",
  },
  {
    id: "own",
    icon: Truck,
    title: "Our equipment",
    description: "Vacuum, mops and cloths come with us.",
  },
  {
    id: "pay",
    icon: Wallet,
    title: "Pay later",
    description: "By card or in cash after the work.",
  },
]

/** Many short reasons in one frame, split by thin lines. */
export function FeatureTable({
  title = "What is included",
  description,
  items = demo,
  className,
}: FeatureTableProps = {}) {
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
      <div className="overflow-hidden rounded-xl border bg-card text-card-foreground">
        <ul
          className={cn(
            // Each cell draws its own lines, the outer ones are cut off.
            "-m-px grid *:-ms-px *:-mt-px *:border @2xl:grid-cols-2",
            items.length % 4 === 0
              ? "@5xl:grid-cols-4"
              : items.length > 2 && "@4xl:grid-cols-3",
          )}
        >
          {items.map(({ id, icon: Icon, title, description }) => (
            <li
              key={id}
              className="flex gap-4 p-5 @2xl:block @2xl:p-6 @4xl:p-8"
            >
              {Icon && (
                <Icon
                  aria-hidden="true"
                  strokeWidth={1.5}
                  className="size-6 shrink-0 text-primary @2xl:mb-5"
                />
              )}
              <div>
                <h3 className="text-lg leading-snug font-semibold text-balance">
                  {title}
                </h3>
                {description && (
                  <p className="mt-1.5 text-pretty text-muted-foreground">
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
