// GooseUI Quantity Slider: keeps the number field, the steppers, the range and the tick buttons in sync and counts the total.
for (const root of document.querySelectorAll(".goose-quantity-slider")) {
  const number = root.querySelector(".goose-quantity-slider__number")
  const range = root.querySelector(".goose-quantity-slider__range")
  const total = root.querySelector(".goose-quantity-slider__total-value")
  const [minus, plus] = root.querySelectorAll(".goose-quantity-slider__step")
  const min = Number(range.min), max = Number(range.max), step = Number(range.step) || 1
  const price = Number(root.dataset.unitPrice)
  const usd = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 })
  let value = Number(range.value)

  const snap = (v) => Math.min(max, Math.max(min, Math.round((v - min) / step) * step + min))
  // keepField: leave the number field alone while the user is typing in it
  const set = (next, keepField = false) => {
    value = snap(next)
    if (!keepField) number.value = String(value)
    range.value = String(value)
    range.setAttribute("aria-valuetext", `${value} ${value === 1 ? "seat" : "seats"}`)
    total.value = usd.format(value * price)
    minus.disabled = value <= min
    plus.disabled = value >= max
  }

  range.addEventListener("input", () => set(range.valueAsNumber))
  number.addEventListener("input", () => {
    const n = number.valueAsNumber
    if (n >= min && n <= max) set(n, true)
  })
  number.addEventListener("change", () => set(Number.isFinite(number.valueAsNumber) ? number.valueAsNumber : value))
  for (const button of [minus, plus]) {
    button.addEventListener("click", () => set(value + Number(button.dataset.delta) * step))
  }
  for (const tick of root.querySelectorAll(".goose-quantity-slider__tick")) {
    tick.addEventListener("click", () => set(Number(tick.dataset.value)))
  }
  set(value)
}
