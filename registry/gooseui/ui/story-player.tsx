import type * as React from "react"
import { cn } from "@/lib/utils"
import {
  StoryPlayerController,
  type StoryPlayerHandle,
} from "@/registry/gooseui/ui/story-player.client"

export type { StoryPlayerHandle } from "@/registry/gooseui/ui/story-player.client"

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

// Progress and Ken Burns are CSS animations driven by --story-duration; the
// client island only toggles data attributes and listens for animationend.
const STYLES = `
[data-slot="story-player"] {
  -webkit-touch-callout: none;
}
[data-slot="story-slide"] {
  opacity: 0;
  visibility: hidden;
  transition: opacity 450ms ease, transform 450ms cubic-bezier(0.4, 0, 0.2, 1), filter 450ms ease, visibility 0s linear 450ms;
}
[data-slot="story-slide"][data-pos="active"] {
  opacity: 1;
  visibility: visible;
  transition-delay: 0s;
}
[data-transition="slide"] [data-slot="story-slide"] {
  opacity: 1;
}
[data-transition="slide"] [data-slot="story-slide"][data-pos="before"] {
  transform: translateX(-100%);
}
[data-transition="slide"] [data-slot="story-slide"][data-pos="after"] {
  transform: translateX(100%);
}
[data-transition="blur"] [data-slot="story-slide"]:not([data-pos="active"]) {
  filter: blur(18px);
  transform: scale(1.06);
}
[data-slot="story-fill"] {
  transform: scaleX(0);
  transform-origin: left center;
}
[data-slot="story-segment"][data-state="done"] [data-slot="story-fill"] {
  transform: scaleX(1);
}
[data-slot="story-segment"][data-state="active"] [data-slot="story-fill"] {
  animation: gooseui-story-fill var(--story-duration, 5000ms) linear forwards paused;
}
[data-slot="story-player"][data-running="true"]:not([data-buffering]) [data-slot="story-segment"][data-state="active"]:not([data-pending]) [data-slot="story-fill"] {
  animation-play-state: running;
}
[data-slot="story-player"][data-manual] [data-slot="story-segment"][data-state="active"] [data-slot="story-fill"] {
  animation: none;
  transform: scaleX(1);
}
[data-slot="story-player"][data-ken-burns] [data-slot="story-image"] {
  animation: gooseui-story-drift-a var(--story-duration, 5000ms) linear both paused;
}
[data-slot="story-player"][data-ken-burns] [data-slot="story-slide"][data-kb="1"] [data-slot="story-image"] {
  animation-name: gooseui-story-drift-b;
}
[data-slot="story-player"][data-running="true"]:not([data-buffering]) [data-slot="story-slide"][data-pos="active"] [data-slot="story-image"] {
  animation-play-state: running;
}
[data-slot="story-player"][data-paused-ui="true"] [data-icon="pause"],
[data-slot="story-player"]:not([data-paused-ui="true"]) [data-icon="play"] {
  display: none;
}
@keyframes gooseui-story-fill {
  from { transform: scaleX(0); }
  to { transform: scaleX(1); }
}
@keyframes gooseui-story-drift-a {
  from { transform: scale(1) translate3d(0, 0, 0); }
  to { transform: scale(1.12) translate3d(-2%, -1.5%, 0); }
}
@keyframes gooseui-story-drift-b {
  from { transform: scale(1.12) translate3d(2%, 1%, 0); }
  to { transform: scale(1) translate3d(0, 0, 0); }
}
@media (prefers-reduced-motion: reduce) {
  [data-slot="story-slide"] {
    transition: none !important;
    transform: none !important;
    filter: none !important;
  }
  [data-slot="story-image"] {
    animation: none !important;
  }
}
`

