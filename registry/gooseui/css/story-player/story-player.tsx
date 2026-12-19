import type * as React from "react"

import {
  StoryPlayerController,
  type StoryPlayerHandle,
} from "./story-player.client"
import styles from "./story-player.module.css"

export type { StoryPlayerHandle } from "./story-player.client"

const cx = (...names: (string | false | null | undefined)[]) =>
  names.filter(Boolean).join(" ")

export type StoryPlayerSlide = {
  /** Image or video URL */
  src: string
  /** Detected from the file extension when omitted */
  type?: "image" | "video"
  title?: string
  subtitle?: string
  /** Milliseconds. Defaults to the player `duration`, or the video length */
  duration?: number
  /** Alt text of an image, accessible name of a video. Falls back to the title */
  alt?: string
  /** Poster of a video slide */
  poster?: string
}

export type StoryPlayerTransition = "fade" | "slide" | "blur"

export type StoryPlayerLabels = {
  /** Used in the region name: "Story: author" */
  story: string
  /** aria-roledescription of the region */
  roleDescription: string
  previous: string
  next: string
  pause: string
  play: string
  /** Announced on manual navigation. `{current}` and `{total}` are replaced */
  slide: string
}

export type StoryPlayerProps = Omit<
  React.ComponentProps<"div">,
  "ref" | "children" | "onChange"
> & {
  slides: StoryPlayerSlide[]
  /** Name shown in the header */
  author: string
  /** Avatar URL. Initials of the author are shown without it */
  avatar?: string
  /** Small text next to the author, e.g. "2h" */
  meta?: string
  /** Default time per slide in milliseconds */
  duration?: number
  /** Plays while the player is on screen. Off under reduced motion until play() or the button */
  autoplay?: boolean
  /** Goes back to the first slide after the last one; otherwise `onEnd` fires */
  loop?: boolean
  transition?: StoryPlayerTransition
  /** Slow zoom and drift of photos */
  kenBurns?: boolean
  /** Texts; every key is optional and English by default */
  labels?: Partial<StoryPlayerLabels>
  /** Called with the new index when the slide changes */
  onChange?: (index: number) => void
  /** Called after the last slide when `loop` is off */
  onEnd?: () => void
  /** `next`, `prev`, `goTo`, `play`, `pause` */
  ref?: React.Ref<StoryPlayerHandle>
}

const DEFAULT_LABELS: StoryPlayerLabels = {
  story: "Story",
  roleDescription: "story",
  previous: "Previous slide",
  next: "Next slide",
  pause: "Pause story",
  play: "Play story",
  slide: "Slide {current} of {total}",
}

