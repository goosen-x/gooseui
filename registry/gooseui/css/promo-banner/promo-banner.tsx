import { type CSSProperties, Fragment, type ReactNode, useId } from "react"
import { PromoBannerStore } from "./promo-banner.client"
import styles from "./promo-banner.module.css"

const cx = (...names: (string | false | null | undefined)[]) =>
  names.filter(Boolean).join(" ")

export {
  PromoBannerProvider,
  usePromoBanner,
} from "./promo-banner.client"

export interface PromoBannerProps {
  /** Campaign or promo title */
  title?: string
  /** Main headline text or element */
  headline: ReactNode
  /** Current price (optional) */
  price?: number
  /** Original price (crossed out) */
  originalPrice?: number
  /** Currency symbol */
  currency?: string
  /** Call-to-action button text or element */
  ctaText?: ReactNode
  /** Call-to-action href */
  ctaHref?: string
  /** Text for the marquee banner, phrases separated by " • " */
  marqueeText?: string
  /** Position of the banner */
  position?: "bottom-right" | "bottom-left" | "top-right" | "top-left"
  /** Product images to display */
  images?: string[]
  /**
   * Gradient colors as CSS colors (e.g. "var(--foreground)"). Defaults use
   * theme tokens: foreground fading into a primary tint. Utility class
   * names ("from-…", "to-…") are not colors and fall back to the defaults.
   */
  gradientFrom?: string
  gradientTo?: string
  /** Close callback (client components only) */
  onClose?: () => void
  /** LocalStorage key for persistence */
  storageKey?: string
  /** Delay before showing (ms) */
  delay?: number
  /** Render the banner open */
  defaultOpen?: boolean
  /** Show diagonal lines pattern on background */
  showPattern?: boolean
  /** Callback when CTA button is clicked (client components only) */
  onCtaClick?: () => void
  /** Accessible texts */
  labels?: { banner?: string; close?: string }
  /** Custom className */
  className?: string
}

// Non-modal <dialog open> + <form method="dialog">: the close button works without JS.
const DEFAULT_FROM = "var(--foreground)"
const DEFAULT_TO = "color-mix(in oklab, var(--foreground) 55%, var(--primary))"

/** A CSS color, or the default when a utility class name was passed. */
function gradientColor(value: string, fallback: string) {
  if (!/^(from|to)-/.test(value)) return value
  if (typeof process !== "undefined" && process.env.NODE_ENV !== "production")
    console.warn(
      `[PromoBanner] "${value}" is a class name; pass a CSS color instead`,
    )
  return fallback
}

function XIcon() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={styles.closeIcon}
    >
      <path d="M18 6 6 18" />
      <path d="m6 6 12 12" />
    </svg>
  )
}

function StarIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" className={styles.star}>
      <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
    </svg>
  )
}

function Marquee({ children, speed }: { children: ReactNode; speed: number }) {
  const track = styles.track
  return (
    <div
      className={styles.marquee}
      style={{ "--duration": `${speed}s` } as CSSProperties}
    >
      <div className={track}>{children}</div>
      <div className={track} aria-hidden="true">
        {children}
      </div>
    </div>
  )
}

export function PromoBanner({
  title = "Special Offer",
  headline,
  price,
  originalPrice,
  currency = "$",
  ctaText = "Get Now",
  ctaHref = "#",
  marqueeText,
  position = "bottom-right",
  images,
  gradientFrom = DEFAULT_FROM,
  gradientTo = DEFAULT_TO,
  onClose,
  storageKey,
  delay = 0,
  defaultOpen = true,
  showPattern = false,
  onCtaClick,
  labels,
  className,
}: PromoBannerProps) {
  const id = `${useId()}-promo`
  const discount =
    originalPrice && price !== undefined
      ? Math.round(((originalPrice - price) / originalPrice) * 100)
      : null

  // Runs while the HTML is parsed: a dismissed banner never shows up
  const hideIfDismissed =
    storageKey &&
    `try{localStorage.getItem(${JSON.stringify(storageKey)})==="true"&&document.getElementById(${JSON.stringify(id)}).removeAttribute("open")}catch(e){}`.replace(
      /</g,
      "\\u003c",
    )

  return (
    <>
      <dialog
        id={id}
        open={defaultOpen}
        // The inline script may remove "open" before hydration
        suppressHydrationWarning
        aria-label={labels?.banner ?? "Promotional banner"}
        data-slot="promo-banner"
        data-position={position}
        style={{ "--promo-delay": `${delay}ms` } as CSSProperties}
        className={cx(styles.banner, className)}
      >
        {hideIfDismissed && (
          <script dangerouslySetInnerHTML={{ __html: hideIfDismissed }} />
        )}
        <div
          className={styles.hero}
          style={
            {
              "--promo-from": gradientColor(gradientFrom, DEFAULT_FROM),
              "--promo-to": gradientColor(gradientTo, DEFAULT_TO),
            } as CSSProperties
          }
        >
          {showPattern && <div aria-hidden="true" className={styles.pattern} />}
          <form method="dialog" className={styles.closeForm}>
            <button
              type="submit"
              className={styles.close}
              aria-label={labels?.close ?? "Close banner"}
            >
              <XIcon />
            </button>
          </form>

          {discount && (
            <div className={styles.discountWrap}>
              <span className={styles.discount}>-{discount}%</span>
            </div>
          )}

          <div className={styles.body}>
            <p className={styles.eyebrow}>{title}</p>
            <h3 className={styles.headline}>{headline}</h3>

            {price !== undefined && (
              <div className={styles.prices}>
                <span className={styles.price}>
                  {currency}
                  {price}
                </span>
                {originalPrice && (
                  <span className={styles.originalPrice}>
                    {currency}
                    {originalPrice}
                  </span>
                )}
              </div>
            )}

            {images && images.length > 0 && (
              <div className={styles.images}>
                {images.slice(0, 3).map((src) => (
                  <div key={src} className={styles.thumb}>
                    <img src={src} alt="" className={styles.thumbImage} />
                  </div>
                ))}
              </div>
            )}

            <a
              href={ctaHref}
              data-promo-cta=""
              target="_blank"
              rel="noopener noreferrer"
              className={styles.cta}
            >
              {ctaText}
            </a>
          </div>
        </div>

        {marqueeText && (
          <div className={styles.strip}>
            <Marquee speed={15}>
              {marqueeText.split(" • ").map((phrase, index) => (
                <Fragment key={index}>
                  <span className={styles.phrase}>{phrase}</span>
                  <StarIcon />
                </Fragment>
              ))}
            </Marquee>
          </div>
        )}
      </dialog>
      {(storageKey || onClose || onCtaClick) && (
        <PromoBannerStore
          dialogId={id}
          storageKey={storageKey}
          onClose={onClose}
          onCtaClick={onCtaClick}
        />
      )}
    </>
  )
}
