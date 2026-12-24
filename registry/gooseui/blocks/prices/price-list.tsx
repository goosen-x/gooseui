"use client"

import { type ReactNode, useId } from "react"
import { cn } from "@/lib/utils"
import { Badge } from "@/registry/gooseui/ui/badge"
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/registry/gooseui/ui/tabs"

export type PriceListItem = {
  id: string
  name: string
  description?: string
  /** One price, or several with a label: size, volume, duration */
  prices: { label?: string; value: string }[]
  /** Short mark next to the name */
  tag?: string
}
export type PriceListGroup = {
  id: string
  title: string
  note?: string
  items: PriceListItem[]
}
export type PriceListProps = {
  title?: ReactNode
  description?: ReactNode
  groups?: PriceListGroup[]
  /** `auto` shows every group at once until there are more than 24 rows */
  view?: "auto" | "all" | "tabs"
  note?: ReactNode
  /** Accessible name of the tabs */
  tabsLabel?: string
  className?: string
}

const demo: PriceListGroup[] = [
  {
    id: "espresso",
    title: "With milk",
    items: [
      {
        id: "cappuccino",
        name: "Cappuccino",
        prices: [
          { label: "250 ml", value: "$4.20" },
          { label: "350 ml", value: "$4.90" },
        ],
      },
      {
        id: "flat",
        name: "Flat white",
        description: "Double espresso and a thin layer of milk foam",
        prices: [{ label: "200 ml", value: "$4.60" }],
      },
      {
        id: "raf",
        name: "Vanilla raf",
        tag: "New",
        prices: [{ label: "300 ml", value: "$5.20" }],
      },
    ],
  },
  {
    id: "filter",
    title: "Filter",
    note: "Ask the barista which beans are open today.",
    items: [
      {
        id: "v60",
        name: "V60",
        description: "Brewed by hand, takes about four minutes",
        prices: [{ label: "300 ml", value: "$5.00" }],
      },
      {
        id: "batch",
        name: "Batch brew",
        prices: [{ label: "300 ml", value: "$3.40" }],
      },
    ],
  },
]

function Rows({ items }: { items: PriceListItem[] }) {
  return (
    <ul>
      {items.map((item) => (
        <li key={item.id} className="flex items-baseline gap-3 py-3">
          <div className="min-w-0 flex-1">
            <div className="flex items-baseline gap-3">
              <h4 className="font-medium text-pretty">
                {item.name}
                {item.tag && (
                  <Badge variant="outline" className="ms-2 align-middle">
                    {item.tag}
                  </Badge>
                )}
              </h4>
              <span
                aria-hidden="true"
                className="min-w-4 flex-1 border-b border-dotted border-foreground/30"
              />
            </div>
            {item.description && (
              <p className="mt-0.5 max-w-[46ch] text-sm text-pretty text-muted-foreground">
                {item.description}
              </p>
            )}
          </div>
          <div className="flex shrink-0 gap-5">
            {item.prices.map((price) => (
              <p
                key={(price.label ?? "") + price.value}
                className="text-end font-semibold whitespace-nowrap tabular-nums"
              >
                {price.value}
                {price.label && (
                  <span className="block text-xs font-normal text-muted-foreground">
                    {price.label}
                  </span>
                )}
              </p>
            ))}
          </div>
        </li>
      ))}
    </ul>
  )
}

/** Menu or price list. Rows keep the name and the price on one line. */
export function PriceList({
  title = "Coffee menu",
  description,
  groups = demo,
  view = "auto",
  note,
  tabsLabel = "Sections of the price list",
  className,
}: PriceListProps = {}) {
  const id = useId()
  const rows = groups.reduce((sum, group) => sum + group.items.length, 0)
  const tabs =
    groups.length > 1 && (view === "tabs" || (view === "auto" && rows > 24))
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
        <p className="mb-8 max-w-2xl text-pretty text-muted-foreground">
          {description}
        </p>
      )}
      {tabs ? (
        <Tabs defaultValue={groups[0].id}>
          <div className="-mx-1 max-w-full overflow-x-auto px-1 pb-2">
            <TabsList
              aria-label={tabsLabel}
              className="[--control-height:2.75rem]"
            >
              {groups.map((group) => (
                <TabsTrigger key={group.id} value={group.id} className="px-4">
                  {group.title}
                </TabsTrigger>
              ))}
            </TabsList>
          </div>
          {groups.map((group) => (
            <TabsContent key={group.id} value={group.id}>
              <h3 className="sr-only">{group.title}</h3>
              <Rows items={group.items} />
              {group.note && (
                <p className="mt-3 text-sm text-muted-foreground">
                  {group.note}
                </p>
              )}
            </TabsContent>
          ))}
        </Tabs>
      ) : (
        <div className="gap-x-16 @3xl:columns-2">
          {groups.map((group) => (
            <div key={group.id} className="mb-10 break-inside-avoid">
              <h3 className="border-b pb-2 text-xl font-semibold">
                {group.title}
              </h3>
              <Rows items={group.items} />
              {group.note && (
                <p className="mt-1 text-sm text-muted-foreground">
                  {group.note}
                </p>
              )}
            </div>
          ))}
        </div>
      )}
      {note && <p className="mt-4 text-sm text-muted-foreground">{note}</p>}
    </section>
  )
}
