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
export type ContactPhotoProps = Omit<RequestFormProps, "className"> & {
  title?: ReactNode
  description?: ReactNode
  image?: { src: string; alt: string }
  details?: {
    id: string
    kind: "phone" | "email" | "telegram" | "whatsapp" | "address" | "time"
    label: string
    href?: string
  }[]
  className?: string
}

const demoDetails: NonNullable<ContactPhotoProps["details"]> = [
  {
    id: "phone",
    kind: "phone",
    label: "+1 202 555 0147",
    href: "tel:+12025550147",
  },
  { id: "address", kind: "address", label: "12 Baker Street" },
]

/** Request form on top of a photo of your place. */
export function ContactPhoto({
  title = "Come to a class",
  description = "Leave your phone, we will help you choose a day.",
  image = {
    src: "/blocks/presets/pottery/glaze.webp",
    alt: "Rows of glazed vases",
  },
  details = demoDetails,
  className,
  ...form
}: ContactPhotoProps = {}) {
  const id = useId()
  return (
    <section
      aria-labelledby={title ? id : undefined}
      className={cn("@container", className)}
    >
      <div className="relative isolate grid gap-8 overflow-hidden rounded-xl bg-neutral-900 p-4 @3xl:grid-cols-2 @3xl:gap-12 @3xl:p-10">
        <img
          src={image.src}
          alt={image.alt}
          loading="lazy"
          className="absolute inset-0 -z-20 size-full object-cover"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 -z-10 bg-black/65"
        />
        <div className="flex flex-col p-3 pt-6 text-white @3xl:p-0">
          {title && (
            <h2
              id={id}
              className="mb-8 text-3xl font-semibold tracking-tight text-balance @3xl:text-5xl"
            >
              {title}
            </h2>
          )}
          {description && (
            <p className="max-w-[40ch] text-lg text-pretty">{description}</p>
          )}
          {details.length > 0 && (
            <ul className="mt-8 space-y-3 text-lg @3xl:mt-auto">
              {details.map(({ id, kind, label, href }) => {
                const Icon = icons[kind]
                return (
                  <li key={id} className="flex gap-3">
                    <Icon
                      aria-hidden="true"
                      strokeWidth={1.75}
                      className="mt-1 size-5 shrink-0"
                    />
                    {href ? (
                      <a
                        href={href}
                        className="rounded-sm underline decoration-white/50 underline-offset-4 hover:decoration-white focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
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
        <RequestForm {...form} className="border-0" />
      </div>
    </section>
  )
}
