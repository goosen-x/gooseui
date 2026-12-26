import * as React from "react"
import { Slot } from "@/lib/slot"
import styles from "./attention-list.module.css"

/**
 * What needs attention, one row per case: what happened, what it leads to and
 * where to go. Server component, no JavaScript: a long list folds with <details>.
 *
 * With `href` or `asChild` the link of the title covers the whole row, so nothing
 * else in it can be clicked. A row that needs a button takes `action` and no link.
 */

// One path per icon, on the 24 x 24 grid of Lucide
const tones = {
  danger: {
    word: "Urgent",
    icon: "M15.3 2a2 2 0 0 1 1.4.6l4.7 4.7a2 2 0 0 1 .6 1.4v6.6a2 2 0 0 1-.6 1.4l-4.7 4.7a2 2 0 0 1-1.4.6H8.7a2 2 0 0 1-1.4-.6l-4.7-4.7a2 2 0 0 1-.6-1.4V8.7a2 2 0 0 1 .6-1.4l4.7-4.7A2 2 0 0 1 8.7 2zM12 8v4M12 16h.01",
  },
  warning: {
    word: "Warning",
    icon: "M21.7 18l-8-14a2 2 0 0 0-3.4 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.7-3zM12 9v4M12 17h.01",
  },
  question: {
    word: "Question",
    icon: "M12 2a10 10 0 1 0 0 20 10 10 0 1 0 0-20zM9.1 9a3 3 0 0 1 5.8 1c0 2-3 3-3 3M12 17h.01",
  },
} as const

const cx = (...names: (string | false | null | undefined)[]) =>
  names.filter(Boolean).join(" ")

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
      className={className}
    >
      <path d={path} />
    </svg>
  )
}

/** Rows inside a fragment are rows of the list too */
function flat(children: React.ReactNode): React.ReactNode[] {
  return React.Children.toArray(children).flatMap((child) => {
    if (
      !React.isValidElement<React.PropsWithChildren>(child) ||
      child.type !== React.Fragment
    )
      return [child]
    return flat(child.props.children).map((row) =>
      React.isValidElement(row)
        ? React.cloneElement(row, { key: `${child.key}${row.key}` })
        : row,
    )
  })
}

export type AttentionListProps = React.ComponentProps<"ul"> & {
  /**
   * Rows in sight, the rest opens with a click. Put the most serious first. A row
   * that renders nothing is counted too, so leave out what is fine before the list
   */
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
  const rows = flat(children)
  const shown = limit !== undefined && limit >= 0 ? limit : rows.length
  const rest = rows.slice(shown)
  // Nothing needs attention: no empty frame
  if (!rows.length) return null
  return (
    <ul
      // Safari drops the list role together with the markers
      role="list"
      data-slot="attention-list"
      className={cx(styles.list, className)}
      {...props}
    >
      {rows.slice(0, shown)}
      {rest.length > 0 && (
        <li>
          <details>
            <summary className={styles.summary}>
              <span className={styles.more}>{moreLabel(rest.length)}</span>
              <span className={styles.less}>{lessLabel}</span>
              <Icon path="m6 9 6 6 6-6" className={styles.chevron} />
            </summary>
            <ul role="list" className={styles.rest}>
              {rest}
            </ul>
          </details>
        </li>
      )}
    </ul>
  )
}

export type AttentionItemProps = Omit<
  React.ComponentProps<"li">,
  "title" | "children"
> & {
  tone?: keyof typeof tones
  /** What it leads to or what to do */
  description?: React.ReactNode
  /** Word for the tone, read aloud before the title. An empty string turns it off */
  toneLabel?: string
} & (
    | {
        /** What happened */
        title: React.ReactNode
        /** Makes the whole row a link */
        href?: string
        /** Where the link goes, a word before the arrow. A narrow list keeps only the arrow */
        linkLabel?: React.ReactNode
        action?: never
        asChild?: false
        children?: never
      }
    | {
        title: React.ReactNode
        /** A button or a link of a row that is not a link itself */
        action?: React.ReactNode
        href?: never
        linkLabel?: never
        asChild?: false
        children?: never
      }
    | {
        /** The child is your own link, such as Link of your framework, with the title inside */
        asChild: true
        children: React.ReactElement
        linkLabel?: React.ReactNode
        title?: never
        href?: never
        action?: never
      }
  )

function AttentionItem({
  tone = "warning",
  title,
  description,
  href,
  linkLabel,
  action,
  asChild = false,
  toneLabel = tones[tone].word,
  className,
  children,
  ...props
}: AttentionItemProps) {
  const linked = asChild || href !== undefined
  const word = toneLabel && <span className={styles.hidden}>{toneLabel}: </span>
  // Inside the link the word belongs to its name: people who jump from link to link hear it
  const own =
    React.isValidElement<React.PropsWithChildren>(children) &&
    // NavLink of React Router may take a function
    typeof children.props.children !== "function"
      ? React.cloneElement(
          children,
          undefined,
          word,
          ...React.Children.toArray(children.props.children),
        )
      : children
  return (
    <li
      data-slot="attention-item"
      data-tone={tone}
      className={cx(styles.item, linked && styles.linked, className)}
      {...props}
    >
      <Icon path={tones[tone].icon} className={styles.icon} />
      <div className={styles.body}>
        <div className={styles.text}>
          <div className={styles.title}>
            {asChild ? (
              <>
                {own === children && word}
                <Slot className={styles.link}>{own}</Slot>
              </>
            ) : linked ? (
              <a href={href} className={styles.link}>
                {word}
                {title}
              </a>
            ) : (
              <>
                {word}
                {title}
              </>
            )}
          </div>
          {description && (
            <div className={styles.description}>{description}</div>
          )}
        </div>
        {linked ? (
          <span className={styles.end}>
            {linkLabel && <span className={styles.word}>{linkLabel}</span>}
            <Icon path="M5 12h14M13 6l6 6-6 6" className={styles.arrow} />
          </span>
        ) : (
          action && <div className={styles.action}>{action}</div>
        )}
      </div>
    </li>
  )
}

export { AttentionList, AttentionItem }
