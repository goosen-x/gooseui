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
export type TeamPortraitsProps = {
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

/** Wide cards, a portrait on the left and the text on the right. */
export function TeamPortraits({
  title = "Our team",
  description,
  people = demo,
  className,
}: TeamPortraitsProps = {}) {
  const id = useId()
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
      <ul className={cn("grid gap-5", people.length > 1 && "@4xl:grid-cols-2")}>
        {people.map((person) => (
          <li
            key={person.id}
            className="grid grid-cols-[6.5rem_1fr] overflow-hidden rounded-xl border bg-card text-card-foreground @lg:grid-cols-[2fr_3fr]"
          >
            {person.image ? (
              <img
                src={person.image.src}
                alt={person.image.alt}
                loading="lazy"
                className="size-full min-h-44 object-cover object-top @lg:aspect-[4/5]"
              />
            ) : (
              <div
                aria-hidden="true"
                className="grid min-h-44 place-items-center bg-primary/10 text-4xl font-semibold @lg:text-5xl"
              >
                {initials(person.name)}
              </div>
            )}
            <div className="flex min-w-0 flex-col p-5 @lg:p-7">
              <h3 className="text-xl leading-tight font-semibold text-balance @lg:text-2xl">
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
                  <Button asChild variant="outline">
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
