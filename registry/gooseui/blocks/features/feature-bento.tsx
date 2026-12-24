import { type LucideIcon, Palette, UsersRound } from "lucide-react"
import { type ReactNode, useId } from "react"
import { cn } from "@/lib/utils"

export type FeatureBentoItem = {
  id: string
  title: string
  description?: string
  /** For cells without a photo */
  icon?: LucideIcon
  image?: { src: string; alt: string }
}
export type FeatureBentoProps = {
  title?: ReactNode
  description?: ReactNode
  /** From three to six items. Every row stays full */
  items?: FeatureBentoItem[]
  className?: string
}

const demo: FeatureBentoItem[] = [
  {
    id: "wheel",
    title: "Two hours at the wheel",
    description: "Everyone gets a wheel, clay and an apron.",
    image: {
      src: "/blocks/presets/pottery/wheel.webp",
      alt: "Hands shaping clay on a potter's wheel",
    },
  },
  {
    id: "group",
    icon: UsersRound,
    title: "Six people in a group",
    description: "The teacher has time for everyone.",
  },
  {
    id: "glaze",
    icon: Palette,
    title: "Your own glaze",
    description: "Pick a color from the samples on the wall.",
  },
  {
    id: "ready",
    title: "Ready in two weeks",
    description: "We dry and fire the pieces, then call you to collect them.",
    image: {
      src: "/blocks/presets/pottery/pots.webp",
      alt: "Clay pots and lids of different shapes",
    },
  },
]

// Widths out of six columns. Each layout fills its rows without gaps.
const layouts: Record<number, number[]> = {
  3: [6, 3, 3],
  4: [4, 2, 2, 4],
  5: [4, 2, 2, 2, 2],
  6: [4, 2, 2, 4, 3, 3],
}
const spans: Record<number, string> = {
  2: "@4xl:col-span-2",
  3: "@4xl:col-span-3",
  4: "@4xl:col-span-4",
  6: "@4xl:col-span-6",
}

/** Benefits in cells of different width, some of them with photos. */
export function FeatureBento({
  title = "What a class looks like",
  description,
  items = demo,
  className,
}: FeatureBentoProps = {}) {
  const id = useId()
  const layout = layouts[items.length]
  return (
    <section
      aria-labelledby={title ? id : undefined}
      className={cn("@container", className)}
    >
      {title && (
        <h2
          id={id}
          className="mb-8 max-w-[20ch] text-3xl font-semibold tracking-tight text-balance @3xl:text-5xl"
        >
          {title}
        </h2>
      )}
      {description && (
        <p className="mb-10 max-w-2xl text-lg text-pretty text-muted-foreground">
          {description}
        </p>
      )}
      <ul className="grid gap-4 @4xl:grid-cols-6 @4xl:gap-5">
        {items.map(({ id, icon: Icon, title, description, image }, index) => {
          const span = layout?.[index] ?? 2
          const wide = span > 3
          return (
            <li
              key={id}
              className={cn(
                "flex min-w-0 flex-col overflow-hidden rounded-xl border bg-card text-card-foreground",
                spans[span],
                wide && image && "@4xl:grid @4xl:grid-cols-[2fr_3fr]",
              )}
            >
              <div
                className={cn(
                  "p-6 @4xl:p-8",
                  !image && "flex flex-1 flex-col @4xl:min-h-64",
                  wide && image && "@4xl:self-end",
                )}
              >
                {!image && Icon && (
                  <Icon
                    aria-hidden="true"
                    strokeWidth={1.25}
                    className="mb-6 size-10 text-primary @4xl:size-12"
                  />
                )}
                <h3
                  className={cn(
                    "text-2xl leading-tight font-semibold text-balance",
                    !image && "mt-auto",
                  )}
                >
                  {title}
                </h3>
                {description && (
                  <p className="mt-2 max-w-[44ch] text-pretty text-muted-foreground">
                    {description}
                  </p>
                )}
              </div>
              {image && (
                <img
                  src={image.src}
                  alt={image.alt}
                  loading="lazy"
                  className={cn(
                    "aspect-[4/3] w-full object-cover",
                    wide
                      ? "@4xl:aspect-auto @4xl:h-full @4xl:min-h-80"
                      : "mt-auto",
                  )}
                />
              )}
            </li>
          )
        })}
      </ul>
    </section>
  )
}
