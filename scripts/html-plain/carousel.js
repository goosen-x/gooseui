// GooseUI Carousel controller. The current slide is the one whose start edge is nearest to the
// viewport's start edge (measured with rects, so it works in RTL and vertically). Arrows move
// one slide (or one page of three), disable at the ends unless data-loop; dots and thumbnails
// scroll in place instead of jumping the page; auto-play (data-autoplay, ms) pauses on hover,
// focus, a hidden tab and the pause button, and does not start with reduced motion.
const reduce = matchMedia("(prefers-reduced-motion: reduce)")

for (const root of document.querySelectorAll(".goose-carousel")) {
  const viewport = root.querySelector(".goose-carousel__viewport")
  const items = [...root.querySelectorAll(".goose-carousel__item")]
  const dots = [...root.querySelectorAll(".goose-carousel__dot")]
  const [prev, next] = root.querySelectorAll(".goose-carousel__nav")
  const current = root.querySelector(".goose-carousel__current")
  const thumbs = root.querySelector(".goose-carousel__thumbs")
  const play = root.querySelector(".goose-carousel__play")
  const vertical = root.dataset.orientation === "vertical"
  const loop = root.hasAttribute("data-loop")
  let index = 0

  const rtl = () => !vertical && getComputedStyle(viewport).direction === "rtl"
  // Distance from the viewport start edge to an item's start edge, in scroll units
  const offset = (item) => {
    const a = item.getBoundingClientRect()
    const b = viewport.getBoundingClientRect()
    if (vertical) return a.top - b.top
    return rtl() ? a.right - b.right : a.left - b.left
  }
  const position = () => (vertical ? viewport.scrollTop : Math.abs(viewport.scrollLeft))
  const max = () => (vertical ? viewport.scrollHeight - viewport.clientHeight : viewport.scrollWidth - viewport.clientWidth)
  const atStart = () => position() <= 1
  const atEnd = () => position() >= max() - 1

  function scrollToItem(i) {
    const delta = offset(items[i])
    viewport.scrollBy(vertical ? { top: delta } : { left: delta })
  }

  function go(step) {
    let target = index + step
    if (step > 0 && atEnd()) target = loop ? 0 : index
    if (step < 0 && atStart()) target = loop ? items.length - 1 : index
    scrollToItem(Math.max(0, Math.min(items.length - 1, target)))
  }

  function update() {
    index = items.reduce((best, item, i) => (Math.abs(offset(item)) < Math.abs(offset(items[best])) ? i : best), 0)
    if (atEnd()) index = Math.max(index, items.findIndex((item) => offset(item) >= -1))
    dots.forEach((dot, i) => (i === index ? dot.setAttribute("aria-current", "true") : dot.removeAttribute("aria-current")))
    if (prev) {
      prev.disabled = !loop && atStart()
      next.disabled = !loop && atEnd()
    }
    if (current) current.textContent = String(index + 1)
    root.style.setProperty("--carousel-progress", `${((index + 1) / items.length) * 100}%`)
    // Keep the current thumbnail visible inside its strip
    const thumb = dots[index]
    if (thumbs && thumb) {
      const a = thumb.getBoundingClientRect()
      const b = thumbs.getBoundingClientRect()
      if (a.left < b.left || a.right > b.right) thumbs.scrollBy({ left: a.left - b.left - (b.width - a.width) / 2 })
    }
  }

  let frame = 0
  viewport.addEventListener("scroll", () => {
    cancelAnimationFrame(frame)
    frame = requestAnimationFrame(update)
  }, { passive: true })
  new ResizeObserver(update).observe(viewport)

  prev?.addEventListener("click", () => go(-1))
  next?.addEventListener("click", () => go(1))

  dots.forEach((dot, i) => {
    dot.addEventListener("click", (event) => {
      event.preventDefault()
      scrollToItem(i)
    })
  })

  // Auto-play
  const delay = Number(root.dataset.autoplay || 0)
  if (delay && play) {
    let timer = 0
    let paused = reduce.matches
    let hovered = false
    const label = play.querySelector(".goose-carousel__sr")
    const sync = () => {
      clearInterval(timer)
      play.setAttribute("aria-pressed", String(paused))
      label.textContent = paused ? "Start auto-play" : "Pause auto-play"
      viewport.setAttribute("aria-live", paused ? "polite" : "off")
      if (!paused && !hovered && !document.hidden) timer = setInterval(() => go(1), delay)
    }
    play.addEventListener("click", () => {
      paused = !paused
      sync()
    })
    root.addEventListener("pointerenter", () => ((hovered = true), sync()))
    root.addEventListener("pointerleave", () => ((hovered = false), sync()))
    root.addEventListener("focusin", () => ((hovered = true), sync()))
    root.addEventListener("focusout", (event) => {
      if (root.contains(event.relatedTarget)) return
      hovered = false
      sync()
    })
    document.addEventListener("visibilitychange", sync)
    sync()
  }

  root.setAttribute("data-ready", "")
  update()
}
