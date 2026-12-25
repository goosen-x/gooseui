import { type ReactNode, useId } from "react"
import { cn } from "@/lib/utils"
import { DemoLogo } from "@/registry/gooseui/blocks/brand/demo-logo"

export type LogoRowItem = {
  id: string
  name: string
  /** Without a picture the name is shown as text, after the mark if there is one */
  image?: string
  mark?: ReactNode
  href?: string
}
export type LogoRowProps = {
  title?: ReactNode
  items?: LogoRowItem[]
  className?: string
}

const demo: LogoRowItem[] = [
  { id: "studio", name: "Studio", mark: <DemoLogo className="size-6" /> },
  { id: "cloud", name: "Cloud", mark: <DemoLogo className="size-6" /> },
  { id: "pay", name: "Pay", mark: <DemoLogo className="size-6" /> },
  { id: "maps", name: "Maps", mark: <DemoLogo className="size-6" /> },
  { id: "care", name: "Care", mark: <DemoLogo className="size-6" /> },
]

/** Clients, partners or integrations in one quiet row. */
export function LogoRow({
  title = "Products by Arkelmo",
  items = demo,
  className,
}: LogoRowProps = {}) {
  const id = useId()
  return (
    <section
      aria-labelledby={title ? id : undefined}
      className={cn(
        "@container flex flex-wrap items-center gap-x-12 gap-y-6",
        className,
      )}
    >
      {title && (
        <p id={id} className="max-w-[22ch] text-balance text-muted-foreground">
          {title}
        </p>
      )}
      <ul
        className={cn(
          "flex flex-1 basis-64 flex-wrap items-center gap-x-10 gap-y-5",
          // Three logos and more take the whole line on wide screens.
          items.length > 2 && "@4xl:justify-between",
        )}
      >
        {items.map(({ id, name, image, mark, href }) => {
          const logo = image ? (
            <img
              src={image}
              alt={name}
              loading="lazy"
              className="h-8 w-auto max-w-40 object-contain"
            />
          ) : (
            <span className="flex items-center gap-2 text-xl font-semibold tracking-tight whitespace-nowrap">
              {mark}
              {name}
            </span>
          )
          return (
            <li key={id}>
              {href ? (
                <a
                  href={href}
                  className="rounded-sm transition-colors hover:text-primary focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"
                >
                  {logo}
                </a>
              ) : (
                logo
              )}
            </li>
          )
        })}
      </ul>
    </section>
  )
}
