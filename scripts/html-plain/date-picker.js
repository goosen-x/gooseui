// GooseUI Date Picker: turns the native date inputs into hidden fields (same names, so the form
// value does not change) and drives a calendar grid inside the popover. Values are ISO strings
// handled in UTC, so time zones never shift a day. Keyboard in the grid: arrows, Home/End (week),
// PageUp/PageDown (month, +Shift = year), Enter/Space select; disabled days stay focusable
// (aria-disabled) so arrows never get stuck. Range mode: first click = start, second = end;
// a range over an unavailable day is refused with an alert.
const pad = (n) => String(n).padStart(2, "0")
const toKey = (y, m, d) => `${y}-${pad(m + 1)}-${pad(d)}`
const parse = (key) => {
  const [y, m, d] = key.split("-").map(Number)
  return { y, m: m - 1, d: d || 1 }
}
const utc = (key) => {
  const { y, m, d } = parse(key)
  return new Date(Date.UTC(y, m, d))
}
const addDays = (key, n) => {
  const date = utc(key)
  date.setUTCDate(date.getUTCDate() + n)
  return toKey(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate())
}
// Adds months and keeps the day inside the target month
const addMonths = (key, n) => {
  const { y, m, d } = parse(key)
  const index = y * 12 + m + n
  const ty = Math.floor(index / 12)
  const tm = ((index % 12) + 12) % 12
  const last = new Date(Date.UTC(ty, tm + 1, 0)).getUTCDate()
  return toKey(ty, tm, Math.min(d, last))
}
const todayKey = () => {
  const now = new Date()
  return toKey(now.getFullYear(), now.getMonth(), now.getDate())
}
const isKey = (value) => typeof value === "string" && /^\d{4}-\d{2}-\d{2}$/.test(value) && utc(value).toISOString().startsWith(value)

