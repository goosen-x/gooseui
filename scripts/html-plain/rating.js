// GooseUI Rating: selection, hover, the pop and clearing are CSS. The script only writes the
// chosen score into the status line of a rating that names one (data-status) and prints what
// the demo form would send.
for (const group of document.querySelectorAll(".goose-rating[data-status]")) {
  const status = document.getElementById(group.dataset.status)
  const max = group.querySelectorAll(".goose-rating__input").length
  group.addEventListener("change", (event) => {
    const value = Number(event.target.value)
    status.textContent = value ? `Your rating: ${value} of ${max}. Thanks for the rating` : "Not rated yet"
  })
}

for (const form of document.querySelectorAll(".goose-rating-demo__form")) {
  const output = form.querySelector(".goose-rating-demo__output")
  form.addEventListener("submit", (event) => {
    event.preventDefault()
    const data = new FormData(form)
    output.textContent = `Form sent: ${["quality", "delivery", "support"]
      .map((key) => `${key}=${data.get(key) || "-"}`)
      .join(", ")}`
  })
}
