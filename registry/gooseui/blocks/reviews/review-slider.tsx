import { ArrowUpRight } from "lucide-react"
import { type ReactNode, useId } from "react"
import { cn } from "@/lib/utils"
import {
  Carousel,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "@/registry/gooseui/ui/carousel"
import { Rating } from "@/registry/gooseui/ui/rating"

export type ReviewItem = {
  id: string
  author: string
  text: string
  /** 1 to 5 */
  rating?: number
  date?: string
  /** Where the original can be read. A review without it cannot be verified */
  source: { label: string; href: string }
}
export type ReviewSliderProps = {
  title?: ReactNode
  description?: ReactNode
  reviews?: ReviewItem[]
  /** `{value}` and `{max}` are replaced with numbers */
  ratingLabel?: string
  labels?: Partial<typeof defaultLabels>
  className?: string
}

const defaultLabels = {
  reviews: "Reviews",
  previous: "Previous review",
  next: "Next review",
}
const source = { label: "Sample source", href: "https://example.com" }
const demo: ReviewItem[] = [
  {
    id: "first",
    author: "Customer name",
    text: "Paste the original text here and keep the wording of the author.",
    rating: 5,
    date: "May 2026",
    source,
  },
  {
    id: "second",
    author: "Customer name",
    text: "Sample text of a second review. It may be longer than the first one, the layout takes the height it needs.",
    rating: 4,
    source,
  },
  {
    id: "third",
    author: "Customer name",
    text: "A review without a score works too.",
    source,
  },
]
const button =
  "group-data-[orientation=horizontal]/carousel:top-auto group-data-[orientation=horizontal]/carousel:bottom-0.5 group-data-[orientation=horizontal]/carousel:translate-y-0"

/** One large quote at a time, with arrows and swipe. */
export function ReviewSlider({
  title = "Reviews",
  description,
  reviews = demo,
  ratingLabel = "Rated {value} out of {max}",
  labels,
  className,
}: ReviewSliderProps = {}) {
  const id = useId()
  const text = { ...defaultLabels, ...labels }
  const many = reviews.length > 1
  const quote = (review: ReviewItem) => (
    <figure className="mx-auto flex h-full max-w-3xl flex-col items-center justify-center px-2 text-center">
      {review.rating !== undefined && (
        <Rating
          readOnly
          size="sm"
          value={review.rating}
          className="mb-6"
          labels={{
            summary: (value, max) =>
              ratingLabel
                .replace("{value}", String(value))
                .replace("{max}", String(max)),
          }}
        />
      )}
      <blockquote className="text-2xl leading-snug font-medium text-balance whitespace-pre-line @3xl:text-4xl @3xl:leading-tight">
        {review.text}
      </blockquote>
      <figcaption className="mt-8 flex flex-wrap items-baseline justify-center gap-x-4 gap-y-1">
        <span>
          <span className="font-semibold">{review.author}</span>
          {review.date && (
            <span className="text-muted-foreground"> · {review.date}</span>
          )}
        </span>
        <a
          href={review.source.href}
          target="_blank"
          rel="noreferrer nofollow"
          className="inline-flex items-center gap-1 rounded-sm py-1 font-medium underline decoration-foreground/30 underline-offset-4 hover:decoration-current focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
        >
          {review.source.label}
          <ArrowUpRight aria-hidden="true" className="size-4" />
        </a>
      </figcaption>
    </figure>
  )
  if (!reviews.length) return null
  return (
    <section
      aria-labelledby={title ? id : undefined}
      className={cn("@container", className)}
    >
      <div className="text-center">
        {title && (
          <h2
            id={id}
            className="mb-8 text-3xl font-semibold tracking-tight text-balance @3xl:text-5xl"
          >
            {title}
          </h2>
        )}
        {description && (
          <p className="mx-auto mb-10 max-w-2xl text-lg text-pretty text-muted-foreground">
            {description}
          </p>
        )}
      </div>
      {many ? (
        <Carousel loop aria-label={text.reviews}>
          {reviews.map((review) => (
            <CarouselItem key={review.id} className="pt-2 pb-20">
              {quote(review)}
            </CarouselItem>
          ))}
          <CarouselPrevious
            aria-label={text.previous}
            className={cn(
              button,
              "group-data-[orientation=horizontal]/carousel:left-[calc(50%-3rem)]",
            )}
          />
          <CarouselNext
            aria-label={text.next}
            className={cn(
              button,
              "group-data-[orientation=horizontal]/carousel:right-[calc(50%-3rem)]",
            )}
          />
        </Carousel>
      ) : (
        quote(reviews[0])
      )}
    </section>
  )
}