function setupPicker(root, index) {
  const range = root.dataset.mode === "range"
  const locale = root.dataset.locale || document.documentElement.lang || "en-US"
  const weekStart = Number(root.dataset.weekStart || 0)
  const min = isKey(root.dataset.min) ? root.dataset.min : undefined
  const max = isKey(root.dataset.max) ? root.dataset.max : undefined
  const unavailable = new Set((root.dataset.disabled || "").split(/\s+/).filter(isKey))
  const natives = [...root.querySelectorAll(".goose-date-picker__native")]
  const trigger = root.querySelector(".goose-date-picker__trigger")
  const valueText = root.querySelector(".goose-date-picker__value")
  const clear = root.querySelector(".goose-date-picker__clear")
  const panel = root.querySelector(".goose-date-picker__panel")
  const title = panel.querySelector(".goose-date-picker__month")
  const grid = panel.querySelector(".goose-date-picker__grid")
  const head = panel.querySelector(".goose-date-picker__weekdays")
  const [prevButton, nextButton] = panel.querySelectorAll(".goose-date-picker__nav")
  const error = panel.querySelector(".goose-date-picker__error")
  const placeholder = valueText.textContent
  const rangeError = "This range includes an unavailable date."

  const fmt = (options) => new Intl.DateTimeFormat(locale, { ...options, timeZone: "UTC" })
  const titleFormat = fmt({ month: "long", year: "numeric" })
  const dayFormat = fmt({ weekday: "long", day: "numeric", month: "long", year: "numeric" })
  const shortFormat = fmt({ dateStyle: "medium" })
  const allowed = (key) => isKey(key) && !(min && key < min) && !(max && key > max) && !unavailable.has(key)
  const crossesUnavailable = (from, to) => [...unavailable].some((key) => key >= from && key <= to)

  // Hand the label over to the trigger and keep the inputs as hidden form fields
  if (natives[0].id) {
    trigger.id = natives[0].id
    natives[0].removeAttribute("id")
  }
  for (const input of natives) {
    input.type = "hidden"
    input.removeAttribute("aria-label")
  }

  // Initial value from the inputs, dropped if it breaks the rules
  let value = { from: natives[0].value || undefined, to: range ? natives[1].value || undefined : undefined }
  if (!allowed(value.from)) value = {}
  if (range && value.to && (!allowed(value.to) || value.to < value.from || crossesUnavailable(value.from, value.to))) value = {}
  if (!range) value.to = value.from

  let focusKey = value.from || `${root.dataset.month || todayKey().slice(0, 7)}-01`
  let shownMonth = ""
  let preview = ""
  let popKey = ""

  // Weekday header, once
  for (let i = 0; i < 7; i++) {
    const date = new Date(Date.UTC(2023, 0, 1 + ((weekStart + i) % 7))) // 2023-01-01 is a Sunday
    const th = document.createElement("th")
    th.className = "goose-date-picker__weekday"
    th.scope = "col"
    th.abbr = fmt({ weekday: "long" }).format(date)
    th.textContent = fmt({ weekday: "short" }).format(date)
    head.append(th)
  }

  function syncField() {
    natives[0].value = value.from || ""
    if (range) natives[1].value = value.to || ""
    const label = value.from
      ? shortFormat.format(utc(value.from)) + (range && value.to ? ` – ${shortFormat.format(utc(value.to))}` : "")
      : placeholder
    valueText.textContent = label
    trigger.toggleAttribute("data-placeholder", !value.from)
    clear.hidden = !value.from
    root.dispatchEvent(new CustomEvent("goose-date-change", { bubbles: true, detail: { ...value } }))
  }

  function render(moveFocus) {
    const { y, m } = parse(focusKey)
    const month = focusKey.slice(0, 7)
    const body = document.createElement("tbody")
    body.className = "goose-date-picker__days"
    if (shownMonth && month !== shownMonth) body.dataset.dir = month > shownMonth ? "next" : "prev"
    shownMonth = month
    title.textContent = titleFormat.format(new Date(Date.UTC(y, m, 1)))

    const offset = (new Date(Date.UTC(y, m, 1)).getUTCDay() - weekStart + 7) % 7
    const count = new Date(Date.UTC(y, m + 1, 0)).getUTCDate()
    const cells = [...Array(offset).fill(null), ...Array.from({ length: count }, (_, i) => i + 1)]
    while (cells.length % 7) cells.push(null)
    const today = todayKey()
    const end = value.to || value.from

    for (let r = 0; r < cells.length / 7; r++) {
      const row = document.createElement("tr")
      for (let c = 0; c < 7; c++) {
        const day = cells[r * 7 + c]
        const td = document.createElement("td")
        td.className = "goose-date-picker__cell"
        td.setAttribute("role", "gridcell")
        row.append(td)
        if (day === null) continue
        const key = toKey(y, m, day)
        const inRange = Boolean(value.from && value.to && key >= value.from && key <= value.to)
        const selected = inRange || key === value.from
        const isStart = key === value.from
        const isEnd = key === end
        td.setAttribute("aria-selected", String(selected))
        if (range && selected) td.dataset.range = ""
        if (range && selected && (isStart || c === 0)) td.dataset.start = ""
        if (range && selected && (isEnd || c === 6)) td.dataset.end = ""
        const button = document.createElement("button")
        button.type = "button"
        button.className = "goose-date-picker__day"
        button.textContent = String(day)
        button.dataset.day = key
        button.tabIndex = key === focusKey ? 0 : -1
        button.setAttribute("aria-label", dayFormat.format(utc(key)))
        if (key === today) {
          button.dataset.today = ""
          button.setAttribute("aria-current", "date")
        }
        if (selected && (!range || isStart || isEnd)) button.dataset.endpoint = ""
        if (key === popKey) button.dataset.pop = ""
        if (!allowed(key)) button.setAttribute("aria-disabled", "true")
        td.append(button)
      }
      body.append(row)
    }
    grid.querySelector(".goose-date-picker__days").replaceWith(body)
    popKey = ""
    prevButton.disabled = Boolean(min && `${addMonths(`${month}-01`, -1).slice(0, 7)}-31` < min)
    nextButton.disabled = Boolean(max && `${addMonths(`${month}-01`, 1).slice(0, 7)}-01` > max)
    paintPreview()
    if (moveFocus) body.querySelector(`[data-day="${focusKey}"]`)?.focus()
  }

  // While a range is half picked, outline the days it would cover
  function paintPreview() {
    const picking = range && value.from && !value.to
    for (const button of grid.querySelectorAll(".goose-date-picker__day")) {
      const key = button.dataset.day
      button.toggleAttribute("data-preview", Boolean(picking && preview && key > value.from && key <= preview))
    }
  }

  function select(key) {
    focusKey = key
    popKey = key
    error.textContent = ""
    if (!range) {
      value = { from: key, to: key }
      syncField()
      panel.hidePopover()
      trigger.focus()
      return
    }
    if (value.from && !value.to && key >= value.from) {
      if (crossesUnavailable(value.from, key)) {
        error.textContent = rangeError
        render(true)
        return
      }
      value = { from: value.from, to: key }
      syncField()
      panel.hidePopover()
      trigger.focus()
      return
    }
    value = { from: key }
    preview = ""
    syncField()
    render(true)
  }

  grid.addEventListener("click", (event) => {
    const button = event.target.closest(".goose-date-picker__day")
    if (!button || button.getAttribute("aria-disabled") === "true") return
    select(button.dataset.day)
  })

  grid.addEventListener("keydown", (event) => {
    const button = event.target.closest(".goose-date-picker__day")
    if (!button) return
    const col = [...button.parentElement.parentElement.children].indexOf(button.parentElement)
    const moves = {
      ArrowLeft: () => addDays(focusKey, document.dir === "rtl" ? 1 : -1),
      ArrowRight: () => addDays(focusKey, document.dir === "rtl" ? -1 : 1),
      ArrowUp: () => addDays(focusKey, -7),
      ArrowDown: () => addDays(focusKey, 7),
      Home: () => addDays(focusKey, -col),
      End: () => addDays(focusKey, 6 - col),
      PageUp: () => addMonths(focusKey, event.shiftKey ? -12 : -1),
      PageDown: () => addMonths(focusKey, event.shiftKey ? 12 : 1),
    }
    if (!moves[event.key]) return
    event.preventDefault()
    focusKey = moves[event.key]()
    if (focusKey.slice(0, 7) === shownMonth) {
      for (const day of grid.querySelectorAll(".goose-date-picker__day")) day.tabIndex = day.dataset.day === focusKey ? 0 : -1
      grid.querySelector(`[data-day="${focusKey}"]`).focus()
    } else {
      render(true)
    }
  })

  const updatePreview = (event) => {
    const button = event.target.closest?.(".goose-date-picker__day")
    preview = button ? button.dataset.day : ""
    paintPreview()
  }
  grid.addEventListener("pointerover", updatePreview)
  grid.addEventListener("focusin", updatePreview)
  grid.addEventListener("pointerleave", () => {
    preview = ""
    paintPreview()
  })

  for (const button of [prevButton, nextButton]) {
    button.addEventListener("click", () => {
      focusKey = addMonths(focusKey, Number(button.dataset.step))
      render(false)
    })
  }

  panel.addEventListener("toggle", (event) => {
    if (event.newState !== "open") return
    error.textContent = ""
    preview = ""
    if (value.from) focusKey = value.from
    shownMonth = ""
    render(true)
  })

  clear.addEventListener("click", () => {
    value = {}
    syncField()
    trigger.focus()
  })

  root.setAttribute("data-ready", "")
  syncField()
}

document.querySelectorAll(".goose-date-picker").forEach(setupPicker)

// Demo: echo the form fields, read the form on submit
document.addEventListener("goose-date-change", (event) => {
  const picker = event.target
  const echo = picker.parentElement.querySelector("[data-dp-echo]")
  if (!echo) return
  const { from, to } = event.detail
  echo.textContent = picker.dataset.mode === "range" ? `${from || "—"} → ${to || "—"}` : from || "none"
})

const form = document.querySelector("#goose-dp-form")
form?.addEventListener("submit", (event) => {
  event.preventDefault()
  const status = form.querySelector(".goose-date-picker-demo__status")
  status.textContent = `Received: ${new FormData(form).get("appointment") || "Not selected"}`
})
