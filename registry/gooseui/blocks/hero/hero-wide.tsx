import { type ReactNode, useId } from "react"
import { cn } from "@/lib/utils"
import { Button } from "@/registry/gooseui/ui/button"

type Action = { label: string; href: string }
export type HeroWideProps = {
  eyebrow?: ReactNode
  title?: ReactNode
  description?: ReactNode
  /** `null` hides the button */
  action?: Action | null
  secondary?: Action | null
  /** Short facts in one line under the photo */
  facts?: string[]
  /** `null` leaves the text alone */
  image?: { src: string; alt: string } | null
  className?: string
}

/** Large title on the left, details on the right and a panorama below. */
export function HeroWide({
  eyebrow,
  title = "Coffee roasted next door",
  description = "Espresso, filter and fresh pastry from eight in the morning.",
  action = { label: "See the menu", href: "#menu" },
  secondary = { label: "Find us", href: "#locations" },
  facts = [],
  image = {
    src: "/blocks/presets/coffee/cup.webp",
    alt: "Coffee cup on a table by the window",
  },
  className,
}: HeroWideProps = {}) {
  const id = useId()
  return (
    <section aria-labelledby={id} className={cn("@container", className)}>
      <div className="mx-auto max-w-6xl px-5 py-10 @3xl:py-16">
        {eyebrow && <p className="mb-5 font-medium">{eyebrow}</p>}
        <div className="grid items-end gap-x-16 gap-y-6 @3xl:grid-cols-[3fr_2fr]">
          <h1
            id={id}
            className="text-[clamp(2.5rem,6.6cqi,5.25rem)] leading-[.98] font-semibold tracking-tight text-balance wrap-anywhere"
          >
            {title}
          </h1>
          <div>
            {description && (
              <p className="max-w-[44ch] text-lg text-pretty text-muted-foreground">
                {description}
              </p>
            )}
            {(action || secondary) && (
              <div className="mt-6 flex flex-wrap gap-3">
                {action && (
                  <Button asChild size="lg">
                    <a href={action.href}>{action.label}</a>
                  </Button>
                )}
                {secondary && (
                  <Button asChild size="lg" variant="outline">
                    <a href={secondary.href}>{secondary.label}</a>
                  </Button>
                )}
              </div>
            )}
          </div>
        </div>
        {image && (
          <img
            src={image.src}
            alt={image.alt}
            fetchPriority="high"
            className="mt-10 aspect-[4/3] w-full rounded-xl object-cover @3xl:mt-14 @3xl:aspect-[5/2]"
          />
        )}
        {facts.length > 0 && (
          <ul className="mt-6 flex flex-wrap justify-between gap-x-10 gap-y-2 font-medium">
            {facts.map((fact) => (
              <li key={fact}>{fact}</li>
            ))}
          </ul>
        )}
      </div>
    </section>
  )
}
