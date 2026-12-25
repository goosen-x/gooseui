import { type ReactNode, useId } from "react"
import { cn } from "@/lib/utils"
import { DemoLogo } from "@/registry/gooseui/blocks/brand/demo-logo"

export type LogoGridProps = {
  title?: ReactNode
  /** Without a picture the name is shown as text, after the mark if there is one */
  items?: {
    id: string
    name: string
    image?: string
    mark?: ReactNode
    href?: string
  }[]
  className?: string
}

const demo = [
  { id: "studio", name: "Studio", mark: <DemoLogo className="size-6" /> },
  { id: "cloud", name: "Cloud", mark: <DemoLogo className="size-6" /> },
  { id: "pay", name: "Pay", mark: <DemoLogo className="size-6" /> },
  { id: "maps", name: "Maps", mark: <DemoLogo className="size-6" /> },
  { id: "care", name: "Care", mark: <DemoLogo className="size-6" /> },
  { id: "labs", name: "Labs", mark: <DemoLogo className="size-6" /> },
]

function Logo({
  name,
  image,
  mark,
}: {
  name: string
  image?: string
  mark?: ReactNode
}) {
  return image ? (
    <img
      src={image}
      alt={name}
      loading="lazy"
      className="h-8 w-auto max-w-40 object-contain"
    />
  ) : (
    <span className="flex items-center gap-2 text-xl font-semibold tracking-tight">
      {mark}
      {name}
    </span>
  )
}

// Full rows for the usual counts.
const columns: Record<number, string> = {
  4: "@3xl:grid-cols-4",
  5: "@3xl:grid-cols-5",
  8: "@3xl:grid-cols-4",
  10: "@3xl:grid-cols-5",
  12: "@3xl:grid-cols-4",
}

/** Logos in equal cells split by thin lines. */
export function LogoGrid({
  title = "Products by Arkelmo",
  items = demo,
  className,
}: LogoGridProps = {}) {
  const id = useId()
  const cell =
    "flex min-h-24 w-full items-center justify-center p-5 text-center @3xl:min-h-32"
  return (
    <section
      aria-labelledby={title ? id : undefined}
      className={cn("@container", className)}
    >
      {title && (
        <p
          id={id}
          className="mb-8 text-center text-lg text-balance text-muted-foreground"
        >
          {title}
        </p>
      )}
      <div className="overflow-hidden rounded-xl border">
        <ul
          className={cn(
            // Each cell draws its own lines, the outer ones are cut off.
            "-m-px grid grid-cols-2 *:-ms-px *:-mt-px *:border",
            columns[items.length] ?? "@3xl:grid-cols-3",
          )}
        >
          {items.map(({ id, href, ...logo }) => (
            <li
              key={id}
              className="min-w-0 odd:last:col-span-2 @3xl:odd:last:col-span-1"
            >
              {href ? (
                <a
                  href={href}
                  className={cn(
                    cell,
                    "transition-colors hover:bg-muted focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-ring",
                  )}
                >
                  <Logo {...logo} />
                </a>
              ) : (
                <div className={cell}>
                  <Logo {...logo} />
                </div>
              )}
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
