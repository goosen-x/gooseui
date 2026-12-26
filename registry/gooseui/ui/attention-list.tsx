import * as React from "react"
import { Slot } from "@/lib/slot"
import { cn } from "@/lib/utils"

/**
 * What needs attention, one row per case: what happened, what it leads to and
 * where to go. Server component, no JavaScript: a long list folds with <details>.
 *
 * With `href` or `asChild` the link of the title covers the whole row, so keep
 * other links and buttons out of such a row.
 */

// One path per icon, on the 24 x 24 grid of Lucide
const tones = {
  danger: {
    word: "Urgent",
    color: "text-destructive",
    icon: "M15.3 2a2 2 0 0 1 1.4.6l4.7 4.7a2 2 0 0 1 .6 1.4v6.6a2 2 0 0 1-.6 1.4l-4.7 4.7a2 2 0 0 1-1.4.6H8.7a2 2 0 0 1-1.4-.6l-4.7-4.7a2 2 0 0 1-.6-1.4V8.7a2 2 0 0 1 .6-1.4l4.7-4.7A2 2 0 0 1 8.7 2zM12 8v4M12 16h.01",
  },
  warning: {
    word: "Warning",
    color: "text-warning",
    icon: "M21.7 18l-8-14a2 2 0 0 0-3.4 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.7-3zM12 9v4M12 17h.01",
  },
  info: {
    word: "Question",
    color: "text-info",
    icon: "M12 2a10 10 0 1 0 0 20 10 10 0 1 0 0-20zM9.1 9a3 3 0 0 1 5.8 1c0 2-3 3-3 3M12 17h.01",
  },
} as const

function Icon({ path, className }: { path: string; className?: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={cn("shrink-0", className)}
    >
      <path d={path} />
    </svg>
  )
}

export type AttentionListProps = React.ComponentProps<"ul"> & {
  /** Rows in sight. The rest opens with a click, so put the most serious first */
  limit?: number
  /** Text of the button that opens the rest */
  moreLabel?: (count: number) => React.ReactNode
  /** Text of the same button when the rest is open */
  lessLabel?: React.ReactNode
}

function AttentionList({
  limit,
  moreLabel = (count) => `Show ${count} more`,
  lessLabel = "Show less",
  className,
  children,
  ...props
}: AttentionListProps) {
  const rows = React.Children.toArray(children)
  const rest = limit === undefined ? [] : rows.slice(limit)
  // Nothing needs attention: no empty frame
  if (!rows.length) return null
  return (
    <ul
      // Safari drops the list role together with the markers
      role="list"
      data-slot="attention-list"
      className={cn(
        "@container w-full divide-y overflow-hidden rounded-xl border bg-card text-card-foreground shadow-sm",
        className,
      )}
      {...props}
    >
      {rows.slice(0, limit)}
      {rest.length > 0 && (
        <li>
          <details className="group/more">
            <summary className="flex cursor-pointer list-none items-center gap-1.5 rounded-xl px-4 py-3 text-sm text-muted-foreground outline-none transition-colors hover:text-foreground focus-visible:inset-ring-[3px] focus-visible:inset-ring-ring/50 motion-reduce:transition-none [&::-webkit-details-marker]:hidden">
              <span className="group-open/more:hidden">
                {moreLabel(rest.length)}
              </span>
              <span className="hidden group-open/more:inline">{lessLabel}</span>
              <Icon
                path="m6 9 6 6 6-6"
                className="size-4 transition-transform group-open/more:rotate-180 motion-reduce:transition-none"
              />
            </summary>
            <ul role="list" className="divide-y border-t">
              {rest}
            </ul>
          </details>
        </li>
      )}
    </ul>
  )
}

export type AttentionItemProps = Omit<React.ComponentProps<"li">, "title"> & {
  tone?: keyof typeof tones
  /** What happened. With asChild the title is the text of your link */
  title?: React.ReactNode
  /** What it leads to or what to do */
  note?: React.ReactNode
  /** Where the link goes, a word before the arrow. A narrow list keeps only the arrow */
  action?: React.ReactNode
  /** Makes the whole row a link */
  href?: string
  /** The child is your own link, such as Link of your framework, with the title inside */
  asChild?: boolean
  /** Word for the tone, read aloud before the title */
  toneLabel?: string
}

function AttentionItem({
  tone = "warning",
  title,
  note,
  action,
  href,
  asChild = false,
  toneLabel = tones[tone].word,
  className,
  children,
  ...props
}: AttentionItemProps) {
  const linked = asChild || href !== undefined
  // The link covers the whole row and draws the focus ring inside it
  const link =
    "cursor-pointer outline-none after:absolute after:inset-0 after:rounded-xl focus-visible:after:inset-ring-[3px] focus-visible:after:inset-ring-ring/50"
  return (
    <li
      data-slot="attention-item"
      data-tone={tone}
      className={cn(
        "group/row relative flex items-start gap-3 px-4 py-3",
        linked &&
          "transition-colors hover:bg-accent/50 motion-reduce:transition-none",
        className,
      )}
      {...props}
    >
      <Icon
        path={tones[tone].icon}
        className={cn("mt-0.5 size-5", tones[tone].color)}
      />
      <div className="min-w-0 flex-1">
        <p className="font-medium text-pretty wrap-anywhere">
          <span className="sr-only">{toneLabel}: </span>
          {asChild ? (
            <Slot className={link}>{children}</Slot>
          ) : linked ? (
            <a href={href} className={link}>
              {title}
            </a>
          ) : (
            title
          )}
        </p>
        {note && (
          <div className="text-sm text-pretty text-muted-foreground wrap-anywhere">
            {note}
          </div>
        )}
      </div>
      {(action || linked) && (
        <span
          className={cn(
            "mt-0.5 flex shrink-0 items-center gap-1.5 text-sm text-muted-foreground",
            linked && "group-hover/row:text-foreground",
          )}
        >
          <span className={cn(linked && "hidden @md:inline")}>{action}</span>
          {linked && (
            <Icon
              path="M5 12h14M13 6l6 6-6 6"
              className="size-4 transition-transform group-hover/row:translate-x-0.5 motion-reduce:transition-none rtl:-scale-x-100 rtl:group-hover/row:-translate-x-0.5"
            />
          )}
        </span>
      )}
    </li>
  )
}

export { AttentionList, AttentionItem }
