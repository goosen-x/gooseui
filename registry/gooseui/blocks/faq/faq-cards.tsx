import { type ReactNode, useId } from "react"
import { cn } from "@/lib/utils"
import { Button } from "@/registry/gooseui/ui/button"
import { DetailsAccordionItem } from "@/registry/gooseui/ui/details-accordion"

export type FaqCardsProps = {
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
  {
    question: "How do I pay?",
    answer: "By card or in cash after you have checked the work.",
  },
]

/** Centered questions, each in its own card. One stays open at a time. */
export function FaqCards({
  title = "Questions",
  description,
  items = demo,
  action,
  className,
}: FaqCardsProps = {}) {
  const id = useId()
  return (
    <section
      aria-labelledby={title ? id : undefined}
      className={cn("@container mx-auto max-w-3xl", className)}
    >
      <div className="text-center">
        {title && (
          <h2
            id={id}
            className="mb-8 text-3xl font-semibold tracking-tight text-balance @3xl:text-5xl"
          >
            {title}
          </h2>
        )}
        {description && (
          <p className="mx-auto mb-10 max-w-[52ch] text-lg text-pretty text-muted-foreground">
            {description}
          </p>
        )}
      </div>
      <div className="grid gap-3">
        {items.map(({ question, answer }, index) => (
          <DetailsAccordionItem
            key={question}
            variant="card"
            name={id}
            title={<h3 className="text-lg leading-snug">{question}</h3>}
            defaultOpen={index === 0}
          >
            <p className="max-w-[64ch] text-base text-pretty">{answer}</p>
          </DetailsAccordionItem>
        ))}
      </div>
      {action && (
        <div className="mt-8 text-center">
          <Button asChild size="lg" variant="outline">
            <a href={action.href}>{action.label}</a>
          </Button>
        </div>
      )}
    </section>
  )
}
