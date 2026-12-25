import type { ReactNode } from "react"
import { cn } from "@/lib/utils"
import { DemoLogo } from "@/registry/gooseui/blocks/brand/demo-logo"

type FooterLink = { label: string; href: string }
export type FooterLineProps = {
  brand?: string
  homeHref?: string
  logo?: ReactNode
  links?: FooterLink[]
  contacts?: FooterLink[]
  note?: ReactNode
  /** Links next to the note, such as the privacy policy */
  legal?: FooterLink[]
  labels?: Partial<typeof defaultLabels>
  className?: string
}

const defaultLabels = { links: "Sections", legal: "Documents" }
const link =
  "inline-block rounded-sm py-1 underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"

function Links({
  items,
  label,
  className,
}: {
  items: FooterLink[]
  label: string
  className?: string
}) {
  return (
    <nav aria-label={label}>
      <ul className={cn("flex flex-wrap gap-x-7", className)}>
        {items.map((item) => (
          <li key={item.href}>
            <a href={item.href} className={link}>
              {item.label}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  )
}

/** The smallest footer: a name, a few links and a phone in one line. */
export function FooterLine({
  brand = "Arkelmo",
  homeHref = "/",
  logo = <DemoLogo className="size-6" />,
  links = [
    { label: "Menu", href: "#menu" },
    { label: "About us", href: "#about" },
    { label: "Questions", href: "#faq" },
  ],
  contacts = [{ label: "+1 202 555 0147", href: "tel:+12025550147" }],
  note = `© ${brand}`,
  legal = [],
  labels,
  className,
}: FooterLineProps = {}) {
  const text = { ...defaultLabels, ...labels }
  return (
    <footer className={cn("@container border-t bg-background", className)}>
      <div className="mx-auto max-w-6xl px-5 py-8">
        <div className="flex flex-col gap-x-10 gap-y-5 @4xl:flex-row @4xl:items-center @4xl:justify-between">
          <a
            href={homeHref}
            className="inline-flex items-center gap-2.5 self-start rounded-sm text-lg font-semibold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring @4xl:self-auto"
          >
            {logo}
            {brand}
          </a>
          <Links items={links} label={text.links} />
          {contacts.map((contact) => (
            <a
              key={contact.href}
              href={contact.href}
              className={cn(link, "self-start font-semibold @4xl:self-auto")}
            >
              {contact.label}
            </a>
          ))}
        </div>
        <div className="mt-6 flex flex-wrap items-baseline justify-between gap-x-8 gap-y-1 text-sm text-muted-foreground">
          <p>{note}</p>
          {legal.length > 0 && <Links items={legal} label={text.legal} />}
        </div>
      </div>
    </footer>
  )
}
