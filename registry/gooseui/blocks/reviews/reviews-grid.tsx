import { ArrowUpRight } from "lucide-react"
import { type ReactNode, useId } from "react"
import { cn } from "@/lib/utils"
import { Rating } from "@/registry/gooseui/ui/rating"

export type Review = {
  id: string
  author: string
  text: string
  /** 1 to 5 */
  rating?: number
  date?: string
  /** Where the original can be read. A review without it cannot be verified */
  source: { label: string; href: string }
}
export type ReviewsGridProps = {
  title?: ReactNode
  description?: ReactNode
  reviews?: Review[]
  /** `{value}` and `{max}` are replaced with numbers */
  ratingLabel?: string
  className?: string
}

const source = { label: "Sample source", href: "https://example.com" }
const demo: Review[] = [
  {
    id: "first",
    author: "Customer name",
    text: "A short review fits next to a long one. Paste the original text here and keep the wording of the author.",
    rating: 5,
    date: "May 2026",
    source,
  },
  {
    id: "second",
    author: "Customer name",
    text: "Sample text of a second review.",
    rating: 4,
    source,
  },
  {
    id: "third",
    author: "Customer name",
    text: "A review without a score works too. The grid keeps the order from left to right and does not cut long texts, so people can read everything without extra clicks.",
    source,
  },
]

/** Reviews with a link to the original. */
export function ReviewsGrid({
  title = "Reviews",
  description,
  reviews = demo,
  ratingLabel = "Rated {value} out of {max}",
  className,
}: ReviewsGridProps = {}) {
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
        <p className="mb-8 max-w-2xl text-pretty text-muted-foreground">
          {description}
        </p>
      )}
      <ul
        className={cn(
          "grid items-start gap-5",
          reviews.length > 1 && "@2xl:grid-cols-2",
          reviews.length > 2 && reviews.length !== 4 && "@5xl:grid-cols-3",
        )}
      >
        {reviews.map((review) => (
          <li key={review.id}>
            <figure className="rounded-xl border bg-card p-6 text-card-foreground">
              {review.rating !== undefined && (
                <Rating
                  readOnly
                  size="sm"
                  value={review.rating}
                  className="mb-4"
                  labels={{
                    summary: (value, max) =>
                      ratingLabel
                        .replace("{value}", String(value))
                        .replace("{max}", String(max)),
                  }}
                />
              )}
              <blockquote className="leading-relaxed text-pretty whitespace-pre-line">
                {review.text}
              </blockquote>
              <figcaption className="mt-5 flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 border-t pt-4 text-sm">
                <span>
                  <span className="font-semibold">{review.author}</span>
                  {review.date && (
                    <span className="text-muted-foreground">
                      {" "}
                      · {review.date}
                    </span>
                  )}
                </span>
                <a
                  href={review.source.href}
                  target="_blank"
                  rel="noreferrer nofollow"
                  className="inline-flex cursor-pointer items-center gap-1 rounded-sm py-1 font-medium underline decoration-foreground/30 underline-offset-4 hover:decoration-current focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                >
                  {review.source.label}
                  <ArrowUpRight aria-hidden="true" className="size-4" />
                </a>
              </figcaption>
            </figure>
          </li>
        ))}
      </ul>
    </section>
  )
}
