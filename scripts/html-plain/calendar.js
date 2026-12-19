// GooseUI Calendar: month grid with a roving tabindex. ISO values handled in UTC, so time zones
// never shift a day. Keys: arrows (day/week), Home/End (week), PageUp/PageDown (month,
// +Shift = year), Enter/Space select. Disabled days stay focusable (aria-disabled) so arrows
// never get stuck. Range mode: first pick = start, a later day = end, an earlier day restarts.
// The native date inputs become hidden fields with the same names.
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
const addMonths = (key, n) => {
  const { y, m, d } = parse(key)
  const index = y * 12 + m + n
  const ty = Math.floor(index / 12)
  const tm = ((index % 12) + 12) % 12
  return toKey(ty, tm, Math.min(d, new Date(Date.UTC(ty, tm + 1, 0)).getUTCDate()))
}
const todayKey = () => {
  const now = new Date()
  return toKey(now.getFullYear(), now.getMonth(), now.getDate())
}
const isKey = (value) => typeof value === "string" && /^\d{4}-\d{2}-\d{2}$/.test(value) && utc(value).toISOString().startsWith(value)

function setupCalendar(root) {
  const range = root.dataset.mode === "range"
  const locale = root.dataset.locale || document.documentElement.lang || "en-US"
  const weekStart = Number(root.dataset.weekStart || 0)
  const min = isKey(root.dataset.min) ? root.dataset.min : undefined
  const max = isKey(root.dataset.max) ? root.dataset.max : undefined
  const unavailable = new Set((root.dataset.disabled || "").split(/\s+/).filter(isKey))
  const natives = [...root.querySelectorAll(".goose-calendar__native")]
  const title = root.querySelector(".goose-calendar__month")
  const grid = root.querySelector(".goose-calendar__grid")
  const head = root.querySelector(".goose-calendar__weekdays")
  const [prevButton, nextButton] = root.querySelectorAll(".goose-calendar__nav")
  const readout = root.parentElement.querySelector(".goose-calendar-demo__readout")
  const fmt = (options) => new Intl.DateTimeFormat(locale, { ...options, timeZone: "UTC" })
  const titleFormat = fmt({ month: "long", year: "numeric" })
  const dayFormat = fmt({ weekday: "long", day: "numeric", month: "long", year: "numeric" })
  const allowed = (key) => isKey(key) && !(min && key < min) && !(max && key > max) && !unavailable.has(key)

  for (const input of natives) {
    input.type = "hidden"
    input.removeAttribute("aria-label")
  }

  let value = { from: allowed(natives[0].value) ? natives[0].value : undefined }
  value.to = range ? (allowed(natives[1]?.value) && natives[1].value >= value.from ? natives[1].value : undefined) : value.from
  let focusKey = value.from || `${root.dataset.month || todayKey().slice(0, 7)}-01`
  let shownMonth = ""
  let preview = ""
  let popKey = ""

  for (let i = 0; i < 7; i++) {
    const date = new Date(Date.UTC(2023, 0, 1 + ((weekStart + i) % 7))) // 2023-01-01 is a Sunday
    const th = document.createElement("th")
    th.className = "goose-calendar__weekday"
    th.scope = "col"
    th.abbr = fmt({ weekday: "long" }).format(date)
    th.textContent = fmt({ weekday: "short" }).format(date)
    head.append(th)
  }

  function sync() {
    natives[0].value = value.from || ""
    if (range) natives[1].value = value.to || ""
    if (readout) readout.textContent = range ? (value.from ? `${value.from} - ${value.to ?? "..."}` : "Pick a start date") : value.from || "Pick a date"
  }

  function render(moveFocus) {
    const { y, m } = parse(focusKey)
    const month = focusKey.slice(0, 7)
    const body = document.createElement("tbody")
    body.className = "goose-calendar__days"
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
        td.className = "goose-calendar__cell"
        td.setAttribute("role", "gridcell")
        row.append(td)
        if (day === null) continue
        const key = toKey(y, m, day)
        const selected = Boolean(value.from && value.to && key >= value.from && key <= value.to) || key === value.from
        const isStart = key === value.from
        const isEnd = key === end
        td.setAttribute("aria-selected", String(selected))
        if (range && selected) td.dataset.range = ""
        if (range && selected && (isStart || c === 0)) td.dataset.start = ""
        if (range && selected && (isEnd || c === 6)) td.dataset.end = ""
        const button = document.createElement("button")
        button.type = "button"
        button.className = "goose-calendar__day"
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
    grid.querySelector(".goose-calendar__days").replaceWith(body)
    popKey = ""
    prevButton.disabled = Boolean(min && `${addMonths(`${month}-01`, -1).slice(0, 7)}-31` < min)
    nextButton.disabled = Boolean(max && `${addMonths(`${month}-01`, 1).slice(0, 7)}-01` > max)
    paintPreview()
    if (moveFocus) body.querySelector(`[data-day="${focusKey}"]`)?.focus()
  }

  function paintPreview() {
    const picking = range && value.from && !value.to
    for (const button of grid.querySelectorAll(".goose-calendar__day")) {
      button.toggleAttribute("data-preview", Boolean(picking && preview && button.dataset.day > value.from && button.dataset.day <= preview))
    }
  }

  function select(key) {
    focusKey = key
    popKey = key
    if (!range) value = { from: key, to: key }
    else if (value.from && !value.to && key >= value.from) value = { from: value.from, to: key }
    else value = { from: key }
    preview = ""
    sync()
    render(true)
  }

  grid.addEventListener("click", (event) => {
    const button = event.target.closest(".goose-calendar__day")
    if (button && button.getAttribute("aria-disabled") !== "true") select(button.dataset.day)
  })

  grid.addEventListener("keydown", (event) => {
    const button = event.target.closest(".goose-calendar__day")
    if (!button) return
    const col = [...button.parentElement.parentElement.children].indexOf(button.parentElement)
    const rtl = getComputedStyle(root).direction === "rtl"
    const moves = {
      ArrowLeft: () => addDays(focusKey, rtl ? 1 : -1),
      ArrowRight: () => addDays(focusKey, rtl ? -1 : 1),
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
      for (const day of grid.querySelectorAll(".goose-calendar__day")) day.tabIndex = day.dataset.day === focusKey ? 0 : -1
      grid.querySelector(`[data-day="${focusKey}"]`).focus()
    } else render(true)
  })

  const updatePreview = (event) => {
    preview = event.target.closest?.(".goose-calendar__day")?.dataset.day ?? ""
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

  root.setAttribute("data-ready", "")
  sync()
  render(false)
}

document.querySelectorAll(".goose-calendar").forEach(setupCalendar)
