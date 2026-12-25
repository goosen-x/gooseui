import {
  Clock,
  type LucideIcon,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  Send,
} from "lucide-react"
import { type ReactNode, useId } from "react"
import { cn } from "@/lib/utils"

const icons: Record<string, LucideIcon> = {
  phone: Phone,
  email: Mail,
  telegram: Send,
  whatsapp: MessageCircle,
  address: MapPin,
  time: Clock,
}
const defaultLabels = {
  phone: "Phone",
  email: "E-mail",
  telegram: "Telegram",
  whatsapp: "WhatsApp",
  address: "Address",
  time: "Opening hours",
}
export type ContactCardsProps = {
  title?: ReactNode
  description?: ReactNode
  details?: {
    id: string
    kind: keyof typeof defaultLabels
    label: string
    href?: string
  }[]
  /** Names of the contact types */
  labels?: Partial<typeof defaultLabels>
  className?: string
}

const demo: NonNullable<ContactCardsProps["details"]> = [
  {
    id: "phone",
    kind: "phone",
    label: "+1 202 555 0147",
    href: "tel:+12025550147",
  },
  {
    id: "email",
    kind: "email",
    label: "hello@arkelmo.example",
    href: "mailto:hello@arkelmo.example",
  },
  { id: "address", kind: "address", label: "12 Baker Street" },
]

/** Contacts without a form, one card for each way to reach you. */
export function ContactCards({
  title = "Contacts",
  description,
  details = demo,
  labels,
  className,
}: ContactCardsProps = {}) {
  const id = useId()
  const names = { ...defaultLabels, ...labels }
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
      <ul
        className={cn(
          "grid gap-4 @lg:grid-cols-2",
          details.length % 4 === 0
            ? "@5xl:grid-cols-4"
            : details.length > 2 && "@4xl:grid-cols-3",
        )}
      >
        {details.map(({ id, kind, label, href }) => {
          const Icon = icons[kind]
          return (
            <li
              key={id}
              className={cn(
                "relative flex items-center gap-5 rounded-xl border bg-card p-5 @lg:block @lg:p-6 text-card-foreground transition-colors",
                href && "hover:border-primary",
              )}
            >
              <Icon
                aria-hidden="true"
                strokeWidth={1.5}
                className="size-7 shrink-0 text-primary"
              />
              <div>
                <h3 className="@lg:mt-8 text-muted-foreground">
                  {names[kind]}
                </h3>
                <p className="mt-1 text-xl leading-snug font-semibold text-balance wrap-anywhere">
                  {href ? (
                    // The link covers the whole card.
                    <a
                      href={href}
                      className="outline-none after:absolute after:inset-0 after:rounded-xl focus-visible:after:outline-2 focus-visible:after:outline-offset-2 focus-visible:after:outline-ring"
                    >
                      {label}
                    </a>
                  ) : (
                    label
                  )}
                </p>
              </div>
            </li>
          )
        })}
      </ul>
    </section>
  )
}
