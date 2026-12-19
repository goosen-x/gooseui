"use client"

import * as React from "react"
import styles from "./video-synced-steps.module.css"

const cx = (...names: (string | false | null | undefined)[]) =>
  names.filter(Boolean).join(" ")

export type VideoSyncedStep = {
  title: React.ReactNode
  description?: React.ReactNode
  /** Second of the video where this step begins */
  start: number
}

export type VideoSyncedStepsLabels = {
  play?: string
  pause?: string
  steps?: string
}

export type VideoSyncedStepsProps = Omit<
  React.ComponentProps<"div">,
  "children"
> & {
  src: string
  poster?: string
  steps: VideoSyncedStep[]
  /** `side`: video next to the list, `stack`: video above the list */
  layout?: "side" | "stack"
  /** Classes for the <video>, e.g. one that changes the aspect ratio */
  videoClassName?: string
  /** Start playing automatically when visible (off for reduced motion) */
  autoPlay?: boolean
  labels?: VideoSyncedStepsLabels
  onStepChange?: (index: number) => void
}

function Icon({ playing }: { playing: boolean }) {
  return (
    <svg
      viewBox="0 0 24 24"
      aria-hidden="true"
      className={styles.icon}
      fill="currentColor"
    >
      <path
        d={
          playing
            ? "M6 4h4v16H6zM14 4h4v16h-4z"
            : "M7 4.5v15a1 1 0 0 0 1.5.86l12.5-7.5a1 1 0 0 0 0-1.72L8.5 3.64A1 1 0 0 0 7 4.5Z"
        }
      />
    </svg>
  )
}

export function VideoSyncedSteps({
  src,
  poster,
  steps,
  layout = "side",
  videoClassName,
  autoPlay = true,
  labels,
  onStepChange,
  className,
  ...props
}: VideoSyncedStepsProps) {
  const videoRef = React.useRef<HTMLVideoElement>(null)
  const listRef = React.useRef<HTMLOListElement>(null)
  const pausedRef = React.useRef(!autoPlay)
  const visibleRef = React.useRef(false)
  // Survives effect re-runs, so a new `steps` array does not re-fire onStepChange
  const reportedRef = React.useRef(-1)
  const [active, setActive] = React.useState(0)
  const [playing, setPlaying] = React.useState(false)
  const onStepChangeRef = React.useRef(onStepChange)
  onStepChangeRef.current = onStepChange

  // Sorted copy so `start` order in props does not matter
  const ordered = React.useMemo(
    () => [...steps].sort((a, b) => a.start - b.start),
    [steps],
  )

  React.useEffect(() => {
    const video = videoRef.current
    if (!video) return
    let frame = 0

    const update = () => {
      const time = video.currentTime
      let index = 0
      ordered.forEach((step, i) => {
        if (time >= step.start) index = i
      })
      if (index !== reportedRef.current) {
        reportedRef.current = index
        setActive(index)
        onStepChangeRef.current?.(index)
      }
      const start = ordered[index]?.start ?? 0
      const end =
        ordered[index + 1]?.start ??
        (Number.isFinite(video.duration) ? video.duration : start + 1)
      const ratio = Math.min(1, Math.max(0, (time - start) / (end - start)))
      // The bar of the active step reads --progress, the rest stay at 0
      listRef.current?.style.setProperty("--progress", String(ratio))
      if (!video.paused) frame = requestAnimationFrame(update)
    }
    const onPlay = () => {
      setPlaying(true)
      cancelAnimationFrame(frame)
      update()
    }
    const onPause = () => {
      setPlaying(false)
      cancelAnimationFrame(frame)
      update()
    }

    // Play only while on screen
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
      pausedRef.current = true
    }
    const observer = new IntersectionObserver(
      ([entry]) => {
        visibleRef.current = entry.isIntersecting
        if (!entry.isIntersecting) video.pause()
        else if (!pausedRef.current) video.play().catch(() => {})
      },
      { threshold: 0.25 },
    )
    observer.observe(video)

    const events: [string, () => void][] = [
      ["play", onPlay],
      ["pause", onPause],
      ["seeked", update],
      ["loadedmetadata", update],
    ]
    for (const [type, fn] of events) video.addEventListener(type, fn)
    if (video.paused) update()
    else onPlay()
    return () => {
      cancelAnimationFrame(frame)
      observer.disconnect()
      for (const [type, fn] of events) video.removeEventListener(type, fn)
    }
  }, [ordered])

  const toggle = () => {
    const video = videoRef.current
    if (!video) return
    pausedRef.current = !video.paused
    if (video.paused) video.play().catch(() => {})
    else video.pause()
  }

  const seekTo = (start: number) => {
    const video = videoRef.current
    if (!video) return
    video.currentTime = start + 0.01
    if (!pausedRef.current && visibleRef.current) video.play().catch(() => {})
  }

  return (
    <div
      data-slot="video-synced-steps"
      data-layout={layout}
      className={cx(styles.root, className)}
      {...props}
    >
      <div className={styles.media}>
        <video
          ref={videoRef}
          src={src}
          poster={poster}
          muted
          loop
          playsInline
          preload="metadata"
          aria-hidden
          tabIndex={-1}
          className={cx(styles.video, videoClassName)}
        />
        <button
          type="button"
          onClick={toggle}
          aria-label={
            playing
              ? (labels?.pause ?? "Pause video")
              : (labels?.play ?? "Play video")
          }
          className={styles.toggle}
        >
          <Icon playing={playing} />
        </button>
      </div>

      <ol
        ref={listRef}
        aria-label={labels?.steps ?? "Steps"}
        className={styles.list}
      >
        {ordered.map((step, index) => {
          const isActive = index === active
          return (
            <li key={`${step.start}-${index}`}>
              <button
                type="button"
                onClick={() => seekTo(step.start)}
                aria-current={isActive ? "step" : undefined}
                className={styles.step}
              >
                <span
                  data-done={index < active || undefined}
                  className={styles.number}
                >
                  {index + 1}
                </span>
                <span className={styles.text}>
                  <span className={styles.title}>{step.title}</span>
                  {step.description ? (
                    <span className={styles.description}>
                      <span className={styles.descriptionInner}>
                        {step.description}
                      </span>
                    </span>
                  ) : null}
                </span>
                <span aria-hidden className={styles.progress} />
              </button>
            </li>
          )
        })}
      </ol>
    </div>
  )
}
