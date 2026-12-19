// GooseUI Range Slider: keeps the two thumbs at least data-gap apart, mirrors the values into the summary and aria-valuetext, and lets a press anywhere on the rail drag the nearest thumb.
for (const field of document.querySelectorAll(".goose-range-slider__field")) {
  const control = field.querySelector(".goose-range-slider__control")
  const [low, high] = field.querySelectorAll(".goose-range-slider__input")
  const summary = field.querySelector(".goose-range-slider__summary")
  const gap = Number(field.dataset.gap ?? 0)
  const min = Number(low.min), max = Number(low.max), step = Number(low.step) || 1
  const format = field.dataset.format === "hour"
    ? (v) => `${String(v).padStart(2, "0")}:00`
    : (v) => `$${v.toLocaleString("en-US")}`

  const update = (moved) => {
    let lo = Number(low.value)
    let hi = Number(high.value)
    if (moved === low && lo > hi - gap) low.value = lo = Math.max(min, hi - gap)
    if (moved === high && hi < lo + gap) high.value = hi = Math.min(max, lo + gap)
    low.setAttribute("aria-valuetext", format(lo))
    high.setAttribute("aria-valuetext", format(hi))
    summary.value = `${format(lo)} – ${format(hi)}`
  }
  low.addEventListener("input", () => update(low))
  high.addEventListener("input", () => update(high))

  // Pointer: the inputs ignore the pointer, the control maps x to a value
  let dragged = null
  const valueAt = (event) => {
    const rect = control.getBoundingClientRect()
    const thumb = parseFloat(getComputedStyle(control).getPropertyValue("--thumb")) * parseFloat(getComputedStyle(document.documentElement).fontSize)
    const ratio = Math.min(1, Math.max(0, (event.clientX - rect.left - thumb / 2) / (rect.width - thumb)))
    return min + Math.round((ratio * (max - min)) / step) * step
  }
  const moveTo = (input, value) => {
    if (Number(input.value) === value) return
    input.value = String(value)
    update(input)
    input.dispatchEvent(new Event("input", { bubbles: true }))
  }
  control.addEventListener("pointerdown", (event) => {
    if (event.button !== 0 || low.disabled) return
    const value = valueAt(event)
    dragged = Math.abs(value - Number(low.value)) < Math.abs(value - Number(high.value)) || value < Number(low.value) ? low : high
    control.setPointerCapture(event.pointerId)
    control.dataset.dragging = ""
    dragged.focus({ preventScroll: true })
    moveTo(dragged, value)
    event.preventDefault()
  })
  control.addEventListener("pointermove", (event) => {
    if (dragged) moveTo(dragged, valueAt(event))
  })
  const end = () => {
    if (!dragged) return
    dragged.dispatchEvent(new Event("change", { bubbles: true }))
    dragged = null
    delete control.dataset.dragging
  }
  control.addEventListener("pointerup", end)
  control.addEventListener("pointercancel", end)
}
