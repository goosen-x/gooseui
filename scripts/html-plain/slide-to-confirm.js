// GooseUI Slide to Confirm: mirrors the range value into --progress, confirms when it is released
// at the end (or End / ArrowRight reach it from the keyboard), springs back otherwise, shows a short
// loading state and resets after the confirmation.
for (const root of document.querySelectorAll(".goose-slide-to-confirm")) {
  const range = root.querySelector(".goose-slide-to-confirm__range")
  const live = root.querySelector('[role="status"]')
  const set = (value) => root.style.setProperty("--progress", String(value / 100))

  const springBack = () => {
    root.setAttribute("data-spring", "")
    range.value = "0"
    set(0)
    setTimeout(() => root.removeAttribute("data-spring"), 320)
  }

  const complete = () => {
    range.value = "100"
    set(100)
    range.disabled = true
    root.dataset.status = "loading"
    range.setAttribute("aria-valuetext", "Confirming")
    live.textContent = "Confirming…"
    setTimeout(() => {
      root.dataset.status = "done"
      range.setAttribute("aria-valuetext", "Confirmed")
      live.textContent = "Confirmed"
      setTimeout(() => {
        root.dataset.status = "idle"
        range.disabled = false
        range.setAttribute("aria-valuetext", "Not confirmed")
        live.textContent = ""
        springBack()
      }, 2500)
    }, 900)
  }

  // A native range jumps to wherever it is pressed; here only the thumb can be grabbed
  const grabOnlyThumb = (event) => {
    const point = event.touches ? event.touches[0] : event
    const box = range.getBoundingClientRect()
    const thumb = root.querySelector(".goose-slide-to-confirm__thumb").getBoundingClientRect()
    const inside = point.clientX >= thumb.left - 4 && point.clientX <= thumb.right + 4 && point.clientY >= box.top && point.clientY <= box.bottom
    if (!inside) event.preventDefault()
  }
  range.addEventListener("mousedown", grabOnlyThumb)
  range.addEventListener("touchstart", grabOnlyThumb, { passive: false })

  range.addEventListener("input", () => {
    root.removeAttribute("data-spring")
    set(range.valueAsNumber)
  })

  // change fires on release (pointer) or after every key press
  range.addEventListener("change", () => {
    if (range.valueAsNumber >= 95) complete()
    else if (!range.matches(":focus-visible")) springBack()
  })

  // Keyboard users move step by step; leaving the slider half way springs it back
  range.addEventListener("blur", () => {
    if (root.dataset.status === "idle" && range.valueAsNumber > 0) springBack()
  })
}
