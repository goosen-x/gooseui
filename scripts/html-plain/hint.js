// GooseUI Hint: Escape hides an open hint until the pointer or focus leaves it (WCAG 1.4.13).
for (const hint of document.querySelectorAll(".goose-hint")) {
  let hovered = false
  const reset = () => hint.removeAttribute("data-dismissed")
  hint.addEventListener("mouseover", () => { hovered = true })
  hint.addEventListener("mouseout", (event) => {
    if (hint.contains(event.relatedTarget)) return
    hovered = false
    reset()
  })
  hint.addEventListener("focusout", reset)
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && (hovered || hint.querySelector(":focus-visible"))) hint.setAttribute("data-dismissed", "")
  })
}
