// GooseUI Phone Input: formats the number by the country mask while keeping the caret, reads whole pasted numbers (+44 …, 0049 …) and switches the country, and checks completeness on blur.
for (const root of document.querySelectorAll(".goose-phone-input")) {
  const select = root.querySelector(".goose-phone-input__select")
  const input = root.querySelector(".goose-phone-input__input")
  const hidden = root.querySelector(".goose-phone-input__value")
  const flag = root.querySelector(".goose-phone-input__flag")
  const dial = root.querySelector(".goose-phone-input__dial")
  const hint = root.querySelector(".goose-phone-input__hint")
  const output = root.querySelector(".goose-phone-input__output")
  const hintText = hint.textContent
  const options = [...select.options]

  const digitsOf = (s) => s.replace(/\D/g, "")
  const country = () => select.selectedOptions[0]
  const capacity = (o) => (o.dataset.mask.match(/#/g) ?? []).length
  const minDigits = (o) => Number(o.dataset.min ?? capacity(o))
  const flagOf = (code) => String.fromCodePoint(...[...code].map((c) => 0x1f1e6 + c.charCodeAt(0) - 65))
  const format = (digits, mask) => {
    let out = ""
    let i = 0
    for (const ch of mask) {
      if (i >= digits.length) break
      out += ch === "#" ? digits[i++] : ch
    }
    return out + digits.slice(i)
  }
  const caretAfter = (text, n) => {
    if (n <= 0) return 0
    let count = 0
    for (let i = 0; i < text.length; i++) if (/\d/.test(text[i]) && ++count === n) return i + 1
    return text.length
  }

  const commit = (digits, caretDigits) => {
    const o = country()
    const national = digits.slice(0, capacity(o))
    const text = format(national, o.dataset.mask)
    input.value = text
    if (document.activeElement === input) {
      const pos = caretAfter(text, Math.min(caretDigits, national.length))
      input.setSelectionRange(pos, pos)
    }
    const e164 = national ? `+${o.dataset.dial}${national}` : ""
    const complete = national.length >= minDigits(o)
    hidden.value = e164
    output.value = e164 ? `${e164}, ${complete ? "complete" : "incomplete"}` : "nothing entered"
    input.setCustomValidity(e164 && !complete ? "Enter the full phone number" : "")
    if (complete || !e164) showError(false)
  }

  const showError = (on) => {
    input.setAttribute("aria-invalid", String(on))
    hint.textContent = on ? "Enter the full phone number" : hintText
  }

  const setCountry = (o) => {
    select.value = o.value
    flag.textContent = flagOf(o.value)
    dial.textContent = `+${o.dataset.dial}`
    input.placeholder = o.dataset.mask.replace(/#/g, "0")
  }

  // A whole international number: +44 20 …, 0049 30 …; picks the longest matching dial code
  const readWhole = (text) => {
    const trimmed = text.trim()
    if (!/^(\+|00)/.test(trimmed)) return null
    const digits = trimmed.startsWith("00") ? digitsOf(trimmed).slice(2) : digitsOf(trimmed)
    const match = options
      .filter((o) => digits.startsWith(o.dataset.dial))
      .sort((a, b) => b.dataset.dial.length - a.dataset.dial.length)[0]
    return match ? { option: match, national: digits.slice(match.dataset.dial.length) } : null
  }

  input.addEventListener("input", () => {
    const raw = input.value
    const whole = readWhole(raw)
    if (whole) {
      setCountry(whole.option)
      commit(whole.national, Infinity)
      return
    }
    const caret = input.selectionStart ?? raw.length
    let digits = digitsOf(raw)
    let caretDigits = digitsOf(raw.slice(0, caret)).length
    // Too many digits: drop the ones just typed before the caret
    const overflow = digits.length - capacity(country())
    if (overflow > 0) {
      const cut = Math.max(caretDigits - overflow, 0)
      digits = digits.slice(0, cut) + digits.slice(cut + overflow)
      caretDigits = cut
    }
    commit(digits, caretDigits)
  })

  // Backspace or Delete on a mask character removes the nearest digit instead
  input.addEventListener("keydown", (event) => {
    if (event.key !== "Backspace" && event.key !== "Delete") return
    const start = input.selectionStart ?? 0
    if (start !== input.selectionEnd || event.altKey || event.ctrlKey || event.metaKey) return
    const back = event.key === "Backspace"
    const at = back ? start - 1 : start
    if (at < 0 || at >= input.value.length || /\d/.test(input.value[at])) return
    event.preventDefault()
    const all = digitsOf(input.value)
    const index = digitsOf(input.value.slice(0, start)).length - (back ? 1 : 0)
    if (index < 0 || index >= all.length) return
    commit(all.slice(0, index) + all.slice(index + 1), index)
  })

  // Like :user-invalid: complain only after the visitor leaves the field
  input.addEventListener("blur", () => showError(Boolean(hidden.value) && !input.validity.valid))

  select.addEventListener("change", () => {
    setCountry(country())
    commit(digitsOf(input.value), Infinity)
  })
}
