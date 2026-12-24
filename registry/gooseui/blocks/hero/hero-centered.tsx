import { type ReactNode, useId } from "react"
import { cn } from "@/lib/utils"
import { Button } from "@/registry/gooseui/ui/button"

type Action = { label: string; href: string }
export type HeroCenteredProps = {
  eyebrow?: ReactNode
  title?: ReactNode
  description?: ReactNode
  /** `null` hides the button */
  action?: Action | null
  secondary?: Action | null
  /** Short facts under the buttons */
  facts?: string[]
  /** Screenshot or photo at the bottom. `null` leaves the text alone */
  image?: { src: string; alt: string } | null
  className?: string
}

/** Title in the middle, with a wide screenshot that rests on the lower edge. */
export function HeroCentered({
  eyebrow,
  title = "Invoices without spreadsheets",
  description = "Create an invoice, send a link and see when it is paid.",
  action = { label: "Start for free", href: "#start" },
  secondary = { label: "How it works", href: "#steps" },
  facts = [],
  image = {
    src: "/blocks/presets/app/invoices.webp",
    alt: "List of invoices with their payment status",
  },
  className,
}: HeroCenteredProps = {}) {
  const id = useId()
  return (
    <section
      aria-labelledby={id}
      className={cn(
        // Gray text needs more contrast here than on the page color.
        "@container overflow-hidden bg-muted [--muted-foreground:color-mix(in_oklab,var(--foreground)_75%,var(--muted))]",
        className,
      )}
    >
      <div
        className={cn(
          "mx-auto max-w-6xl px-5 pt-16 text-center @3xl:pt-24",
          !image && "pb-16 @3xl:pb-24",
        )}
      >
        {eyebrow && <p className="mb-5 font-medium">{eyebrow}</p>}
        <h1
          id={id}
          className="mx-auto max-w-[16ch] text-[clamp(2.5rem,7cqi,5.25rem)] leading-none font-semibold tracking-tight text-balance wrap-anywhere"
        >
          {title}
        </h1>
        {description && (
          <p className="mx-auto mt-6 max-w-[48ch] text-lg text-pretty text-muted-foreground @3xl:text-xl">
            {description}
          </p>
        )}
        {(action || secondary) && (
          <div className="mt-8 flex flex-wrap justify-center gap-3">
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
        {facts.length > 0 && (
          <ul className="mt-6 flex flex-wrap justify-center gap-x-6 gap-y-1 text-sm text-muted-foreground">
            {facts.map((fact) => (
              <li key={fact}>{fact}</li>
            ))}
          </ul>
        )}
        {image && (
          <img
            src={image.src}
            alt={image.alt}
            fetchPriority="high"
            className="mt-12 aspect-[4/3] w-full rounded-t-xl border border-b-0 object-cover object-left-top shadow-xl @3xl:mt-16 @3xl:aspect-[2/1]"
          />
        )}
      </div>
    </section>
  )
}
