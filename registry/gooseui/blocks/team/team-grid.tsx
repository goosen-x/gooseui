import { type ReactNode, useId } from "react"
import { cn } from "@/lib/utils"
import { Button } from "@/registry/gooseui/ui/button"

export type TeamMember = {
  id: string
  name: string
  role: string
  description?: string
  image?: { src: string; alt: string }
  action?: { label: string; href: string }
}
export type TeamGridProps = {
  title?: ReactNode
  description?: ReactNode
  people?: TeamMember[]
  className?: string
}

const demo: TeamMember[] = [
  {
    id: "anna",
    name: "Anna Reed",
    role: "Dentist",
    description: "Treats caries and restores teeth. Sees adults and teenagers.",
    action: { label: "Book a visit", href: "#contacts" },
  },
  {
    id: "mark",
    name: "Mark Olsen",
    role: "Orthodontist",
    description: "Straightens teeth with braces and clear aligners.",
    action: { label: "Book a visit", href: "#contacts" },
  },
  {
    id: "lena",
    name: "Lena Fox",
    role: "Hygienist",
    description: "Cleans teeth and helps to choose a brush and toothpaste.",
    action: { label: "Book a visit", href: "#contacts" },
  },
]

function initials(name: string) {
  return name
    .split(/\s+/)
    .slice(0, 2)
    .map((word) => word[0])
    .join("")
}

/** People with a photo, or with initials until there is one. */
export function TeamGrid({
  title = "Our team",
  description,
  people = demo,
  className,
}: TeamGridProps = {}) {
  const id = useId()
  const photos = people.some((person) => person.image)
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
        <p className="mb-8 max-w-2xl text-pretty text-muted-foreground">
          {description}
        </p>
      )}
      <ul
        className={cn(
          "grid gap-5 @2xl:grid-cols-2",
          people.length % 4 === 0
            ? "@5xl:grid-cols-4"
            : people.length > 2 && "@4xl:grid-cols-3",
        )}
      >
        {people.map((person) => (
          <li
            key={person.id}
            className={cn(
              "overflow-hidden rounded-xl border bg-card text-card-foreground",
              // Initials stand beside the text on phones and above it on wide screens.
              photos ? "flex flex-col" : "flex @2xl:flex-col",
            )}
          >
            {person.image ? (
              <img
                src={person.image.src}
                alt={person.image.alt}
                loading="lazy"
                className="aspect-square w-full object-cover object-top"
              />
            ) : (
              <div
                aria-hidden="true"
                className={cn(
                  "grid place-items-center bg-primary/10 font-semibold text-foreground",
                  photos
                    ? "aspect-square w-full text-5xl"
                    : "m-6 me-0 size-14 shrink-0 rounded-full text-lg @2xl:mb-0 @2xl:size-16 @2xl:text-xl",
                )}
              >
                {initials(person.name)}
              </div>
            )}
            <div className="flex min-w-0 flex-1 flex-col p-6">
              <h3 className="text-xl leading-tight font-semibold">
                {person.name}
              </h3>
              <p className="mt-1 font-medium text-muted-foreground">
                {person.role}
              </p>
              {person.description && (
                <p className="mt-3 text-pretty text-muted-foreground">
                  {person.description}
                </p>
              )}
              {person.action && (
                <div className="mt-auto pt-5">
                  <Button asChild variant="outline" className="w-full">
                    <a
                      href={person.action.href}
                      data-topic={person.name}
                      aria-label={`${person.action.label}: ${person.name}`}
                    >
                      {person.action.label}
                    </a>
                  </Button>
                </div>
              )}
            </div>
          </li>
        ))}
      </ul>
    </section>
  )
}
