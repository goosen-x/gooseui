// GooseUI OTP Input: one native input under visual slots; keeps digits only, draws the slots, and checks the code once every slot is filled.
for (const root of document.querySelectorAll(".goose-otp-input")) {
  const field = root.querySelector(".goose-otp-input__field")
  const input = root.querySelector(".goose-otp-input__input")
  const slots = [...root.querySelectorAll(".goose-otp-input__slot")]
  const message = root.querySelector(".goose-otp-input__message")
  const again = root.querySelector(".goose-otp-input__again")
  const length = Number(input.dataset.length)
  const code = "1234"
  const hint = message.textContent
  let timer = 0

  const setStatus = (status, text) => {
    field.dataset.status = status
    message.textContent = text
    input.disabled = status === "pending"
    input.setAttribute("aria-invalid", String(status === "error"))
    again.hidden = status !== "success"
  }

  const render = () => {
    const value = input.value
    slots.forEach((slot, i) => {
      slot.textContent = value[i] ?? ""
      slot.toggleAttribute("data-active", i === Math.min(value.length, length - 1))
    })
  }

  // The caret always stays at the end: Backspace removes the last digit
  const toEnd = () => input.setSelectionRange(input.value.length, input.value.length)

  const verify = (value) => {
    setStatus("pending", "Checking the code…")
    timer = setTimeout(() => {
      if (value === code) {
        setStatus("success", "Code confirmed")
        return
      }
      setStatus("error", "Wrong code. Try again.")
      timer = setTimeout(() => {
        input.value = ""
        render()
        setStatus("idle", hint)
        input.focus()
      }, 900)
    }, 600)
  }

  input.addEventListener("input", () => {
    // Typing, paste and SMS autofill all land here: keep digits, cut to length
    const next = input.value.replace(/\D/g, "").slice(0, length)
    input.value = next
    if (field.dataset.status !== "idle") {
      clearTimeout(timer)
      setStatus("idle", hint)
    }
    render()
    toEnd()
    if (next.length === length) verify(next)
  })
  input.addEventListener("focus", toEnd)
  input.addEventListener("select", toEnd)
  input.addEventListener("click", toEnd)

  again.addEventListener("click", () => {
    clearTimeout(timer)
    input.value = ""
    render()
    setStatus("idle", hint)
    input.focus()
  })
  render()
}
