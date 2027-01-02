document.querySelectorAll(".goose-form").forEach((form) => {
  const email = form.querySelector('input[type="email"]')

  function validate() {
    const valid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value.trim())
    email.setAttribute("aria-invalid", String(!valid))
    return valid
  }

  email.addEventListener("blur", validate)
  email.addEventListener("input", () => {
    if (email.hasAttribute("aria-invalid")) validate()
  })
  form.addEventListener("reset", () => email.removeAttribute("aria-invalid"))
  form.addEventListener("submit", (event) => {
    if (!validate()) {
      event.preventDefault()
      email.focus()
    }
  })
})
