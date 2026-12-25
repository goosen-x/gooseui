import { ArrowRight, BedDouble, Flame, MapPin, UsersRound } from "lucide-react"
import { type ComponentType, type SVGProps, useId } from "react"
import { Button } from "@/registry/gooseui/ui/button"
import {
  Carousel,
  CarouselCounter,
  CarouselItem,
  CarouselThumbnails,
} from "@/registry/gooseui/ui/carousel"

const cabin = {
  location: "Lake Ladoga, Karelia",
  title: "House in",
  accent: "the pines",
  description:
    "Follow the forest path to the lake at sunrise. Spend the evening by the fire, watching the light fade through the pines.",
  photos: [
    {
      src: "/demo/hero-split/cabin.webp",
      alt: "The cabin and its terrace in the pines",
    },
    {
      src: "/demo/hero-split/interior.webp",
      alt: "The fireside lounge overlooking the forest",
    },
    {
      src: "/demo/hero-split/lake.webp",
      alt: "A rowboat at the jetty on Lake Ladoga",
    },
  ],
  guests: "2 guests",
  beds: "1 bedroom",
  amenity: "Fireplace",
  action: "Check availability",
}

export type HeroSplitFact = {
  icon: ComponentType<SVGProps<SVGSVGElement>>
  text: string
}

export function HeroSplit({
  content,
}: {
  content?: Partial<typeof cabin> & {
    /** Accessible name of the photo strip */
    photosLabel?: string
    /** Link of the main action. Without it the action is a plain button */
    actionHref?: string
    /** Replaces the guests, beds and amenity row. Pass [] to hide it */
    facts?: HeroSplitFact[]
  }
} = {}) {
  const id = useId()
  const data = { ...cabin, ...content }
  const facts: HeroSplitFact[] = data.facts ?? [
    { icon: UsersRound, text: data.guests },
    { icon: BedDouble, text: data.beds },
    { icon: Flame, text: data.amenity },
  ]
  const action = (
    <>
      {data.action}
      <ArrowRight
        aria-hidden="true"
        className="size-5 motion-safe:transition-transform motion-safe:duration-300 motion-safe:group-hover/book:translate-x-1"
      />
    </>
  )

  const location = data.location && (
    <p className="flex items-center gap-2 text-sm font-medium">
      <MapPin aria-hidden="true" className="size-4 shrink-0" />
      {data.location}
    </p>
  )

  return (
    <section
      aria-labelledby={id}
      className="split-hero bg-card text-card-foreground"
    >
      <div className="split-layout">
        {data.photos.length > 0 && (
          <Carousel
            className="split-gallery"
            aria-label={data.location || data.title}
          >
            {data.photos.map(({ src, alt }) => (
              <CarouselItem key={src}>
                <img
                  className="size-full object-cover object-[50%_27%] motion-safe:transition-transform motion-safe:duration-1000 motion-safe:ease-out motion-safe:hover:scale-[1.035]"
                  src={src}
                  alt={alt}
                  draggable={false}
                />
              </CarouselItem>
            ))}
            <div className="pointer-events-none absolute inset-x-0 top-0 bg-linear-to-b from-black/60 to-transparent p-[var(--gallery-inset)] pb-12 text-white">
              {location}
            </div>
            <CarouselThumbnails
              images={data.photos}
              label={data.photosLabel ?? "Choose a photo"}
              slideLabel={(n) => data.photos[n - 1].alt}
              className="split-thumbs"
            />
            {data.photos.length > 1 && (
              <CarouselCounter className="split-count" />
            )}
          </Carousel>
        )}
        <div className="split-copy flex min-w-0 flex-col justify-center">
          {data.photos.length === 0 && location}
          <h1
            id={id}
            className="text-[clamp(2rem,4.8cqi,4.5rem)] leading-[1.02] font-semibold tracking-[-.045em] text-balance wrap-anywhere"
          >
            {data.title} {data.accent}
          </h1>
          {facts.length > 0 && (
            <ul className="mt-5 grid auto-cols-fr grid-flow-col divide-x border-y py-4 text-center text-sm">
              {facts.map(({ icon: Icon, text }) => (
                <li
                  key={text}
                  className="flex min-w-0 flex-col items-center gap-2 px-1 wrap-anywhere"
                >
                  <Icon
                    className="size-5 text-primary"
                    strokeWidth={1.75}
                    aria-hidden="true"
                  />
                  {text}
                </li>
              ))}
            </ul>
          )}
          {data.description && (
            <p className="mt-5 text-[clamp(1rem,1.35cqi,1.1875rem)] leading-[1.45] text-pretty text-muted-foreground">
              {data.description}
            </p>
          )}
          {data.action && (
            <Button
              type={data.actionHref ? undefined : "button"}
              asChild={!!data.actionHref}
              size="lg"
              className="group/book mt-6 h-auto min-h-12 w-full justify-between gap-3 text-base whitespace-normal has-[>svg]:px-5 motion-reduce:transition-none motion-reduce:scale-100"
            >
              {data.actionHref ? (
                <a href={data.actionHref}>{action}</a>
              ) : (
                action
              )}
            </Button>
          )}
        </div>
      </div>
    </section>
  )
}