const zoneClass =
  "absolute inset-y-0 z-10 cursor-pointer touch-manipulation select-none outline-none [-webkit-tap-highlight-color:transparent] focus-visible:ring-[3px] focus-visible:ring-inset focus-visible:ring-ring/70"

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
      className={cn(
        "relative isolate aspect-9/16 w-full max-w-[340px] overflow-hidden rounded-xl bg-muted text-white outline-none select-none focus-visible:ring-[3px] focus-visible:ring-ring/60",
        className,
      )}
      {...props}
    >
      <style href="gooseui-story-player" precedence="default">
        {STYLES}
      </style>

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
            className="absolute inset-0 overflow-hidden"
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
                className="absolute inset-0 size-full object-cover"
              />
            ) : (
              <img
                data-slot="story-image"
                src={slide.src}
                alt={label}
                loading={i === 0 ? "eager" : "lazy"}
                decoding="async"
                draggable={false}
                className="absolute inset-0 size-full object-cover will-change-transform"
              />
            )}
            {slide.title || slide.subtitle ? (
              <div className="absolute inset-x-0 bottom-0 flex flex-col gap-1 px-4 pt-16 pb-5 [text-shadow:0_1px_6px_rgb(0_0_0/0.55)]">
                {slide.title ? (
                  <p className="text-xl leading-tight font-semibold text-balance">
                    {slide.title}
                  </p>
                ) : null}
                {slide.subtitle ? (
                  <p className="text-sm leading-snug text-white/90 text-pretty">
                    {slide.subtitle}
                  </p>
                ) : null}
              </div>
            ) : null}
          </div>
        )
      })}

      {/* Readability scrims over any photo */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 z-[5] h-28 bg-linear-to-b from-black/55 to-transparent"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 z-[5] h-40 bg-linear-to-t from-black/60 to-transparent"
      />

      <button
        type="button"
        data-story-action="prev"
        data-story-zone=""
        aria-label={text.previous}
        className={cn(zoneClass, "left-0 w-1/3")}
      />
      <button
        type="button"
        data-story-action="next"
        data-story-zone=""
        aria-label={text.next}
        className={cn(zoneClass, "right-0 w-2/3")}
      />

      <div className="pointer-events-none absolute inset-x-0 top-0 z-20 flex flex-col gap-2.5 p-3 [text-shadow:0_1px_4px_rgb(0_0_0/0.5)]">
        <ol aria-hidden="true" className="flex gap-1">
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
              className="h-[3px] flex-1 overflow-hidden rounded-full bg-white/35"
            >
              <div
                data-slot="story-fill"
                className="size-full rounded-full bg-white"
              />
            </li>
          ))}
        </ol>
        <div className="flex items-center gap-2">
          {avatar ? (
            <img
              src={avatar}
              alt=""
              loading="eager"
              decoding="async"
              className="size-8 shrink-0 rounded-full object-cover ring-1 ring-white/60"
            />
          ) : (
            <span
              aria-hidden="true"
              className="flex size-8 shrink-0 items-center justify-center rounded-full bg-white/20 text-xs font-semibold ring-1 ring-white/60"
            >
              {initials(author)}
            </span>
          )}
          <span className="truncate text-sm font-semibold">{author}</span>
          {meta ? (
            <span className="shrink-0 text-xs text-white/75">{meta}</span>
          ) : null}
          <button
            type="button"
            data-story-action="toggle"
            aria-label={autoplay ? text.pause : text.play}
            className="pointer-events-auto ml-auto flex size-8 shrink-0 cursor-pointer items-center justify-center rounded-full outline-none transition-colors hover:bg-white/20 focus-visible:ring-[3px] focus-visible:ring-white/70"
          >
            <svg
              data-icon="pause"
              viewBox="0 0 24 24"
              aria-hidden="true"
              className="size-4 fill-current"
            >
              <rect x="6" y="5" width="4" height="14" rx="1" />
              <rect x="14" y="5" width="4" height="14" rx="1" />
            </svg>
            <svg
              data-icon="play"
              viewBox="0 0 24 24"
              aria-hidden="true"
              className="size-4 fill-current"
            >
              <path d="M8 5.5v13a1 1 0 0 0 1.5.86l10.5-6.5a1 1 0 0 0 0-1.72L9.5 4.64A1 1 0 0 0 8 5.5Z" />
            </svg>
          </button>
        </div>
      </div>

      <div data-slot="story-announcer" aria-live="polite" className="sr-only" />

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
