"use client"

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
import {
  RequestForm,
  type RequestFormProps,
} from "@/registry/gooseui/blocks/contacts/request-form"

const icons: Record<string, LucideIcon> = {
  phone: Phone,
  email: Mail,
  telegram: Send,
  whatsapp: MessageCircle,
  address: MapPin,
  time: Clock,
}
export type ContactDetail = {
  id: string
  kind: "phone" | "email" | "telegram" | "whatsapp" | "address" | "time"
  label: string
  href?: string
}
export type ContactFormProps = RequestFormProps & {
  title?: ReactNode
  description?: ReactNode
  details?: ContactDetail[]
}

const demoDetails: ContactDetail[] = [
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

/** Request form with contacts next to it. */
export function ContactForm({
  title = "Leave a request",
  description = "We call back within an hour, from nine to nine.",
  details = demoDetails,
  className,
  ...form
}: ContactFormProps = {}) {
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
              className="text-3xl font-semibold tracking-tight text-balance @3xl:text-5xl"
            >
              {title}
            </h2>
          )}
          {description && (
            <p className="mt-6 max-w-[44ch] text-lg text-pretty text-muted-foreground">
              {description}
            </p>
          )}
          {details.length > 0 && (
            <ul className="mt-8 space-y-4">
              {details.map(({ id, kind, label, href }) => {
                const Icon = icons[kind]
                return (
                  <li key={id} className="flex gap-3 text-lg">
                    <Icon
                      aria-hidden="true"
                      strokeWidth={1.75}
                      className="mt-1 size-5 shrink-0 text-primary"
                    />
                    {href ? (
                      <a
                        href={href}
                        className="rounded-sm underline decoration-foreground/30 underline-offset-4 hover:decoration-current focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"
                      >
                        {label}
                      </a>
                    ) : (
                      <span>{label}</span>
                    )}
                  </li>
                )
              })}
            </ul>
          )}
        </div>
        <RequestForm {...form} />
      </div>
    </section>
  )
}
