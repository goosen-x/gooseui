import type * as React from "react"
import { cn } from "@/lib/utils"

/**
 * The answer of a screen in one phrase: all is well, what is wrong, or why it is
 * too early to say. It stands first, before numbers and tables. Server component,
 * no JavaScript.
 *
 * Every tone has its own icon and a word for screen readers, so colour is never
 * the only sign. If the answer changes while the page is open, pass role="status":
 * screen readers will read the new one.
 */

// One path per icon, on the 24 x 24 grid of Lucide
const CIRCLE = "M12 2a10 10 0 1 0 0 20 10 10 0 1 0 0-20z"

const tones = {
  success: {
    word: "Good",
    color: "text-success",
    icon: `${CIRCLE}M9 12l2 2 4-4`,
  },
  warning: {
    word: "Warning",
    color: "text-warning",
    icon: "M21.7 18l-8-14a2 2 0 0 0-3.4 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.7-3zM12 9v4M12 17h.01",
  },
  danger: {
    word: "Problem",
    color: "text-destructive",
    icon: "M15.3 2a2 2 0 0 1 1.4.6l4.7 4.7a2 2 0 0 1 .6 1.4v6.6a2 2 0 0 1-.6 1.4l-4.7 4.7a2 2 0 0 1-1.4.6H8.7a2 2 0 0 1-1.4-.6l-4.7-4.7a2 2 0 0 1-.6-1.4V8.7a2 2 0 0 1 .6-1.4l4.7-4.7A2 2 0 0 1 8.7 2zM12 8v4M12 16h.01",
  },
  question: {
    word: "Question",
    color: "text-info",
    icon: `${CIRCLE}M9.1 9a3 3 0 0 1 5.8 1c0 2-3 3-3 3M12 17h.01`,
  },
  pending: {
    word: "Waiting",
    color: "text-muted-foreground",
    icon: "M5 22h14M5 2h14M17 22v-4.2a2 2 0 0 0-.6-1.4L12 12l-4.4 4.4a2 2 0 0 0-.6 1.4V22M7 2v4.2a2 2 0 0 0 .6 1.4L12 12l4.4-4.4a2 2 0 0 0 .6-1.4V2",
  },
} as const

export type StatusHeadlineTone = keyof typeof tones

export type StatusHeadlineProps = Omit<
  React.ComponentProps<"div">,
  "title" | "children"
> & {
  /** "question" needs an answer from a person, "pending" cannot tell yet */
  tone: StatusHeadlineTone
  /** The answer in one phrase */
  title: React.ReactNode
  /** Why it is so or what to do, under the title */
  description?: React.ReactNode
  /** Level of the heading */
  as?: "h1" | "h2" | "h3" | "h4" | "h5" | "h6"
  /** One button or link. It moves under the text when there is no room beside it */
  action?: React.ReactNode
  /** Your icon instead of the icon of the tone */
  icon?: React.ReactNode
  /** Word for the tone, read aloud before the title. An empty string turns it off */
  toneLabel?: string
}

export function StatusHeadline({
  tone,
  title,
  description,
  as: Heading = "h2",
  action,
  icon,
  toneLabel = tones[tone].word,
  className,
  ...props
}: StatusHeadlineProps) {
  return (
    <div
      data-slot="status-headline"
      data-tone={tone}
      className={cn("flex items-start gap-3", className)}
      {...props}
    >
      {/* As tall as one line of the title, so it stays with the first line */}
      <span
        aria-hidden="true"
        className={cn(
          "flex h-8 shrink-0 items-center [&>svg]:size-7",
          tones[tone].color,
        )}
      >
        {icon ?? (
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d={tones[tone].icon} />
          </svg>
        )}
      </span>
      <div className="flex min-w-0 flex-1 flex-wrap items-start gap-x-6 gap-y-3">
        <div className="min-w-0 grow basis-80">
          <Heading className="text-2xl font-semibold tracking-tight text-balance wrap-anywhere">
            {toneLabel && <span className="sr-only">{toneLabel}: </span>}
            {title}
          </Heading>
          {description && (
            <div className="mt-1 max-w-prose text-pretty text-muted-foreground">
              {description}
            </div>
          )}
        </div>
        {action && <div className="max-w-full">{action}</div>}
      </div>
    </div>
  )
}
