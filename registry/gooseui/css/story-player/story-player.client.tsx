"use client"

import * as React from "react"

export type StoryPlayerHandle = {
  /** Next slide; on the last slide it loops or calls `onEnd` */
  next: () => void
  /** Previous slide; on the first slide it restarts the slide */
  prev: () => void
  /** Jumps to a slide (clamped to the valid range) */
  goTo: (index: number) => void
  /** Starts or resumes the timer (works under reduced motion too) */
  play: () => void
  /** Pauses the timer and the current video */
  pause: () => void
}

export type StoryPlayerSlideInfo = {
  video: boolean
  /** Milliseconds, or null for a video that takes its length from metadata */
  duration: number | null
}

type StoryPlayerControllerProps = {
  handleRef?: React.Ref<StoryPlayerHandle>
  slides: StoryPlayerSlideInfo[]
  defaultDuration: number
  autoplay: boolean
  loop: boolean
  labels: { play: string; pause: string; slide: string }
  onChange?: (index: number) => void
  onEnd?: () => void
}

// CSS Modules scope keyframe names, so the fill is matched by its local name
const FILL_ANIMATION = "storyFill"
const HOLD_MS = 200
const METADATA_TIMEOUT_MS = 4000

const clamp = (value: number, min: number, max: number) =>
  Math.min(max, Math.max(min, value))

const format = (template: string, current: number, total: number) =>
  template
    .replace("{current}", String(current))
    .replace("{total}", String(total))

/** Restarts the CSS animation of an element that is already running one */
function restartAnimation(el: HTMLElement | null) {
  if (!el) return
  el.style.animation = "none"
  void el.offsetWidth
  el.style.animation = ""
}

/**
 * Behaviour island of the server-rendered StoryPlayer. All state lives in
 * data attributes on the root and in a plain object, so React never
 * re-renders the player. The progress fill is a CSS animation; the island
 * only reacts to its `animationend` (filtered by name and target).
 */
