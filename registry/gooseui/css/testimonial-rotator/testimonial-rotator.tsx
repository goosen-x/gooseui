import { type CSSProperties, type ReactNode, useId } from "react"
import { TestimonialRotatorAutoplay } from "./testimonial-rotator.client"
import styles from "./testimonial-rotator.module.css"

const cx = (...names: (string | false | null | undefined)[]) =>
  names.filter(Boolean).join(" ")

export type Testimonial = {
  quote: ReactNode
  author: string
  role?: ReactNode
  /** Photo URL (square, 160px or more) or a custom node. Falls back to initials */
  avatar?: string | ReactNode
}

export type TestimonialRotatorLabels = {
  /** Accessible label for an avatar radio */
  show: (author: string) => string
  region: string
}

export type TestimonialRotatorProps = {
  items: Testimonial[]
  /** Time per testimonial in ms */
  interval?: number
  autoPlay?: boolean
  defaultIndex?: number
  /** Avatars above the quote or in a column on the left (from md) */
  orientation?: "vertical" | "horizontal"
  /** Name of the radio group. Generated when omitted */
  name?: string
  labels?: Partial<TestimonialRotatorLabels>
  className?: string
}

const defaultLabels: TestimonialRotatorLabels = {
  show: (author) => `Show testimonial from ${author}`,
  region: "Testimonials",
}

/* classes: tone0 tone1 tone2 tone3 */
const TONES = 4

function initials(name: string) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("")
}

/**
 * The checked avatar radio picks the quote with CSS alone. With autoPlay the
 * checked avatar's ring fills over one interval and a small client island
 * moves to the next testimonial when it completes. Hover or keyboard focus
 * pauses the ring; with reduced motion there is no rotation.
 */
export function TestimonialRotator({
  items,
  interval = 6000,
  autoPlay = true,
  defaultIndex = 0,
  orientation = "vertical",
  name: nameProp,
  labels: labelsProp,
  className,
}: TestimonialRotatorProps) {
  const labels = { ...defaultLabels, ...labelsProp }
  const autoName = useId()
  const name = nameProp ?? autoName
  const count = items.length
  if (count === 0) return null
  // Keeps an out-of-range defaultIndex in bounds
  const index = ((Math.trunc(defaultIndex) % count) + count) % count
  const rotating = autoPlay && count > 1
  const safeInterval = Math.max(500, Math.round(interval))

  return (
    <section
      aria-label={labels.region}
      data-slot="testimonial-rotator"
      data-testimonial-rotator=""
      data-auto={rotating || undefined}
      data-orientation={orientation}
      style={{ "--tr-interval": `${safeInterval}ms` } as CSSProperties}
      className={cx(styles.root, className)}
    >
      <div
        role="radiogroup"
        aria-label={labels.region}
        className={styles.avatars}
      >
        {items.map((item, i) => (
          <label key={`${item.author}-${i}`} className={styles.avatar}>
            <input
              type="radio"
              name={name}
              value={i}
              defaultChecked={i === index}
              aria-label={labels.show(item.author)}
              className={styles.radio}
            />
            <span
              aria-hidden="true"
              className={cx(
                styles.face,
                typeof item.avatar === "string" || item.avatar
                  ? styles.tone2
                  : styles[`tone${i % TONES}`],
              )}
            >
              {typeof item.avatar === "string" ? (
                <img
                  src={item.avatar}
                  alt={item.author}
                  width={160}
                  height={160}
                  loading="lazy"
                  decoding="async"
                  className={styles.photo}
                />
              ) : (
                (item.avatar ?? initials(item.author))
              )}
            </span>
            <svg
              aria-hidden="true"
              viewBox="0 0 100 100"
              className={styles.rings}
            >
              <circle
                className={styles.ring}
                cx="50"
                cy="50"
                r="47"
                fill="none"
                strokeWidth="4"
              />
              {rotating && (
                <circle
                  data-part="progress"
                  className={styles.progress}
                  cx="50"
                  cy="50"
                  r="47"
                  fill="none"
                  strokeWidth="4"
                  strokeLinecap="round"
                  pathLength={100}
                  strokeDasharray="100"
                />
              )}
            </svg>
          </label>
        ))}
      </div>
      <div className={styles.stage}>
        {items.map((item, i) => (
          <figure
            key={`${item.author}-${i}`}
            data-current={i === index || undefined}
            className={styles.slide}
          >
            <blockquote className={styles.quote}>{item.quote}</blockquote>
            <figcaption className={styles.caption}>
              <span className={styles.author}>{item.author}</span>
              {item.role && <span className={styles.role}>{item.role}</span>}
            </figcaption>
          </figure>
        ))}
      </div>
      {count > 1 && <TestimonialRotatorAutoplay />}
    </section>
  )
}
