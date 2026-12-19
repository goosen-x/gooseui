import type { CSSProperties, ReactNode } from "react"
import styles from "./silhouette-reveal.module.css"

const cx = (...names: (string | false | null | undefined)[]) =>
  names.filter(Boolean).join(" ")

export type SilhouetteRevealLabels = {
  /** Accessible name of the trigger while the image is hidden */
  reveal: string
  /** Text read instead of the alt while the image is hidden, so it does not give the answer away */
  hidden: string
}

const defaultLabels: SilhouetteRevealLabels = {
  reveal: "Reveal image",
  hidden: "Hidden image",
}

export type SilhouetteRevealProps = {
  /** Image URL. Works best with a transparent background (PNG, SVG, WebP) */
  src: string
  /** Alt text, read once the image is revealed */
  alt: string
  /** Revealed state set from outside. With trigger="manual" it is the only switch */
  revealed?: boolean
  /** Start revealed (click trigger) */
  defaultRevealed?: boolean
  /** What reveals the image: click, hover/focus or only the `revealed` prop */
  trigger?: "click" | "hover" | "manual"
  /** Transition duration in ms */
  duration?: number
  /** Form field name of the click checkbox, so the state reaches FormData */
  name?: string
  className?: string
  imageClassName?: string
  /** Classes for the silhouette layer. Its color is `currentColor` */
  silhouetteClassName?: string
  labels?: Partial<SilhouetteRevealLabels>
  /** Content rendered on top, for example a caption */
  children?: ReactNode
}

// Escape characters that would break a quoted CSS url()
const cssUrl = (src: string) =>
  `url("${src.replace(/["\\\n]/g, (c) => encodeURIComponent(c))}")`

// Revealed when: the prop says so, the click checkbox is checked,
// or (hover trigger) the pointer or keyboard focus is on it
export function SilhouetteReveal({
  src,
  alt,
  revealed,
  defaultRevealed = false,
  trigger = "click",
  duration = 700,
  name,
  className,
  imageClassName,
  silhouetteClassName,
  labels: labelsProp,
  children,
}: SilhouetteRevealProps) {
  const labels = { ...defaultLabels, ...labelsProp }
  const mask = cssUrl(src)

  const rootProps = {
    "data-slot": "silhouette-reveal",
    "data-trigger": trigger,
    "data-revealed": revealed || undefined,
    style: { "--sr-duration": `${duration}ms` } as CSSProperties,
    className: cx(styles.root, className),
  }

  const layers = (
    <>
      <img
        src={src}
        alt=""
        draggable={false}
        className={cx(styles.image, imageClassName)}
      />
      <span
        aria-hidden
        className={cx(styles.silhouette, silhouetteClassName)}
        style={{ "--sr-mask": mask } as CSSProperties}
      />
      <span className={cx(styles.srOnly, styles.hiddenText)}>
        {labels.hidden}
      </span>
      <span className={cx(styles.srOnly, styles.shownText)}>{alt}</span>
      {children}
    </>
  )

  if (trigger === "click") {
    return (
      <label {...rootProps}>
        <input
          type="checkbox"
          name={name}
          aria-label={labels.reveal}
          defaultChecked={defaultRevealed || revealed}
          className={cx(styles.srOnly, styles.input)}
        />
        {layers}
      </label>
    )
  }

  if (trigger === "hover") {
    return (
      <div {...rootProps} tabIndex={0} role="group" aria-label={labels.reveal}>
        {layers}
      </div>
    )
  }

  return <div {...rootProps}>{layers}</div>
}
