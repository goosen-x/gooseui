import { type ReactNode, useId } from "react"
import { cn } from "@/lib/utils"
import { Button } from "@/registry/gooseui/ui/button"
import { DetailsAccordion } from "@/registry/gooseui/ui/details-accordion"

export type FaqSplitProps = {
  title?: ReactNode
  description?: ReactNode
  items?: { question: string; answer: string }[]
  /** For those who did not find an answer */
  action?: { label: string; href: string }
  className?: string
}

const demo = [
  {
    question: "Do I have to be at home?",
    answer:
      "Only at the start and at the end. You can also leave the keys with the concierge.",
  },
  {
    question: "Do you bring your own supplies?",
    answer: "Yes, both the detergents and the vacuum cleaner.",
  },
  {
    question: "Can I move the visit?",
    answer: "Yes, free of charge, if you tell us a day before.",
  },
]

/** Questions beside the title. Native details, so it works without JavaScript. */
export function FaqSplit({
  title = "Questions",
  description,
  items = demo,
  action,
  className,
}: FaqSplitProps = {}) {
  const id = useId()
  return (
    <section
      aria-labelledby={title ? id : undefined}
      className={cn("@container", className)}
    >
      <div className="grid gap-x-16 gap-y-8 @4xl:grid-cols-[2fr_3fr]">
        <div>
          {title && (
            <h2
              id={id}
              className="text-3xl font-semibold tracking-tight text-balance @3xl:text-5xl"
            >
              {title}
            </h2>
          )}
          {description && (
            <p className="mt-6 max-w-[44ch] text-lg text-pretty text-muted-foreground">
              {description}
            </p>
          )}
          {action && (
            <Button asChild variant="outline" size="lg" className="mt-6">
              <a href={action.href}>{action.label}</a>
            </Button>
          )}
        </div>
        <DetailsAccordion
          items={items.map(({ question, answer }) => ({
            title: <h3 className="text-lg leading-snug">{question}</h3>,
            content: answer,
          }))}
        />
      </div>
    </section>
  )
}
