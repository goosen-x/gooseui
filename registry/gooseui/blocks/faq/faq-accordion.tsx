import { useId } from "react"
import { cn } from "@/lib/utils"
import { DetailsAccordionItem } from "@/registry/gooseui/ui/details-accordion"

const demoFaqs = [
  {
    question: "What is GooseUI?",
    answer:
      "GooseUI is an open-source library of React components built on top of shadcn/ui. Components are copied into your project, giving you full control over the code.",
  },
  {
    question: "How do I install components?",
    answer:
      "Use shadcn CLI: npx shadcn@latest add @gooseui/button. The component will be added to the components/ui folder of your project.",
  },
  {
    question: "Can I customize styles?",
    answer:
      "Yes, completely. Components use Tailwind CSS and CSS variables. You can change any styles since the code is in your project.",
  },
  {
    question: "What technologies are used?",
    answer:
      "React, TypeScript, Tailwind CSS, Radix UI for accessibility, and CSS variables for theming. All modern and well-maintained.",
  },
  {
    question: "Is it free?",
    answer:
      "Yes, GooseUI is completely free and open source. Use it in personal and commercial projects without restrictions.",
  },
  {
    question: "Is it compatible with shadcn/ui?",
    answer:
      "Yes, GooseUI is built on the same architecture as shadcn/ui. You can use components from both libraries in one project.",
  },
]

interface FAQItem {
  question: string
  answer: string
}

interface FAQAccordionProps {
  items?: FAQItem[]
  className?: string
}

/** Numbered questions. Native details, so it works without JavaScript. */
export function FAQAccordion({
  items = demoFaqs,
  className,
}: FAQAccordionProps) {
  const name = useId()
  return (
    <div className={cn("mx-auto max-w-4xl space-y-3", className)}>
      {items.map((item, index) => (
        <DetailsAccordionItem
          key={item.question}
          variant="framed"
          name={name}
          defaultOpen={index === 0}
          marker={
            <span className="text-muted-foreground group-open:text-primary">
              {String(index + 1).padStart(2, "0")}
            </span>
          }
          title={<h3 className="font-medium">{item.question}</h3>}
        >
          <p className="max-w-[68ch] text-base text-pretty">{item.answer}</p>
        </DetailsAccordionItem>
      ))}
    </div>
  )
}

export type { FAQItem, FAQAccordionProps }
