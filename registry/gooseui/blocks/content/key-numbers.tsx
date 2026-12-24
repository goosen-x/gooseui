import { type ReactNode, useId } from "react"
import { cn } from "@/lib/utils"

export type KeyNumber = { id: string; value: string; label: string }
export type KeyNumbersProps = {
  title?: ReactNode
  /** From two to four */
  items?: KeyNumber[]
  /** Where the numbers come from */
  note?: ReactNode
  className?: string
}

const demo: KeyNumber[] = [
  { id: "group", value: "6", label: "people in a group" },
  { id: "time", value: "2 h", label: "at the wheel" },
  { id: "ready", value: "14", label: "days until your bowl is ready" },
]
const columns: Record<number, string> = {
  2: "@2xl:grid-cols-2",
  3: "@2xl:grid-cols-3",
  4: "@md:grid-cols-2 @4xl:grid-cols-4",
}

/** A few large numbers with a caption under each. */
export function KeyNumbers({
  title,
  items = demo,
  note,
  className,
}: KeyNumbersProps = {}) {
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
      <dl className={cn("grid gap-x-10 gap-y-8", columns[items.length])}>
        {items.map((item) => (
          <div
            key={item.id}
            className="flex flex-col-reverse justify-end border-t-2 border-primary pt-4"
          >
            <dt className="mt-2 max-w-[28ch] text-lg text-pretty text-muted-foreground">
              {item.label}
            </dt>
            <dd className="text-5xl leading-none font-semibold tracking-tight tabular-nums @4xl:text-6xl">
              {item.value}
            </dd>
          </div>
        ))}
      </dl>
      {note && <p className="mt-6 text-sm text-muted-foreground">{note}</p>}
    </section>
  )
}
