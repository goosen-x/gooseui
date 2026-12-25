import * as React from "react"

import { CarouselController } from "./carousel.client"
import styles from "./carousel.module.css"

const cx = (...names: (string | false | null | undefined)[]) =>
  names.filter(Boolean).join(" ")

/* -------------------------------------------------------------------------------------------------
 * Styles live in carousel.module.css. Without JavaScript the arrows stay
 * disabled, counter and progress hide, and browsers with ::scroll-button
 * draw native arrows instead.
 * -------------------------------------------------------------------------------------------------*/

/* -------------------------------------------------------------------------------------------------
 * Carousel
 * -------------------------------------------------------------------------------------------------*/

interface CarouselProps extends React.ComponentProps<"div"> {
  /** Scroll direction */
  orientation?: "horizontal" | "vertical"
  /** Kept for compatibility: touch and trackpad scrolling are native */
  draggable?: boolean
  /** Arrows jump from the last slide to the first and back (needs JS) */
  loop?: boolean
  /** Auto-play interval in ms, 0 turns it off (needs JS) */
  autoPlay?: number
  /** Pause auto-play while the pointer is over the carousel */
  pauseOnHover?: boolean
}

type Wiring = { count: number; baseId: string }

/** Gives dots, progress and counter the slide count, even when they are nested in plain elements */
function wire(node: React.ReactNode, wiring: Wiring): React.ReactNode {
  return React.Children.map(node, (child) => {
    if (!React.isValidElement<{ children?: React.ReactNode }>(child)) {
      return child
    }
    if (
      child.type === CarouselDots ||
      child.type === CarouselThumbnails ||
      child.type === CarouselProgress ||
      child.type === CarouselCounter
    ) {
      return React.cloneElement(child as React.ReactElement<Wiring>, wiring)
    }
    if (typeof child.type === "string" && child.props.children) {
      return React.cloneElement(
        child,
        undefined,
        wire(child.props.children, wiring),
      )
    }
    return child
  })
}

function Carousel({
  className,
  children,
  orientation = "horizontal",
  draggable: _draggable,
  loop = false,
  autoPlay = 0,
  pauseOnHover = true,
  ...props
}: CarouselProps) {
  const baseId = `carousel-${React.useId().replace(/[^\w-]/g, "")}`
  const items: React.ReactNode[] = []
  const navButtons: React.ReactNode[] = []
  const other: React.ReactNode[] = []
  const thumbnails: React.ReactElement<CarouselThumbnailsProps>[] = []

  React.Children.forEach(children, (child) => {
    if (!React.isValidElement<CarouselItemProps>(child)) {
      other.push(child)
    } else if (child.type === CarouselThumbnails) {
      thumbnails.push(
        child as unknown as React.ReactElement<CarouselThumbnailsProps>,
      )
    } else if (child.type === CarouselItem) {
      items.push(
        React.cloneElement(child, {
          id: child.props.id ?? `${baseId}-${items.length}`,
        }),
      )
    } else if (child.type === CarouselPrevious || child.type === CarouselNext) {
      navButtons.push(child)
    } else {
      other.push(child)
    }
  })

  const position = thumbnails[0]?.props.position ?? "bottom"
  const side = position !== "bottom"

  return (
    <div
      data-slot="carousel"
      data-orientation={orientation}
      role="region"
      aria-roledescription="carousel"
      aria-label="Carousel"
      data-thumbs={side ? "side" : undefined}
      className={cx(styles.root, className)}
      {...props}
    >
      <div className={styles.main}>
        {/* Wrapper for viewport + nav buttons (buttons position relative to this) */}
        <div className={styles.stage}>
          {/* Focusable scroller: arrow keys scroll it natively */}
          <div
            data-slot="carousel-viewport"
            tabIndex={0}
            className={styles.viewport}
          >
            {items}
          </div>
          {navButtons}
        </div>
        {wire(other, { count: items.length, baseId })}
      </div>
      {wire(thumbnails, { count: items.length, baseId })}
      <CarouselController
        loop={loop}
        autoPlay={autoPlay}
        pauseOnHover={pauseOnHover}
      />
    </div>
  )
}

