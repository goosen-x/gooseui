document.querySelectorAll(".goose-auth").forEach((panel) => {
  const form = panel.querySelector("form")
  const status = panel.querySelector('[role="status"]')
  form.addEventListener("input", () => { status.textContent = "" })
  form.addEventListener("submit", (event) => {
    event.preventDefault()
    status.textContent = "Email format verified locally."
  })
})