export function StoryPlayerController({
  handleRef,
  slides,
  defaultDuration,
  autoplay,
  loop,
  labels,
  onChange,
  onEnd,
}: StoryPlayerControllerProps) {
  const anchor = React.useRef<HTMLSpanElement>(null)
  const controls = React.useRef<StoryPlayerHandle | null>(null)
  const options = React.useRef({
    slides,
    defaultDuration,
    autoplay,
    loop,
    labels,
    onChange,
    onEnd,
  })
  options.current = {
    slides,
    defaultDuration,
    autoplay,
    loop,
    labels,
    onChange,
    onEnd,
  }

  React.useImperativeHandle(
    handleRef,
    () => ({
      next: () => controls.current?.next(),
      prev: () => controls.current?.prev(),
      goTo: (index: number) => controls.current?.goTo(index),
      play: () => controls.current?.play(),
      pause: () => controls.current?.pause(),
    }),
    [],
  )

  const count = slides.length

  React.useEffect(() => {
    const root = anchor.current?.parentElement
    if (!root || count === 0) return

    const segments = Array.from(
      root.querySelectorAll<HTMLElement>('[data-slot="story-segment"]'),
    )
    const slideEls = Array.from(
      root.querySelectorAll<HTMLElement>('[data-slot="story-slide"]'),
    )
    const announcer = root.querySelector<HTMLElement>(
      '[data-slot="story-announcer"]',
    )
    const toggleButton = root.querySelector<HTMLElement>(
      '[data-story-action="toggle"]',
    )
    const videos = slideEls.map((el) => el.querySelector("video"))
    const images = slideEls.map((el) =>
      el.querySelector<HTMLElement>('[data-slot="story-image"]'),
    )
    if (segments.length !== count || slideEls.length !== count) return

    const abort = new AbortController()
    const { signal } = abort
    const timers = new Set<number>()
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)")

    const state = {
      index: clamp(Number(root.dataset.index) || 0, 0, count - 1),
      // Starts paused when autoplay is off, or on reduced motion (opt in with play)
      userPaused: !options.current.autoplay || reducedMotion.matches,
      manual: false,
      holding: false,
      buffering: false,
      ended: false,
      visible: typeof IntersectionObserver === "undefined",
      docHidden: document.hidden,
    }
    state.manual = state.userPaused

    const durations: (number | null)[] = options.current.slides.map(
      (slide) => slide.duration,
    )

    const resolveDuration = (i: number, ms: number) => {
      durations[i] = ms
      segments[i].style.setProperty("--story-duration", `${Math.round(ms)}ms`)
      slideEls[i].style.setProperty("--story-duration", `${Math.round(ms)}ms`)
      delete segments[i].dataset.pending
    }

    // Video length comes from metadata; until then the segment stays pending
    videos.forEach((video, i) => {
      if (!video || durations[i] !== null) return
      const fallback = () => {
        if (durations[i] === null) {
          resolveDuration(i, options.current.defaultDuration)
        }
      }
      const fromMetadata = () => {
        if (durations[i] !== null) return
        const seconds = video.duration
        resolveDuration(
          i,
          Number.isFinite(seconds) && seconds > 0
            ? seconds * 1000
            : options.current.defaultDuration,
        )
      }
      if (video.readyState >= 1) {
        fromMetadata()
      } else {
        video.addEventListener("loadedmetadata", fromMetadata, {
          once: true,
          signal,
        })
        video.addEventListener("error", fallback, { once: true, signal })
        timers.add(window.setTimeout(fallback, METADATA_TIMEOUT_MS))
      }
      video.addEventListener(
        "waiting",
        () => {
          if (videos[state.index] !== video) return
          state.buffering = true
          apply()
        },
        { signal },
      )
      const recovered = () => {
        if (!state.buffering) return
        state.buffering = false
        apply()
      }
      video.addEventListener("playing", recovered, { signal })
      video.addEventListener("canplay", recovered, { signal })
    })

    function apply() {
      const running =
        !state.userPaused &&
        !state.holding &&
        state.visible &&
        !state.docHidden &&
        !state.ended
      const pausedUi = state.userPaused || state.ended
      root?.setAttribute("data-running", String(running))
      root?.setAttribute("data-paused-ui", String(pausedUi))
      root?.toggleAttribute("data-holding", state.holding)
      root?.toggleAttribute("data-manual", state.manual)
      root?.toggleAttribute("data-buffering", state.buffering)
      toggleButton?.setAttribute(
        "aria-label",
        pausedUi ? options.current.labels.play : options.current.labels.pause,
      )
      videos.forEach((video, i) => {
        if (!video) return
        if (i === state.index && running) {
          video.play().catch(() => {})
        } else {
          video.pause()
        }
      })
    }

    function preloadNext(from: number) {
      const nextEl = slideEls[(from + 1) % count]
      const image = nextEl.querySelector("img")
      if (image && image.loading === "lazy") image.loading = "eager"
      const video = nextEl.querySelector("video")
      if (video && video.preload !== "auto") video.preload = "auto"
    }

    /** Syncs segments, slides and the active media with `state.index` */
    function render(announce: boolean) {
      segments.forEach((segment, j) => {
        segment.dataset.state =
          j < state.index ? "done" : j === state.index ? "active" : "upcoming"
      })
      slideEls.forEach((slide, j) => {
        slide.dataset.pos =
          j < state.index ? "before" : j === state.index ? "active" : "after"
        slide.inert = j !== state.index
      })
      if (root) root.dataset.index = String(state.index)
      // The fill and the Ken Burns drift always start from zero on activation
      restartAnimation(
        segments[state.index].querySelector<HTMLElement>(
          '[data-slot="story-fill"]',
        ),
      )
      restartAnimation(images[state.index])
      const video = videos[state.index]
      if (video) {
        try {
          video.currentTime = 0
        } catch {}
      }
      preloadNext(state.index)
      if (announce && announcer) {
        announcer.textContent = format(
          options.current.labels.slide,
          state.index + 1,
          count,
        )
      }
    }

    function setIndex(next: number, announce: boolean) {
      const previous = state.index
      state.index = next
      state.ended = false
      state.buffering = false
      render(announce)
      apply()
      if (next !== previous) options.current.onChange?.(next)
    }

    function finish() {
      state.ended = true
      segments.forEach((segment) => {
        segment.dataset.state = "done"
      })
      apply()
      options.current.onEnd?.()
    }

    function goNext(announce: boolean) {
      if (state.index < count - 1) setIndex(state.index + 1, announce)
      else if (options.current.loop) setIndex(0, announce)
      else finish()
    }

    function goPrev(announce: boolean) {
      // On the first slide this restarts it
      setIndex(Math.max(0, state.index - 1), announce)
    }

    function play() {
      const wasEnded = state.ended
      state.userPaused = false
      state.manual = false
      if (wasEnded) setIndex(0, true)
      else apply()
    }

    function pause() {
      state.userPaused = true
      apply()
    }

    controls.current = {
      next: () => goNext(true),
      prev: () => goPrev(true),
      goTo: (index) => setIndex(clamp(Math.round(index), 0, count - 1), true),
      play,
      pause,
    }

    // Autoplay advance: the fill of the active segment finished
    root.addEventListener(
      "animationend",
      (event) => {
        if (!event.animationName.includes(FILL_ANIMATION)) return
        const target = event.target as HTMLElement
        if (target.dataset.slot !== "story-fill") return
        const segment = target.closest<HTMLElement>(
          '[data-slot="story-segment"]',
        )
        if (!segment || Number(segment.dataset.index) !== state.index) return
        goNext(false)
      },
      { signal },
    )

    // Hold to pause: a press on a tap zone longer than HOLD_MS pauses until
    // release, and that release is not counted as a tap
    let holdTimer = 0
    let suppressClick = false
    const release = (event: Event) => {
      window.clearTimeout(holdTimer)
      window.removeEventListener("pointerup", release)
      window.removeEventListener("pointercancel", release)
      if (state.holding) {
        state.holding = false
        suppressClick = event.type === "pointerup"
        apply()
      }
    }
    root.addEventListener(
      "pointerdown",
      (event) => {
        suppressClick = false
        if (event.pointerType === "mouse" && event.button !== 0) return
        const zone = (event.target as Element).closest("[data-story-zone]")
        if (!zone) return
        window.clearTimeout(holdTimer)
        holdTimer = window.setTimeout(() => {
          state.holding = true
          apply()
        }, HOLD_MS)
        window.addEventListener("pointerup", release)
        window.addEventListener("pointercancel", release)
      },
      { signal },
    )
    // A long touch on a zone must not open the context menu or select text
    root.addEventListener(
      "contextmenu",
      (event) => {
        if ((event.target as Element).closest("[data-story-zone]")) {
          event.preventDefault()
        }
      },
      { signal },
    )

    root.addEventListener(
      "click",
      (event) => {
        const el = (event.target as Element).closest<HTMLElement>(
          "[data-story-action]",
        )
        if (!el) return
        if (suppressClick && el.hasAttribute("data-story-zone")) {
          suppressClick = false
          return
        }
        const action = el.dataset.storyAction
        if (action === "prev") goPrev(true)
        else if (action === "next") goNext(true)
        else if (action === "toggle") {
          if (state.userPaused || state.ended) play()
          else pause()
        }
      },
      { signal },
    )

    root.addEventListener(
      "keydown",
      (event) => {
        if (event.altKey || event.ctrlKey || event.metaKey) return
        if (event.key === "ArrowLeft") {
          event.preventDefault()
          goPrev(true)
        } else if (event.key === "ArrowRight") {
          event.preventDefault()
          goNext(true)
        } else if (event.key === " " && event.target === root) {
          event.preventDefault()
          if (state.userPaused || state.ended) play()
          else pause()
        }
      },
      { signal },
    )

    // Plays only while the player is on screen and the tab is visible
    let observer: IntersectionObserver | undefined
    if (typeof IntersectionObserver !== "undefined") {
      observer = new IntersectionObserver(
        (entries) => {
          const entry = entries[entries.length - 1]
          state.visible =
            entry.isIntersecting && entry.intersectionRatio >= 0.25
          apply()
        },
        { threshold: [0, 0.25, 0.5] },
      )
      observer.observe(root)
    }
    document.addEventListener(
      "visibilitychange",
      () => {
        state.docHidden = document.hidden
        apply()
      },
      { signal },
    )
    reducedMotion.addEventListener(
      "change",
      (event) => {
        if (event.matches) pause()
      },
      { signal },
    )

    render(false)
    apply()

    return () => {
      abort.abort()
      observer?.disconnect()
      window.clearTimeout(holdTimer)
      for (const timer of timers) window.clearTimeout(timer)
      window.removeEventListener("pointerup", release)
      window.removeEventListener("pointercancel", release)
      controls.current = null
      for (const video of videos) video?.pause()
    }
  }, [count])

  return <span ref={anchor} hidden />
}