/* -------------------------------------------------------------------------------------------------
 * CarouselContent
 * -------------------------------------------------------------------------------------------------*/

function CarouselContent({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="carousel-content"
      className={cx(styles.content, className)}
      {...props}
    />
  )
}

/* -------------------------------------------------------------------------------------------------
 * CarouselItem
 * -------------------------------------------------------------------------------------------------*/

const itemSizes = ["full", "1/2", "1/3", "1/4", "auto"] as const

interface CarouselItemProps extends React.ComponentProps<"div"> {
  /** Item width */
  size?: (typeof itemSizes)[number] | null
}

function CarouselItem({ className, size, ...props }: CarouselItemProps) {
  return (
    <div
      data-slot="carousel-item"
      data-carousel-item
      role="group"
      aria-roledescription="slide"
      data-size={size ?? "full"}
      className={cx(styles.item, className)}
      {...props}
    />
  )
}

/* -------------------------------------------------------------------------------------------------
 * CarouselPrevious / CarouselNext
 * -------------------------------------------------------------------------------------------------*/

interface CarouselButtonProps extends React.ComponentProps<"button"> {
  /** Icon size */
  iconSize?: number
}

function Chevron({ size, flip }: { size: number; flip?: boolean }) {
  return (
    <svg
      aria-hidden="true"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={cx(styles.chevron, flip && styles.flip)}
    >
      <path d="m15 18-6-6 6-6" />
    </svg>
  )
}

/** Disabled until the client part loads, then scrolls one slide back */
function CarouselPrevious({
  className,
  iconSize = 16,
  children,
  ...props
}: CarouselButtonProps) {
  return (
    <button
      data-slot="carousel-previous"
      data-carousel-prev
      type="button"
      disabled
      aria-label="Previous slide"
      className={cx(styles.nav, styles.previous, className)}
      {...props}
    >
      {children ?? <Chevron size={iconSize} />}
    </button>
  )
}

/** Disabled until the client part loads, then scrolls one slide forward */
function CarouselNext({
  className,
  iconSize = 16,
  children,
  ...props
}: CarouselButtonProps) {
  return (
    <button
      data-slot="carousel-next"
      data-carousel-next
      type="button"
      disabled
      aria-label="Next slide"
      className={cx(styles.nav, styles.next, className)}
      {...props}
    >
      {children ?? <Chevron size={iconSize} flip />}
    </button>
  )
}

/* -------------------------------------------------------------------------------------------------
 * CarouselDots
 * -------------------------------------------------------------------------------------------------*/

interface CarouselDotsProps extends React.ComponentProps<"div"> {
  /** Variant style for dots */
  variant?: "dots" | "line" | "numbers"
  /** Accessible name of a dot link */
  slideLabel?: (index: number) => string
  /** Set by Carousel */
  count?: number
  /** Set by Carousel */
  baseId?: string
}

/** Links to every slide. They work without JavaScript */
function CarouselDots({
  className,
  variant = "dots",
  slideLabel = (index) => `Go to slide ${index}`,
  count = 0,
  baseId = "",
  ...props
}: CarouselDotsProps) {
  if (count === 0) return null

  return (
    <div
      data-slot="carousel-dots"
      data-variant={variant}
      role="group"
      aria-label="Choose slide"
      className={cx(styles.dots, className)}
      {...props}
    >
      {Array.from({ length: count }, (_, index) => (
        <a
          key={index}
          href={`#${baseId}-${index}`}
          data-carousel-dot={index}
          aria-label={slideLabel(index + 1)}
          className={styles.dot}
        >
          {variant === "numbers" ? index + 1 : null}
        </a>
      ))}
    </div>
  )
}

/* -------------------------------------------------------------------------------------------------
 * CarouselThumbnails
 * -------------------------------------------------------------------------------------------------*/

