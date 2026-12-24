import { type ReactNode, useId } from "react"
import { cn } from "@/lib/utils"
import { Badge } from "@/registry/gooseui/ui/badge"

export type PriceCardsProps = {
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
      image?: { src: string; alt: string }
      /** One price, or several with a label: size, volume, duration */
      prices: { label?: string; value: string }[]
      tag?: string
    }[]
  }[]
  note?: ReactNode
  className?: string
}

const photo = (name: string, alt: string) => ({
  src: `/blocks/presets/coffee/${name}.webp`,
  alt,
})
const demo: PriceCardsProps["groups"] = [
  {
    id: "popular",
    title: "Ordered most often",
    items: [
      {
        id: "latte",
        name: "Latte",
        description: "Double espresso and a lot of soft milk",
        image: photo("latte", "Latte with a pattern on the foam"),
        prices: [
          { label: "250 ml", value: "$4.20" },
          { label: "350 ml", value: "$4.90" },
        ],
      },
      {
        id: "filter",
        name: "Filter",
        description: "Brewed by hand, takes about four minutes",
        image: photo("filter", "Coffee brewed through a paper filter"),
        prices: [{ label: "300 ml", value: "$5.00" }],
      },
      {
        id: "croissant",
        name: "Croissant",
        description: "Baked here every morning",
        image: photo("cake", "Fresh croissants"),
        prices: [{ value: "$3.10" }],
        tag: "New",
      },
    ],
  },
]

/** Menu or catalog with a photo of every item. */
export function PriceCards({
  title = "Coffee menu",
  description,
  groups = demo,
  note,
  className,
}: PriceCardsProps = {}) {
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
        {groups?.map((group) => (
          <div key={group.id}>
            <h3 className="mb-5 text-xl font-semibold">{group.title}</h3>
            <ul
              className={cn(
                "grid gap-x-5 gap-y-8 @2xl:grid-cols-2",
                group.items.length % 4 === 0
                  ? "@4xl:grid-cols-4"
                  : group.items.length > 2 && "@4xl:grid-cols-3",
              )}
            >
              {group.items.map((item) => (
                <li
                  key={item.id}
                  className={cn(
                    "flex min-w-0 gap-4 @md:flex-col",
                    !item.image && "border-t pt-4",
                  )}
                >
                  {item.image && (
                    <img
                      src={item.image.src}
                      alt={item.image.alt}
                      loading="lazy"
                      className="aspect-square w-24 shrink-0 self-start rounded-xl object-cover @md:aspect-[4/3] @md:w-full"
                    />
                  )}
                  <div className="flex min-w-0 flex-1 flex-col">
                    <h4 className="text-lg leading-snug font-semibold text-balance">
                      {item.name}
                      {item.tag && (
                        <Badge variant="outline" className="ms-2 align-middle">
                          {item.tag}
                        </Badge>
                      )}
                    </h4>
                    {item.description && (
                      <p className="mt-1 text-pretty text-muted-foreground">
                        {item.description}
                      </p>
                    )}
                    <p className="mt-auto flex flex-wrap gap-x-5 gap-y-1 pt-3">
                      {item.prices.map((price) => (
                        <span
                          key={(price.label ?? "") + price.value}
                          className="whitespace-nowrap"
                        >
                          <span className="text-lg font-semibold tabular-nums">
                            {price.value}
                          </span>
                          {price.label && (
                            <span className="text-sm text-muted-foreground">
                              {" "}
                              {price.label}
                            </span>
                          )}
                        </span>
                      ))}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
            {group.note && (
              <p className="mt-5 text-sm text-muted-foreground">{group.note}</p>
            )}
          </div>
        ))}
      </div>
      {note && <p className="mt-8 text-sm text-muted-foreground">{note}</p>}
    </section>
  )
}
