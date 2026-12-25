import { type ReactNode, useId } from "react"
import { cn } from "@/lib/utils"
import { Button } from "@/registry/gooseui/ui/button"

type Action = { label: string; href: string }
export type CtaBarProps = {
  title?: ReactNode
  description?: ReactNode
  action?: Action
  secondary?: Action
  className?: string
}

/** A quiet line with a button, for the middle of a long page. */
export function CtaBar({
  title = "Not sure which beans to take?",
  description = "Tell us how you brew and we will pick a pack.",
  action = { label: "Ask a barista", href: "#contacts" },
  secondary,
  className,
}: CtaBarProps = {}) {
  const id = useId()
  return (
    <section aria-labelledby={id} className={cn("@container", className)}>
      <div className="flex flex-col gap-x-12 gap-y-6 rounded-xl border bg-card p-6 text-card-foreground @3xl:flex-row @3xl:items-center @3xl:justify-between @3xl:p-8">
        <div>
          <h2
            id={id}
            data-compact
            className="text-2xl leading-tight font-semibold tracking-tight text-balance"
          >
            {title}
          </h2>
          {description && (
            <p className="mt-2 max-w-[60ch] text-pretty text-muted-foreground">
              {description}
            </p>
          )}
        </div>
        <div className="flex shrink-0 flex-wrap gap-3">
          <Button asChild size="lg">
            <a href={action.href}>{action.label}</a>
          </Button>
          {secondary && (
            <Button asChild size="lg" variant="outline">
              <a href={secondary.href}>{secondary.label}</a>
            </Button>
          )}
        </div>
      </div>
    </section>
  )
}