interface CarouselThumbnail {
  /** Full image, also used for the thumbnail when `thumbnail` is not set */
  src: string
  /** Alt text of the slide image. The thumbnail itself is decorative */
  alt?: string
  /** Smaller image for the strip */
  thumbnail?: string
}

interface CarouselThumbnailsProps
  extends Omit<React.ComponentProps<"div">, "children"> {
  /** One entry per slide, in the same order */
  images: CarouselThumbnail[]
  /** Where the strip sits. "left" and "right" lay the strip out vertically */
  position?: "bottom" | "left" | "right"
  /** Accessible name of the strip */
  label?: string
  /** Accessible name of a thumbnail link */
  slideLabel?: (index: number) => string
  /** Set by Carousel */
  count?: number
  /** Set by Carousel */
  baseId?: string
}

/** Strip of image links to the slides. They work without JavaScript, the client part keeps the active one in view */
function CarouselThumbnails({
  className,
  images,
  position = "bottom",
  label = "Choose slide",
  slideLabel = (index) => `Go to slide ${index}`,
  count = 0,
  baseId = "",
  ...props
}: CarouselThumbnailsProps) {
  if (count < 2) return null

  return (
    <div
      data-slot="carousel-thumbnails"
      data-position={position}
      className={cx(styles.thumbnails, className)}
      {...props}
    >
      <div
        data-carousel-strip
        role="group"
        aria-label={label}
        className={styles.strip}
      >
        {images.slice(0, count).map((image, index) => (
          <a
            key={`${image.src}-${index}`}
            href={`#${baseId}-${index}`}
            data-carousel-dot={index}
            data-carousel-thumb
            aria-label={slideLabel(index + 1)}
            className={styles.thumb}
          >
            <img
              src={image.thumbnail ?? image.src}
              alt=""
              draggable={false}
              loading="lazy"
              className={styles.thumbImage}
            />
          </a>
        ))}
      </div>
    </div>
  )
}

/* -------------------------------------------------------------------------------------------------
 * CarouselProgress
 * -------------------------------------------------------------------------------------------------*/

interface CarouselIndicatorProps extends React.ComponentProps<"div"> {
  /** Set by Carousel */
  count?: number
  /** Set by Carousel */
  baseId?: string
}

function CarouselProgress({
  className,
  count = 0,
  baseId: _baseId,
  ...props
}: CarouselIndicatorProps) {
  if (count === 0) return null

  return (
    <div
      data-slot="carousel-progress"
      role="progressbar"
      aria-valuenow={1}
      aria-valuemin={1}
      aria-valuemax={count}
      aria-label="Slide"
      className={cx(styles.progress, className)}
      {...props}
    >
      <div
        className={styles.progressFill}
        style={{ inlineSize: `var(--carousel-progress, ${100 / count}%)` }}
      />
    </div>
  )
}

/* -------------------------------------------------------------------------------------------------
 * CarouselCounter
 * -------------------------------------------------------------------------------------------------*/

function CarouselCounter({
  className,
  count = 0,
  baseId: _baseId,
  ...props
}: CarouselIndicatorProps) {
  if (count === 0) return null

  return (
    <div
      data-slot="carousel-counter"
      aria-live="polite"
      aria-atomic="true"
      className={cx(styles.counter, className)}
      {...props}
    >
      <span data-carousel-current className={styles.current}>
        1
      </span>
      <span className={styles.slash}>/</span>
      <span>{count}</span>
    </div>
  )
}

/* -------------------------------------------------------------------------------------------------
 * Exports
 * -------------------------------------------------------------------------------------------------*/

export {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselPrevious,
  CarouselNext,
  CarouselDots,
  CarouselThumbnails,
  CarouselProgress,
  CarouselCounter,
  type CarouselProps,
  type CarouselItemProps,
  type CarouselButtonProps,
  type CarouselDotsProps,
  type CarouselThumbnail,
  type CarouselThumbnailsProps,
  type CarouselIndicatorProps,
}
