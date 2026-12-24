import { type ReactNode, useId } from "react"
import { cn } from "@/lib/utils"
import { Badge } from "@/registry/gooseui/ui/badge"

export type PriceTableProps = {
  title?: ReactNode
  description?: ReactNode
  groups?: {
    id: string
    title: string
    note?: string
    items: {
      id: string
      name: string
      description?: string
      /** Prices with the same label share a column */
      prices: { label?: string; value: string }[]
      tag?: string
    }[]
  }[]
  note?: ReactNode
  /** Header of the first column */
  nameLabel?: string
  /** Header of the price column when prices have no labels */
  priceLabel?: string
  className?: string
}

const demo: PriceTableProps["groups"] = [
  {
    id: "home",
    title: "Home cleaning",
    items: [
      {
        id: "regular",
        name: "Regular",
        description: "Dust, floors, kitchen and bathroom",
        prices: [
          { label: "1 room", value: "$49" },
          { label: "2 rooms", value: "$65" },
          { label: "3 rooms", value: "$80" },
        ],
      },
      {
        id: "deep",
        name: "Deep",
        description: "Also tiles, the oven and the fridge",
        tag: "Popular",
        prices: [
          { label: "1 room", value: "$120" },
          { label: "2 rooms", value: "$150" },
          { label: "3 rooms", value: "$185" },
        ],
      },
      {
        id: "windows",
        name: "Windows",
        prices: [
          { label: "1 room", value: "$25" },
          { label: "2 rooms", value: "$40" },
        ],
      },
    ],
  },
]

/**
 * A real table: one row per service, one column per size or duration. On phones
 * a row turns into a small card. The roles stay, because browsers drop table
 * semantics together with the table layout.
 */
export function PriceTable({
  title = "Prices",
  description,
  groups = demo,
  note,
  nameLabel = "Service",
  priceLabel = "Price",
  className,
}: PriceTableProps = {}) {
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
      <div className="space-y-12">
        {groups?.map((group) => {
          const columns = [
            ...new Set(
              group.items.flatMap((item) =>
                item.prices.map((price) => price.label),
              ),
            ),
          ]
          return (
            <div key={group.id}>
              <h3 id={id + group.id} className="mb-4 text-xl font-semibold">
                {group.title}
              </h3>
              <table
                role="table"
                aria-labelledby={id + group.id}
                className="block w-full border-collapse @2xl:table"
              >
                <thead
                  role="rowgroup"
                  className="sr-only @2xl:not-sr-only @2xl:table-header-group"
                >
                  <tr role="row" className="border-y text-muted-foreground">
                    <th
                      scope="col"
                      role="columnheader"
                      className="py-3 pe-3 text-start font-medium"
                    >
                      {nameLabel}
                    </th>
                    {columns.map((label) => (
                      <th
                        key={label ?? ""}
                        scope="col"
                        role="columnheader"
                        className="py-3 ps-3 text-end font-medium"
                      >
                        {label ?? priceLabel}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody
                  role="rowgroup"
                  className="block border-t @2xl:table-row-group @2xl:border-t-0"
                >
                  {group.items.map((item) => (
                    <tr
                      role="row"
                      key={item.id}
                      className="grid grid-cols-3 gap-x-3 border-b py-4 align-top transition-colors hover:bg-foreground/3 @2xl:table-row"
                    >
                      <th
                        scope="row"
                        role="rowheader"
                        className="col-span-full text-start font-normal @2xl:py-4 @2xl:pe-3"
                      >
                        <span className="text-lg font-semibold">
                          {item.name}
                        </span>
                        {item.tag && (
                          <Badge
                            variant="outline"
                            className="ms-2 align-middle"
                          >
                            {item.tag}
                          </Badge>
                        )}
                        {item.description && (
                          <span className="mt-0.5 block text-pretty text-muted-foreground">
                            {item.description}
                          </span>
                        )}
                      </th>
                      {columns.map((label) => (
                        <td
                          key={label ?? ""}
                          role="cell"
                          className="pt-3 text-lg font-semibold whitespace-nowrap tabular-nums @2xl:w-32 @2xl:py-4 @2xl:ps-3 @2xl:text-end"
                        >
                          {label && (
                            <span
                              aria-hidden="true"
                              className="block text-sm font-normal text-muted-foreground @2xl:hidden"
                            >
                              {label}
                            </span>
                          )}
                          {item.prices.find((price) => price.label === label)
                            ?.value ?? (
                            <span className="font-normal text-muted-foreground">
                              –
                            </span>
                          )}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
              {group.note && (
                <p className="mt-3 text-sm text-muted-foreground">
                  {group.note}
                </p>
              )}
            </div>
          )
        })}
      </div>
      {note && <p className="mt-6 text-sm text-muted-foreground">{note}</p>}
    </section>
  )
}
