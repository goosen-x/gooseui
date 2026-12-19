// GooseUI Story Player: moves between slides on tap zones, arrows and the fill's animationend,
// pauses on hold, Space or the toggle, plays the video slide for its own length, starts paused
// with reduced motion and stops when the card leaves the screen.
for (const root of document.querySelectorAll(".goose-story-player")) {
  const slides = [...root.querySelectorAll(".goose-story-player__slide")]
  const segments = [...root.querySelectorAll(".goose-story-player__segment")]
  const toggle = root.querySelector(".goose-story-player__toggle")
  const status = root.querySelector("[data-story-status]")
  const PHOTO = 5000
  let index = 0
  let userPaused = matchMedia("(prefers-reduced-motion: reduce)").matches
  let holding = false
  let held = false
  let holdTimer = 0
  let visible = true

  const restart = (el) => {
    if (!el) return
    el.style.animation = "none"
    void el.offsetWidth
    el.style.animation = ""
  }

  const running = () => !userPaused && !holding && visible

  const sync = () => {
    const on = running()
    root.dataset.running = String(on)
    toggle.setAttribute("aria-label", userPaused ? "Play" : "Pause")
    const video = slides[index].querySelector("video")
    if (video) on ? video.play().catch(() => {}) : video.pause()
  }

  const show = (next) => {
    if (next < 0) next = 0
    if (next >= slides.length) {
      userPaused = true
      status.textContent = "The story ended"
      sync()
      return
    }
    const old = slides[index].querySelector("video")
    if (old && next !== index) old.pause()
    index = next
    slides.forEach((slide, i) => {
      slide.dataset.pos = i < index ? "before" : i === index ? "active" : "after"
      slide.setAttribute("aria-hidden", String(i !== index))
    })
    segments.forEach((segment, i) => {
      if (i < index) segment.dataset.state = "done"
      else if (i === index) segment.dataset.state = "active"
      else delete segment.dataset.state
    })
    const slide = slides[index]
    const video = slide.querySelector("video")
    if (video) {
      video.currentTime = 0
      const length = Number.isFinite(video.duration) ? video.duration * 1000 : 11000
      root.style.setProperty("--story-duration", `${Math.round(length)}ms`)
    } else {
      root.style.setProperty("--story-duration", `${PHOTO}ms`)
    }
    restart(segments[index].querySelector(".goose-story-player__fill"))
    restart(slide.querySelector(".goose-story-player__media--image"))
    status.textContent = `Slide ${index + 1} of ${slides.length}: ${slide.querySelector(".goose-story-player__title").textContent}`
    sync()
  }

  // The fill is the timer: when it finishes, the next slide comes
  root.addEventListener("animationend", (event) => {
    if (event.target.classList.contains("goose-story-player__fill") && event.target.closest(".goose-story-player__segment") === segments[index]) show(index + 1)
  })

  const video = root.querySelector("video")
  video?.addEventListener("loadedmetadata", () => {
    if (slides[index].contains(video)) root.style.setProperty("--story-duration", `${Math.round(video.duration * 1000)}ms`)
  })

  // Tap zones: a short tap moves, a long press only pauses
  for (const zone of root.querySelectorAll(".goose-story-player__zone")) {
    const step = zone.classList.contains("goose-story-player__zone--prev") ? -1 : 1
    zone.addEventListener("pointerdown", () => {
      held = false
      holdTimer = setTimeout(() => {
        held = true
        holding = true
        sync()
      }, 250)
    })
    const release = () => {
      clearTimeout(holdTimer)
      if (holding) {
        holding = false
        sync()
      }
    }
    zone.addEventListener("pointerup", release)
    zone.addEventListener("pointercancel", release)
    zone.addEventListener("pointerleave", release)
    zone.addEventListener("contextmenu", (event) => event.preventDefault())
    zone.addEventListener("click", () => {
      if (held) return
      if (step > 0 && index === slides.length - 1 && userPaused) return
      show(index + step)
    })
  }

  toggle.addEventListener("click", () => {
    if (userPaused && index === slides.length - 1 && segments[index].dataset.state === "active" && status.textContent === "The story ended") {
      show(0)
    }
    userPaused = !userPaused
    sync()
  })

  root.addEventListener("keydown", (event) => {
    if (event.target !== root) return
    const forward = getComputedStyle(root).direction === "rtl" ? "ArrowLeft" : "ArrowRight"
    const back = forward === "ArrowRight" ? "ArrowLeft" : "ArrowRight"
    if (event.key === forward) show(index + 1)
    else if (event.key === back) show(index - 1)
    else if (event.key === "Home") show(0)
    else if (event.key === "End") show(slides.length - 1)
    else if (event.key === " " || event.key === "k") {
      userPaused = !userPaused
      sync()
    } else return
    event.preventDefault()
  })

  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting
    sync()
  }, { threshold: 0.5 }).observe(root)

  show(0)
}
