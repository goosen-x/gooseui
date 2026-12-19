import { Plus } from "lucide-react"
import * as React from "react"
import styles from "./details-accordion.module.css"

const cx = (...names: (string | false | null | undefined)[]) =>
  names.filter(Boolean).join(" ")

export type DetailsAccordionVariant = "line" | "card" | "framed"

export type DetailsAccordionItemData = {
  id?: string
  title: React.ReactNode
  content: React.ReactNode
  defaultOpen?: boolean
}

export type DetailsAccordionProps = Omit<
  React.ComponentProps<"div">,
  "children"
> & {
  items: DetailsAccordionItemData[]
  /** Let several items stay open at once */
  multiple?: boolean
  /** Shared `name` for the exclusive mode. Generated when omitted */
  name?: string
  variant?: DetailsAccordionVariant
  /** Show 01, 02, … before every title. Meant for the "framed" variant */
  numbered?: boolean
  itemClassName?: string
}

export type DetailsAccordionItemProps = Omit<
  React.ComponentProps<"details">,
  "title" | "open"
> & {
  title: React.ReactNode
  /** Items with the same `name` close each other */
  name?: string
  defaultOpen?: boolean
  variant?: DetailsAccordionVariant
  /** Large label before the title, for example "01" */
  marker?: React.ReactNode
}

// The open/close height transition needs ::details-content and interpolate-size.
// Browsers without them skip these rules and toggle instantly.
export function DetailsAccordionItem({
  title,
  name,
  defaultOpen,
  variant = "line",
  marker,
  className,
  children,
  ...props
}: DetailsAccordionItemProps) {
  const framed = variant === "framed"
  const details = (
    <details
      {...props}
      name={name}
      open={defaultOpen}
      data-variant={variant}
      className={cx(styles.item, className)}
    >
      <summary className={styles.summary}>
        <span className={styles.heading}>
          {marker != null && <span className={styles.marker}>{marker}</span>}
          <span className={styles.title}>{title}</span>
        </span>
        <span aria-hidden="true" className={styles.icon}>
          <Plus className={styles.plus} />
        </span>
      </summary>
      <div data-marker={marker != null || undefined} className={styles.content}>
        {children}
      </div>
    </details>
  )

  if (!framed) return details
  return <div className={styles.frame}>{details}</div>
}

export function DetailsAccordion({
  items,
  multiple = false,
  name: nameProp,
  variant = "line",
  numbered = false,
  className,
  itemClassName,
  ...props
}: DetailsAccordionProps) {
  const autoName = React.useId()
  const name = multiple ? undefined : (nameProp ?? `accordion-${autoName}`)
  return (
    <div
      {...props}
      data-slot="details-accordion"
      data-variant={variant}
      className={cx(styles.root, className)}
    >
      {items.map((item, index) => (
        <DetailsAccordionItem
          key={item.id ?? index}
          id={item.id}
          name={name}
          title={item.title}
          defaultOpen={item.defaultOpen}
          variant={variant}
          marker={numbered ? String(index + 1).padStart(2, "0") : undefined}
          className={itemClassName}
        >
          {item.content}
        </DetailsAccordionItem>
      ))}
    </div>
  )
}