const VIDEO_EXTENSION = /\.(mp4|webm|mov|m4v|ogv)(?:[?#].*)?$/i

const isVideo = (slide: StoryPlayerSlide) =>
  slide.type ? slide.type === "video" : VIDEO_EXTENSION.test(slide.src)

const initials = (name: string) =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("")

const fill = (template: string, current: number, total: number) =>
  template
    .replace("{current}", String(current))
    .replace("{total}", String(total))

/**
 * Stories-style player: a 9:16 card with segmented progress, tap zones and
 * hold to pause. Markup is rendered on the server; the segment fill and the
 * photo drift are CSS animations, and a small client island handles
 * navigation, pausing, visibility and video.
 */
export function StoryPlayer({
  slides,
  author,
  avatar,
  meta,
  duration = 5000,
  autoplay = true,
  loop = true,
  transition = "fade",
  kenBurns = true,
  labels,
  onChange,
  onEnd,
  ref,
  className,
  ...props
}: StoryPlayerProps) {
  const text = { ...DEFAULT_LABELS, ...labels }
  const total = slides.length
  const info = slides.map((slide) => {
    const video = isVideo(slide)
    return {
      video,
      duration: slide.duration ?? (video ? null : duration),
    }
  })

  return (
    <div
      data-slot="story-player"
      role="group"
      aria-roledescription={text.roleDescription}
      aria-label={`${text.story}: ${author}`}
      tabIndex={0}
      data-index={0}
      data-running="false"
      data-paused-ui={autoplay ? "false" : "true"}
      data-manual={autoplay ? undefined : ""}
      data-transition={transition}
      data-ken-burns={kenBurns ? "" : undefined}
      className={cx(styles.player, className)}
      {...props}
    >
      {slides.map((slide, i) => {
        const video = info[i].video
        const label = slide.alt ?? slide.title ?? ""
        return (
          <div
            key={`${slide.src}-${i}`}
            data-slot="story-slide"
            data-pos={i === 0 ? "active" : "after"}
            data-kb={i % 2}
            role="group"
            aria-label={fill(text.slide, i + 1, total)}
            inert={i !== 0}
            style={
              {
                "--story-duration": `${info[i].duration ?? duration}ms`,
              } as React.CSSProperties
            }
            className={styles.slide}
          >
            {video ? (
              <video
                src={slide.src}
                poster={slide.poster}
                aria-label={label || undefined}
                muted
                loop
                playsInline
                preload={i === 0 ? "auto" : "metadata"}
                className={styles.media}
              />
            ) : (
              <img
                data-slot="story-image"
                src={slide.src}
                alt={label}
                loading={i === 0 ? "eager" : "lazy"}
                decoding="async"
                draggable={false}
                className={cx(styles.media, styles.image)}
              />
            )}
            {slide.title || slide.subtitle ? (
              <div className={styles.caption}>
                {slide.title ? (
                  <p className={styles.title}>{slide.title}</p>
                ) : null}
                {slide.subtitle ? (
                  <p className={styles.subtitle}>{slide.subtitle}</p>
                ) : null}
              </div>
            ) : null}
          </div>
        )
      })}

      {/* Readability scrim under the header */}
      <div aria-hidden="true" className={styles.scrimTop} />

      <button
        type="button"
        data-story-action="prev"
        data-story-zone=""
        aria-label={text.previous}
        className={styles.zone}
      />
      <button
        type="button"
        data-story-action="next"
        data-story-zone=""
        aria-label={text.next}
        className={styles.zone}
      />

      <div className={styles.chrome}>
        <ol aria-hidden="true" className={styles.segments}>
          {slides.map((slide, i) => (
            <li
              key={`${slide.src}-${i}`}
              data-slot="story-segment"
              data-index={i}
              data-state={i === 0 ? "active" : "upcoming"}
              data-pending={
                info[i].video && info[i].duration === null ? "" : undefined
              }
              style={
                info[i].duration === null
                  ? undefined
                  : ({
                      "--story-duration": `${info[i].duration}ms`,
                    } as React.CSSProperties)
              }
              className={styles.segment}
            >
              <div data-slot="story-fill" className={styles.fill} />
            </li>
          ))}
        </ol>
        <div className={styles.header}>
          {avatar ? (
            <img
              src={avatar}
              alt=""
              loading="eager"
              decoding="async"
              className={styles.avatar}
            />
          ) : (
            <span aria-hidden="true" data-initials="" className={styles.avatar}>
              {initials(author)}
            </span>
          )}
          <span className={styles.author}>{author}</span>
          {meta ? <span className={styles.meta}>{meta}</span> : null}
          <button
            type="button"
            data-story-action="toggle"
            aria-label={autoplay ? text.pause : text.play}
            className={styles.toggle}
          >
            <svg
              data-icon="pause"
              viewBox="0 0 24 24"
              aria-hidden="true"
              className={styles.icon}
            >
              <rect x="6" y="5" width="4" height="14" rx="1" />
              <rect x="14" y="5" width="4" height="14" rx="1" />
            </svg>
            <svg
              data-icon="play"
              viewBox="0 0 24 24"
              aria-hidden="true"
              className={styles.icon}
            >
              <path d="M8 5.5v13a1 1 0 0 0 1.5.86l10.5-6.5a1 1 0 0 0 0-1.72L9.5 4.64A1 1 0 0 0 8 5.5Z" />
            </svg>
          </button>
        </div>
      </div>

      <div
        data-slot="story-announcer"
        aria-live="polite"
        className={styles.srOnly}
      />

      <StoryPlayerController
        handleRef={ref}
        slides={info}
        defaultDuration={duration}
        autoplay={autoplay}
        loop={loop}
        labels={{ play: text.play, pause: text.pause, slide: text.slide }}
        onChange={onChange}
        onEnd={onEnd}
      />
    </div>
  )
}
