// GooseUI Weekly Hours: checks that each open day closes after it opens, disables closed days and
// keeps the whole week as JSON in one hidden field (time values can't be compared in CSS).
for (const form of document.querySelectorAll(".goose-weekly-hours")) {
  const days = [...form.querySelectorAll(".goose-weekly-hours__day")]
  const output = form.querySelector(".goose-weekly-hours__value")
  const status = form.querySelector(".goose-weekly-hours__status")
  const message = "Closing time must be after opening time."

  const sync = () => {
    const week = []
    let firstInvalid = null
    for (const day of days) {
      const toggle = day.querySelector(".goose-weekly-hours__toggle")
      const [start, end] = day.querySelectorAll(".goose-weekly-hours__input")
      const error = day.querySelector(".goose-weekly-hours__error")
      const enabled = toggle.checked
      const invalid = enabled && start.value !== "" && end.value !== "" && end.value <= start.value
      start.disabled = !enabled
      end.disabled = !enabled
      for (const input of [start, end]) {
        if (invalid) input.setAttribute("aria-invalid", "true")
        else input.removeAttribute("aria-invalid")
      }
      error.textContent = invalid ? message : ""
      if (invalid && !firstInvalid) firstInvalid = end
      week.push({ day: day.dataset.day, enabled, start: start.value, end: end.value })
    }
    output.value = JSON.stringify(week)
    return firstInvalid
  }

  form.addEventListener("input", () => {
    status.textContent = ""
    sync()
  })
  form.addEventListener("change", sync)
  // reset fires before the fields get their defaults back
  form.addEventListener("reset", () => {
    status.textContent = ""
    setTimeout(sync)
  })
  form.addEventListener("submit", (event) => {
    event.preventDefault()
    const invalid = sync()
    if (invalid) {
      status.textContent = "Fix the highlighted day first."
      invalid.focus()
      return
    }
    const open = JSON.parse(output.value).filter((day) => day.enabled).length
    status.textContent = `Hours saved: open ${open} days a week.`
  })
  sync()
}
