import { type ReactNode, useId } from "react"
import { cn } from "@/lib/utils"

export type NumbersPanelProps = {
  title?: ReactNode
  description?: ReactNode
  /** From two to four */
  items?: { id: string; value: string; label: string }[]
  /** Where the numbers come from */
  note?: ReactNode
  className?: string
}

const demo = [
  { id: "group", value: "6", label: "people in a group" },
  { id: "time", value: "2 h", label: "at the wheel" },
  { id: "ready", value: "14", label: "days until your bowl is ready" },
]

/** Numbers in one frame. On phones each takes a single compact row. */
export function NumbersPanel({
  title,
  description,
  items = demo,
  note,
  className,
}: NumbersPanelProps = {}) {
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
      <dl className="grid divide-y rounded-xl border bg-card text-card-foreground @3xl:auto-cols-fr @3xl:grid-flow-col @3xl:divide-x @3xl:divide-y-0">
        {items.map((item) => (
          <div
            key={item.id}
            className="flex flex-row-reverse items-center justify-end gap-5 p-6 @3xl:flex-col-reverse @3xl:justify-end @3xl:gap-3 @3xl:py-10 @3xl:text-center"
          >
            <dt className="text-pretty text-muted-foreground">{item.label}</dt>
            <dd className="min-w-20 shrink-0 text-4xl leading-none font-semibold tracking-tight whitespace-nowrap text-primary tabular-nums @3xl:text-5xl">
              {item.value}
            </dd>
          </div>
        ))}
      </dl>
      {note && <p className="mt-6 text-sm text-muted-foreground">{note}</p>}
    </section>
  )
}
