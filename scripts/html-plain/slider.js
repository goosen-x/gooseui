// GooseUI Slider: mirrors each range value into its <output> and aria-valuetext; the fill is pure CSS.
for (const input of document.querySelectorAll(".goose-slider__input")) {
  const output = input.closest(".goose-slider__field").querySelector(".goose-slider__value")
  input.addEventListener("input", () => {
    const text = input.value + (input.dataset.suffix ?? "")
    if (input.dataset.suffix) input.setAttribute("aria-valuetext", text)
    if (output) output.value = text
  })
}
