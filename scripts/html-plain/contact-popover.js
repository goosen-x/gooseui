// Opening and closing need no script. This one shows the messages next to the fields, sends
// the form with fetch and puts the answer in the same place. What a visitor types stays in
// the fields: it never gets into attributes, the URL or any storage.
for (const panel of document.querySelectorAll(".goose-contact-popover__panel")) {
  const button = panel.previousElementSibling
  const form = panel.querySelector(".goose-contact-popover__form")
  const sent = panel.querySelector(".goose-contact-popover__sent")
  const submit = form.querySelector("[type=submit]")
  const failure = form.querySelector("[data-failed]")
  const message = failure.querySelector("[role=alert]")
  const send = submit.textContent
  const touched = new Set()
  let sending = false
  let seen = false

  const check = (control) => {
    const note = form.querySelector("#" + control.id + "-error")
    if (!note) return
    const { valid, valueMissing } = control.validity
    if (valid) control.removeAttribute("aria-invalid")
    else {
      control.setAttribute("aria-invalid", "true")
      note.textContent = valueMissing ? control.dataset.missing : control.dataset.wrong
    }
    note.parentElement.toggleAttribute("data-shown", !valid)
  }
  // Safari does not focus a clicked button, the focus is on the panel or on the page then.
  const inside = () => document.activeElement === document.body || panel.contains(document.activeElement)
  const show = (done) => {
    form.inert = done
    sent.inert = !done
  }

  form.addEventListener(
    "invalid",
    (event) => {
      event.preventDefault()
      check(event.target)
      if (event.target === form.querySelector("input:invalid, textarea:invalid")) event.target.focus()
    },
    true,
  )
  form.addEventListener("input", ({ target }) => {
    touched.add(target.name)
    if (target.type === "checkbox" || target.getAttribute("aria-invalid")) check(target)
  })
  form.addEventListener("focusout", ({ target }) => {
    if (!touched.has(target.name)) return
    // A message that unfolds under a pressed button would move it away and swallow the click.
    if (form.matches(":active")) addEventListener("mouseup", () => check(target), { once: true })
    else check(target)
  })

  form.addEventListener("submit", async (event) => {
    event.preventDefault()
    if (sending) return
    sending = true
    const body = new FormData(form)
    submit.setAttribute("aria-disabled", "true")
    submit.textContent = submit.dataset.sending
    try {
      const address = form.getAttribute("action")
      if (address) {
        const response = await fetch(address, {
          method: "POST",
          headers: { Accept: "application/json" },
          body,
          signal: AbortSignal.timeout(30000),
        })
        if (!response.ok) throw new Error(String(response.status))
      } else {
        // No address in the example: only a pause instead of a request.
        await new Promise((done) => setTimeout(done, 800))
      }
      const focused = inside()
      form.reset()
      touched.clear()
      show(true)
      if (focused) sent.querySelector("button").focus({ preventScroll: true })
    } catch {
      // The fields stay filled in, so nothing has to be typed again.
      message.replaceChildren(message.dataset.text)
      failure.setAttribute("data-shown", "")
      submit.textContent = submit.dataset.retry
    }
    submit.removeAttribute("aria-disabled")
    sending = false
  })

  // The message stays until it has been seen and closed, the next opening shows an empty form.
  panel.addEventListener("beforetoggle", ({ newState }) => {
    if (newState === "closed") seen = !sent.inert
    else if (seen) {
      seen = false
      failure.removeAttribute("data-shown")
      submit.textContent = send
      show(false)
    }
  })

  panel.addEventListener("toggle", ({ newState }) => {
    if (newState === "closed" && inside()) button.focus({ preventScroll: true })
  })

  // Phones: an on-screen keyboard shrinks only the visual viewport and would cover the sheet.
  const view = window.visualViewport
  const fit = ({ type }) => {
    if (view.scale > 1.01) return
    panel.style.setProperty("--contact-keyboard", Math.max(0, innerHeight - view.height - view.offsetTop) + "px")
    panel.style.setProperty("--contact-visible", view.height + "px")
    if (type === "resize" && panel.contains(document.activeElement)) document.activeElement.scrollIntoView({ block: "nearest" })
  }
  view?.addEventListener("resize", fit)
  view?.addEventListener("scroll", fit)
}
