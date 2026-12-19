// GooseUI Video Synced Steps: follows video time to mark the current step and fill its bar, seeks on
// a step click, plays only while on screen and starts paused for reduced motion.
for (const root of document.querySelectorAll(".goose-video-synced-steps")) {
  const video = root.querySelector(".goose-video-synced-steps__video")
  const toggle = root.querySelector(".goose-video-synced-steps__toggle")
  const list = root.querySelector(".goose-video-synced-steps__list")
  const steps = [...root.querySelectorAll(".goose-video-synced-steps__step")]
  const starts = steps.map((step) => Number(step.dataset.start))
  let userPaused = matchMedia("(prefers-reduced-motion: reduce)").matches
  let visible = false
  let frame = 0

  const update = () => {
    const time = video.currentTime
    let index = 0
    starts.forEach((start, i) => {
      if (time >= start) index = i
    })
    steps.forEach((step, i) => {
      if (i === index) step.setAttribute("aria-current", "step")
      else step.removeAttribute("aria-current")
    })
    const start = starts[index]
    const end = starts[index + 1] ?? (Number.isFinite(video.duration) ? video.duration : start + 1)
    const ratio = Math.min(1, Math.max(0, (time - start) / (end - start)))
    list.style.setProperty("--progress", ratio.toFixed(4))
    if (!video.paused) frame = requestAnimationFrame(update)
  }

  const setPlaying = (playing) => {
    toggle.toggleAttribute("data-playing", playing)
    toggle.setAttribute("aria-label", playing ? toggle.dataset.pauseLabel : toggle.dataset.playLabel)
    cancelAnimationFrame(frame)
    update()
  }

  video.addEventListener("play", () => setPlaying(true))
  video.addEventListener("pause", () => setPlaying(false))
  video.addEventListener("seeked", update)
  video.addEventListener("loadedmetadata", update)

  toggle.addEventListener("click", () => {
    userPaused = !video.paused
    if (video.paused) video.play().catch(() => {})
    else video.pause()
  })

  steps.forEach((step, i) => {
    step.addEventListener("click", () => {
      video.currentTime = starts[i] + 0.01
      update()
      if (!userPaused && visible) video.play().catch(() => {})
    })
  })

  new IntersectionObserver(
    ([entry]) => {
      visible = entry.isIntersecting
      if (!visible) video.pause()
      else if (!userPaused) video.play().catch(() => {})
    },
    { threshold: 0.25 },
  ).observe(video)

  update()
}
