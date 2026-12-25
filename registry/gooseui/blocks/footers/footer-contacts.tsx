import { type ReactNode, useId } from "react"
import { cn } from "@/lib/utils"
import { DemoLogo } from "@/registry/gooseui/blocks/brand/demo-logo"

type FooterLink = { label: string; href: string }
export type FooterContactsProps = {
  brand?: string
  homeHref?: string
  logo?: ReactNode
  description?: string
  links?: FooterLink[]
  /** Phone and e-mail, shown large */
  contacts?: FooterLink[]
  address?: string
  hours?: string
  note?: ReactNode
  /** Links next to the note, such as the privacy policy */
  legal?: FooterLink[]
  labels?: Partial<typeof defaultLabels>
  className?: string
}

const defaultLabels = {
  links: "Sections",
  contacts: "Contacts",
  legal: "Documents",
}
const focus =
  "rounded-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"

/** For a local business: the phone, address and hours come first. */
export function FooterContacts({
  brand = "Arkelmo",
  homeHref = "/",
  logo = <DemoLogo />,
  description = "Coffee roasted next door.",
  links = [
    { label: "Menu", href: "#menu" },
    { label: "Beans", href: "#beans" },
    { label: "About us", href: "#about" },
    { label: "Questions", href: "#faq" },
  ],
  contacts = [
    { label: "+1 202 555 0147", href: "tel:+12025550147" },
    { label: "hello@arkelmo.example", href: "mailto:hello@arkelmo.example" },
  ],
  address = "12 Baker Street",
  hours = "Every day from 8 am to 9 pm",
  note = `© ${brand}`,
  legal = [],
  labels,
  className,
}: FooterContactsProps = {}) {
  const id = useId()
  const text = { ...defaultLabels, ...labels }
  return (
    <footer className={cn("@container border-t bg-background", className)}>
      <div className="mx-auto max-w-6xl px-5 py-12 @3xl:py-16">
        <div className="grid gap-x-12 gap-y-10 @3xl:grid-cols-[4fr_3fr_5fr]">
          <div>
            <a
              href={homeHref}
              className={cn(
                "inline-flex items-center gap-2.5 text-xl font-semibold",
                focus,
              )}
            >
              {logo}
              {brand}
            </a>
            {description && (
              <p className="mt-3 max-w-[34ch] text-pretty text-muted-foreground">
                {description}
              </p>
            )}
          </div>
          <nav aria-labelledby={`${id}links`}>
            <p id={`${id}links`} className="mb-2 text-sm text-muted-foreground">
              {text.links}
            </p>
            <ul>
              {links.map((link) => (
                <li key={link.href}>
                  <a
                    href={link.href}
                    className={cn(
                      "inline-block py-1 underline-offset-4 hover:underline",
                      focus,
                    )}
                  >
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
          {(contacts.length > 0 || address || hours) && (
            <address className="not-italic">
              <p className="mb-2 text-sm text-muted-foreground">
                {text.contacts}
              </p>
              {contacts.map((contact) => (
                <p key={contact.href}>
                  <a
                    href={contact.href}
                    className={cn(
                      "inline-block py-0.5 text-2xl font-semibold tracking-tight underline-offset-4 wrap-anywhere hover:underline",
                      focus,
                    )}
                  >
                    {contact.label}
                  </a>
                </p>
              ))}
              {address && <p className="mt-3 text-pretty">{address}</p>}
              {hours && <p className="mt-1 text-pretty">{hours}</p>}
            </address>
          )}
        </div>
        <div className="mt-12 flex flex-wrap items-baseline justify-between gap-x-8 gap-y-2 border-t pt-6 text-sm text-muted-foreground">
          <p>{note}</p>
          {legal.length > 0 && (
            <nav aria-label={text.legal}>
              <ul className="flex flex-wrap gap-x-6">
                {legal.map((link) => (
                  <li key={link.href}>
                    <a
                      href={link.href}
                      className={cn(
                        "inline-block py-1 underline-offset-4 hover:underline",
                        focus,
                      )}
                    >
                      {link.label}
                    </a>
                  </li>
                ))}
              </ul>
            </nav>
          )}
        </div>
      </div>
    </footer>
  )
}
