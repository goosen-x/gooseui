import { Clock, type LucideIcon, Palette, UsersRound } from "lucide-react"
import { type ReactNode, useId } from "react"
import { cn } from "@/lib/utils"

export type FeaturePhotoProps = {
  title?: ReactNode
  description?: ReactNode
  image?: { src: string; alt: string }
  items?: {
    id: string
    icon?: LucideIcon
    title: string
    description?: string
  }[]
  className?: string
}

const demo = [
  {
    id: "group",
    icon: UsersRound,
    title: "Six people in a group",
    description: "The teacher has time for everyone.",
  },
  {
    id: "time",
    icon: Clock,
    title: "Two hours at the wheel",
    description: "Clay, tools and an apron are waiting for you.",
  },
  {
    id: "glaze",
    icon: Palette,
    title: "Your own glaze",
    description: "Pick a color from the samples on the wall.",
  },
]

/** One large photo with a list of reasons beside it. */
export function FeaturePhoto({
  title = "What a class looks like",
  description,
  image = {
    src: "/blocks/presets/pottery/wheel.webp",
    alt: "Hands shaping clay on a potter's wheel",
  },
  items = demo,
  className,
}: FeaturePhotoProps = {}) {
  const id = useId()
  return (
    <section
      aria-labelledby={title ? id : undefined}
      className={cn("@container", className)}
    >
      <div className="grid items-center gap-10 @3xl:grid-cols-2 @3xl:gap-16">
        <img
          src={image.src}
          alt={image.alt}
          loading="lazy"
          className="aspect-[4/3] w-full rounded-xl object-cover @3xl:aspect-[4/5] @3xl:max-h-[40rem]"
        />
        <div>
          {title && (
            <h2
              id={id}
              className="mb-8 text-3xl font-semibold tracking-tight text-balance @3xl:text-5xl"
            >
              {title}
            </h2>
          )}
          {description && (
            <p className="mb-8 max-w-[48ch] text-lg text-pretty text-muted-foreground">
              {description}
            </p>
          )}
          <ul className="space-y-7">
            {items.map(({ id, icon: Icon, title, description }) => (
              <li key={id} className="flex gap-4">
                {Icon && (
                  <span
                    aria-hidden="true"
                    className="grid size-11 shrink-0 place-items-center rounded-lg bg-primary/10 text-primary"
                  >
                    <Icon strokeWidth={1.75} className="size-5" />
                  </span>
                )}
                <div>
                  <h3 className="text-lg leading-snug font-semibold text-balance">
                    {title}
                  </h3>
                  {description && (
                    <p className="mt-1 text-pretty text-muted-foreground">
                      {description}
                    </p>
                  )}
                </div>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  )
}
