// GooseUI Toggle: a click flips aria-pressed; CSS reads it for the look and the preview text.
for (const item of document.querySelectorAll(".goose-toggle__item")) {
  item.addEventListener("click", () => {
    item.setAttribute("aria-pressed", String(item.getAttribute("aria-pressed") !== "true"))
  })
}
