// GooseUI Compare Slider: the native range input writes its value into --compare-slider-pos.
// The input has step="any" so dragging is continuous; arrow keys move by data-step (5%),
// Page keys by twice that, Home/End jump to the edges. Vertical ranges grow downward.
// While dragging, the easing is off so the divider stays under the finger.
const clamp = (value) => Math.min(100, Math.max(0, value))

function setPosition(root, value) {
  const input = root.querySelector(".goose-compare-slider__input")
  const position = clamp(value)
  input.value = String(position)
  input.setAttribute("aria-valuetext", `${Math.round(position)} percent`)
  root.style.setProperty("--compare-slider-pos", `${position}%`)
  root.dispatchEvent(new CustomEvent("goose-compare-change", { detail: position }))
}

for (const root of document.querySelectorAll(".goose-compare-slider")) {
  const input = root.querySelector(".goose-compare-slider__input")
  const vertical = root.dataset.orientation === "vertical"
  const step = Number(input.dataset.step || 5)

  input.addEventListener("input", () => setPosition(root, Number(input.value)))

  input.addEventListener("keydown", (event) => {
    const deltas = {
      ArrowRight: step,
      ArrowLeft: -step,
      ArrowUp: vertical ? -step : step,
      ArrowDown: vertical ? step : -step,
      PageUp: step * 2,
      PageDown: -step * 2,
    }
    let next
    if (event.key in deltas) next = Number(input.value) + deltas[event.key]
    else if (event.key === "Home") next = 0
    else if (event.key === "End") next = 100
    else return
    event.preventDefault()
    setPosition(root, next)
  })

  input.addEventListener("pointerdown", () => root.setAttribute("data-dragging", ""))
  for (const type of ["pointerup", "pointercancel", "lostpointercapture"]) {
    input.addEventListener(type, () => root.removeAttribute("data-dragging"))
  }

  root.setAttribute("data-ready", "")
}

// Controlled demo: presets and a readout follow the slider both ways
for (const controls of document.querySelectorAll(".goose-compare-slider-demo__controls")) {
  const root = document.getElementById(controls.dataset.for)
  const output = controls.querySelector(".goose-compare-slider-demo__value")
  const presets = [...controls.querySelectorAll(".goose-compare-slider-demo__preset")]
  const sync = (position) => {
    output.textContent = `${Math.round(position)}%`
    for (const preset of presets) preset.setAttribute("aria-pressed", String(Number(preset.dataset.value) === Math.round(position)))
  }
  root.addEventListener("goose-compare-change", (event) => sync(event.detail))
  for (const preset of presets) preset.addEventListener("click", () => setPosition(root, Number(preset.dataset.value)))
  sync(Number(root.querySelector(".goose-compare-slider__input").value))
}
