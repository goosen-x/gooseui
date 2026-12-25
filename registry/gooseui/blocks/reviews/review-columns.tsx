import { ArrowUpRight } from "lucide-react"
import { type ReactNode, useId } from "react"
import { cn } from "@/lib/utils"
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
export type ReviewColumnsProps = {
  title?: ReactNode
  description?: ReactNode
  reviews?: ReviewItem[]
  /** `{value}` and `{max}` are replaced with numbers */
  ratingLabel?: string
  className?: string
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

/** Quotes of any length without boxes. They read down each column. */
export function ReviewColumns({
  title = "Reviews",
  description,
  reviews = demo,
  ratingLabel = "Rated {value} out of {max}",
  className,
}: ReviewColumnsProps = {}) {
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
      <ul
        className={cn(
          "gap-x-12",
          reviews.length > 1 && "@2xl:columns-2",
          reviews.length > 4 && "@5xl:columns-3",
        )}
      >
        {reviews.map((review) => (
          <li key={review.id} className="mb-10 break-inside-avoid">
            <figure className="border-s-2 border-primary ps-6">
              <blockquote className="text-lg leading-relaxed text-pretty whitespace-pre-line">
                {review.text}
              </blockquote>
              <figcaption className="mt-4 text-sm">
                {review.rating !== undefined && (
                  <Rating
                    readOnly
                    size="sm"
                    value={review.rating}
                    className="mb-2 flex w-fit"
                    labels={{
                      summary: (value, max) =>
                        ratingLabel
                          .replace("{value}", String(value))
                          .replace("{max}", String(max)),
                    }}
                  />
                )}
                <span className="font-semibold">{review.author}</span>
                {review.date && (
                  <span className="text-muted-foreground">
                    {" "}
                    · {review.date}
                  </span>
                )}
                <br />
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
          </li>
        ))}
      </ul>
    </section>
  )
}
