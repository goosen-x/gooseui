import { type ReactNode, useId } from "react"
import { cn } from "@/lib/utils"
import { Button } from "@/registry/gooseui/ui/button"

export type FaqColumnsProps = {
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

/** Short answers that are always open. Nothing to click. */
export function FaqColumns({
  title = "Questions",
  description,
  items = demo,
  action,
  className,
}: FaqColumnsProps = {}) {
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
      <div className="grid gap-x-16 gap-y-10 @3xl:grid-cols-2">
        {items.map(({ question, answer }) => (
          <div key={question} className="border-t pt-5">
            <h3 className="text-xl leading-snug font-semibold text-balance">
              {question}
            </h3>
            <p className="mt-3 max-w-[60ch] text-pretty text-muted-foreground">
              {answer}
            </p>
          </div>
        ))}
      </div>
      {action && (
        <Button asChild size="lg" variant="outline" className="mt-10">
          <a href={action.href}>{action.label}</a>
        </Button>
      )}
    </section>
  )
}
