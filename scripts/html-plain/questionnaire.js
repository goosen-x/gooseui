// GooseUI Questionnaire: one question per screen. Next validates required steps, Skip clears
// the current answer, the last step submits (a fake 600 ms request that can be told to fail).
// Focus moves to the new question's heading, to the first field on a validation error and to
// the error message after a failed submit; answers survive a failure.
for (const root of document.querySelectorAll(".goose-questionnaire")) {
  const form = root.querySelector(".goose-questionnaire__form")
  const steps = [...form.querySelectorAll(".goose-questionnaire__step")]
  const current = form.querySelector(".goose-questionnaire__current")
  const progress = form.querySelector(".goose-questionnaire__progress")
  const back = form.querySelector('[data-action="back"]')
  const skip = form.querySelector('[data-action="skip"]')
  const submit = form.querySelector(".goose-questionnaire__submit")
  const result = root.querySelector(".goose-questionnaire__result")
  const summary = root.querySelector(".goose-questionnaire__summary")
  const failToggle = root.querySelector(".goose-questionnaire__fail")
  const fail = root.querySelector(".goose-questionnaire__fail-input")
  let index = 0
  let busy = false

  const fieldsOf = (step) => [...step.querySelectorAll("input, textarea")]
  const isAnswered = (step) =>
    fieldsOf(step).some((field) => (field.type === "radio" || field.type === "checkbox" ? field.checked : field.value.trim()))
  const isLast = () => index === steps.length - 1

  function clearError(step) {
    const error = step.querySelector(".goose-questionnaire__error")
    error.hidden = true
    error.textContent = ""
    const fieldset = step.querySelector(".goose-questionnaire__fields")
    fieldset.removeAttribute("aria-invalid")
    fieldset.setAttribute("aria-describedby", step.querySelector(".goose-questionnaire__description").id)
    for (const field of fieldsOf(step)) field.removeAttribute("aria-invalid")
  }

  function showError(step, message, focusTarget) {
    const error = step.querySelector(".goose-questionnaire__error")
    error.textContent = message
    error.hidden = false
    const fieldset = step.querySelector(".goose-questionnaire__fields")
    fieldset.setAttribute("aria-invalid", "true")
    fieldset.setAttribute("aria-describedby", `${step.querySelector(".goose-questionnaire__description").id} ${error.id}`)
    requestAnimationFrame(() => (focusTarget === "error" ? error : fieldsOf(step)[0]).focus())
  }

  function show(next, focus = true) {
    const direction = next > index ? "forward" : next < index ? "backward" : null
    index = next
    steps.forEach((step, i) => {
      step.hidden = i !== index
      if (direction) step.dataset.direction = direction
      clearError(step)
    })
    current.textContent = String(index + 1)
    progress.value = index + 1
    back.disabled = index === 0
    skip.hidden = steps[index].hasAttribute("data-required") || isLast()
    submit.textContent = isLast() ? "Submit" : "Next"
    if (focus) steps[index].querySelector(".goose-questionnaire__title").focus()
  }

  function setPending(pending) {
    busy = pending
    form.setAttribute("aria-busy", String(pending))
    for (const fieldset of form.querySelectorAll(".goose-questionnaire__fields")) fieldset.disabled = pending
    back.disabled = pending || index === 0
    skip.disabled = pending
    submit.disabled = pending
    submit.textContent = pending ? "Submitting…" : "Submit"
  }

  function answersOf() {
    const data = new FormData(form)
    return steps
      .map((step) => {
        const name = step.dataset.name
        const values = [...data.getAll(name), ...data.getAll(`${name}-text`)].map(String).filter((value) => value.trim())
        return [step.querySelector(".goose-questionnaire__title").firstChild.textContent.trim(), values.join(", ")]
      })
      .filter(([, value]) => value)
  }

  back.addEventListener("click", () => show(index - 1))

  skip.addEventListener("click", () => {
    for (const field of fieldsOf(steps[index])) {
      if (field.type === "radio" || field.type === "checkbox") field.checked = false
      else field.value = ""
    }
    show(index + 1)
  })

  form.addEventListener("input", (event) => clearError(event.target.closest(".goose-questionnaire__step")))

  form.addEventListener("submit", async (event) => {
    event.preventDefault()
    if (busy) return
    const step = steps[index]
    if (!isLast()) {
      if (step.hasAttribute("data-required") && !isAnswered(step)) showError(step, "Please answer this question.")
      else show(index + 1)
      return
    }
    const firstMissing = steps.findIndex((item) => item.hasAttribute("data-required") && !isAnswered(item))
    if (firstMissing >= 0) {
      show(firstMissing, false)
      showError(steps[firstMissing], "Please answer this question.")
      return
    }
    setPending(true)
    try {
      await new Promise((resolve) => setTimeout(resolve, 600))
      if (fail.checked) throw new Error("Submission failed. Turn off simulated failure and retry.")
      summary.replaceChildren(
        ...answersOf().flatMap(([question, value]) => {
          const term = document.createElement("dt")
          term.className = "goose-questionnaire__term"
          term.textContent = question
          const detail = document.createElement("dd")
          detail.className = "goose-questionnaire__value"
          detail.textContent = value
          return [term, detail]
        }),
      )
      form.hidden = true
      failToggle.hidden = true
      result.hidden = false
      result.querySelector('[data-action="restart"]').focus()
    } catch (error) {
      showError(step, error.message || "Could not submit. Please try again.", "error")
    } finally {
      setPending(false)
      submit.textContent = isLast() ? "Submit" : "Next"
    }
  })

  result.querySelector('[data-action="restart"]').addEventListener("click", () => {
    form.reset()
    result.hidden = true
    form.hidden = false
    failToggle.hidden = false
    index = 0
    steps.forEach((step) => delete step.dataset.direction)
    show(0)
  })

  show(0, false)
}
