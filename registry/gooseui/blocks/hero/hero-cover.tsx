import { type ReactNode, useId } from "react"
import { cn } from "@/lib/utils"
import { Button } from "@/registry/gooseui/ui/button"

type Action = { label: string; href: string }
export type HeroCoverProps = {
  eyebrow?: ReactNode
  title?: ReactNode
  description?: ReactNode
  image?: { src: string; alt: string }
  /** `null` hides the button */
  action?: Action | null
  secondary?: Action | null
  /** Up to three short facts in the bottom row */
  facts?: string[]
  className?: string
}

/** Full-width photo with the title on top of it. */
export function HeroCover({
  eyebrow,
  title = "Coffee roasted next door",
  description = "Espresso, filter and fresh pastries from eight in the morning.",
  image = {
    src: "/blocks/presets/coffee/cover.webp",
    alt: "Espresso pouring into a white cup",
  },
  action = { label: "See the menu", href: "#menu" },
  secondary = { label: "Find a shop", href: "#locations" },
  facts = [],
  className,
}: HeroCoverProps = {}) {
  const id = useId()
  return (
    <section
      aria-labelledby={id}
      className={cn(
        "@container relative isolate overflow-hidden bg-neutral-950 text-white",
        className,
      )}
    >
      {image && (
        <img
          src={image.src}
          alt={image.alt}
          fetchPriority="high"
          className="absolute inset-0 -z-20 size-full object-cover"
        />
      )}
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10 bg-linear-to-t from-black/85 via-black/50 to-black/30 @3xl:bg-linear-to-r @3xl:from-black/80 @3xl:via-black/50 @3xl:to-black/10"
      />
      <div className="mx-auto flex min-h-[min(88svh,46rem)] max-w-6xl flex-col justify-end px-5 pt-32 pb-8 @3xl:pb-12">
        {eyebrow && <p className="mb-4 font-medium">{eyebrow}</p>}
        <h1
          id={id}
          className="max-w-[14ch] text-[clamp(2.75rem,8cqi,6rem)] leading-[.98] font-semibold tracking-tight text-balance wrap-anywhere"
        >
          {title}
        </h1>
        {description && (
          <p className="mt-5 max-w-[42ch] text-lg text-pretty text-white/90 @3xl:text-xl">
            {description}
          </p>
        )}
        {(action || secondary) && (
          <div className="mt-8 flex flex-wrap gap-3">
            {action && (
              <Button asChild size="lg">
                <a href={action.href}>{action.label}</a>
              </Button>
            )}
            {secondary && (
              <Button
                asChild
                size="lg"
                variant="outline"
                className="border-white/60 bg-black/20 text-white hover:bg-white/15 hover:text-white dark:border-white/60 dark:bg-black/20"
              >
                <a href={secondary.href}>{secondary.label}</a>
              </Button>
            )}
          </div>
        )}
        {facts.length > 0 && (
          <ul className="mt-10 flex flex-wrap gap-x-8 gap-y-2 border-t border-white/30 pt-5 text-sm font-medium">
            {facts.map((fact) => (
              <li key={fact}>{fact}</li>
            ))}
          </ul>
        )}
      </div>
    </section>
  )
}
