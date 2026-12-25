import { type ReactNode, useId } from "react"
import { cn } from "@/lib/utils"

export type NumbersBesideProps = {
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

/** Text on the left, numbers on the right. */
export function NumbersBeside({
  title = "A small studio",
  description = "We keep groups short, so everyone leaves with a bowl of their own.",
  items = demo,
  note,
  className,
}: NumbersBesideProps = {}) {
  const id = useId()
  return (
    <section
      aria-labelledby={title ? id : undefined}
      className={cn("@container", className)}
    >
      <div className="grid gap-x-16 gap-y-10 @4xl:grid-cols-2">
        <div>
          {title && (
            <h2
              id={id}
              className="mb-8 text-3xl font-semibold tracking-tight text-balance @3xl:text-5xl"
            >
              {title}
            </h2>
          )}
          {description && (
            <p className="max-w-[48ch] text-lg text-pretty text-muted-foreground">
              {description}
            </p>
          )}
          {note && <p className="mt-4 text-sm text-muted-foreground">{note}</p>}
        </div>
        <dl
          className={cn(
            "grid content-start gap-x-8 gap-y-10",
            items.length % 2 === 0 && "@md:grid-cols-2",
          )}
        >
          {items.map((item) => (
            <div
              key={item.id}
              className="flex flex-col-reverse justify-end border-s-2 border-primary ps-5"
            >
              <dt className="mt-2 text-pretty text-muted-foreground">
                {item.label}
              </dt>
              <dd className="text-5xl leading-none font-semibold tracking-tight tabular-nums">
                {item.value}
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  )
}
