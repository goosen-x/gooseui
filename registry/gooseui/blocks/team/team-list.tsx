import { type ReactNode, useId } from "react"
import { cn } from "@/lib/utils"
import { Button } from "@/registry/gooseui/ui/button"

export type TeamPerson = {
  id: string
  name: string
  role: string
  description?: string
  image?: { src: string; alt: string }
  action?: { label: string; href: string }
}
export type TeamListProps = {
  title?: ReactNode
  description?: ReactNode
  people?: TeamPerson[]
  className?: string
}

const action = { label: "Book a visit", href: "#contacts" }
const demo: TeamPerson[] = [
  {
    id: "anna",
    name: "Anna Reed",
    role: "Dentist",
    description: "Treats caries and restores teeth.",
    action,
  },
  {
    id: "mark",
    name: "Mark Olsen",
    role: "Orthodontist",
    description: "Straightens teeth with braces and clear aligners.",
    action,
  },
  {
    id: "lena",
    name: "Lena Fox",
    role: "Hygienist",
    description: "Cleans teeth and helps to choose a brush.",
    action,
  },
  {
    id: "paul",
    name: "Paul Marsh",
    role: "Surgeon",
    description: "Removes wisdom teeth and places implants.",
    action,
  },
]

function initials(name: string) {
  return name
    .split(/\s+/)
    .slice(0, 2)
    .map((word) => word[0])
    .join("")
}

/** People in rows next to the title. Suits long lists and small photos. */
export function TeamList({
  title = "Our team",
  description,
  people = demo,
  className,
}: TeamListProps = {}) {
  const id = useId()
  return (
    <section
      aria-labelledby={title ? id : undefined}
      className={cn("@container", className)}
    >
      <div className="grid gap-x-16 @4xl:grid-cols-[2fr_3fr]">
        <div className="@4xl:sticky @4xl:top-24 @4xl:self-start">
          {title && (
            <h2
              id={id}
              className="mb-8 text-3xl font-semibold tracking-tight text-balance @3xl:text-5xl"
            >
              {title}
            </h2>
          )}
          {description && (
            <p className="mb-10 max-w-[44ch] text-lg text-pretty text-muted-foreground">
              {description}
            </p>
          )}
        </div>
        <ul className="divide-y border-y">
          {people.map((person) => (
            <li
              key={person.id}
              className="flex flex-wrap items-center gap-x-5 gap-y-4 py-5"
            >
              {person.image ? (
                <img
                  src={person.image.src}
                  alt={person.image.alt}
                  loading="lazy"
                  className="size-16 shrink-0 self-start rounded-full object-cover object-top"
                />
              ) : (
                <span
                  aria-hidden="true"
                  className="grid size-16 shrink-0 place-items-center self-start rounded-full bg-primary/10 text-lg font-semibold"
                >
                  {initials(person.name)}
                </span>
              )}
              <div className="min-w-0 flex-1 basis-44">
                <h3 className="text-lg leading-snug font-semibold">
                  {person.name}
                </h3>
                <p className="font-medium text-muted-foreground">
                  {person.role}
                </p>
                {person.description && (
                  <p className="mt-1 text-pretty text-muted-foreground">
                    {person.description}
                  </p>
                )}
              </div>
              {person.action && (
                <Button asChild variant="outline" className="w-full @lg:w-auto">
                  <a
                    href={person.action.href}
                    data-topic={person.name}
                    aria-label={`${person.action.label}: ${person.name}`}
                  >
                    {person.action.label}
                  </a>
                </Button>
              )}
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
