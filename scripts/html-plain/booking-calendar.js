// GooseUI Booking Calendar: builds the radio markup from slot data (demo slots are relative to
// today: weekdays only, a different set of times per day). After that, month paging, day and
// time choice are pure CSS. JS also clears a time left over from another day and runs the
// booking: pending state with a spinner (aria-busy, focus stays on the button), then a status
// line, or an error alert in the failing demo.
const TIMES = ["09:00", "10:30", "12:00", "14:00", "15:30", "17:00", "18:30"]
const pad = (n) => String(n).padStart(2, "0")
const keyOf = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
const toKey = (y, m, d) => `${y}-${pad(m + 1)}-${pad(d)}`
const utc = (key) => {
  const [y, m, d] = key.split("-").map(Number)
  return new Date(Date.UTC(y, m - 1, d))
}
const monthOf = (key) => {
  const [y, m] = key.split("-").map(Number)
  return y * 12 + m - 1
}
const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms))
const chevron = (left) =>
  `<svg class="goose-booking-calendar__icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${left ? "m15 18-6-6 6-6" : "m9 18 6-6-6-6"}"/></svg>`

function buildSlots(days) {
  const slots = {}
  const today = new Date()
  for (let i = 1; i <= days; i++) {
    const date = new Date(today.getFullYear(), today.getMonth(), today.getDate() + i)
    const dow = date.getDay()
    if (dow === 0 || dow === 6 || date.getDate() % 5 === 0) continue
    slots[keyOf(date)] = TIMES.filter((_, t) => (t + date.getDate()) % 3 !== 0)
  }
  return slots
}

let uid = 0

function setupBookingCalendar(root) {
  const id = `goose-bc-${++uid}`
  const locale = root.dataset.locale || document.documentElement.lang || "en-US"
  const weekStart = Number(root.dataset.weekStart ?? 1)
  const slots = buildSlots(Number(root.dataset.days || 60))
  const now = new Date()
  const today = keyOf(now)
  const min = today
  const max = root.dataset.max ? keyOf(new Date(now.getFullYear(), now.getMonth(), now.getDate() + Number(root.dataset.max))) : undefined
  const isOpen = (key) => (slots[key]?.length ?? 0) > 0 && key >= min && (!max || key <= max)
  const openKeys = Object.keys(slots).filter(isOpen).sort()
  const first = openKeys[0] ?? today
  const startMonth = monthOf(first)
  const endMonth = Math.min(startMonth + 23, Math.max(startMonth, monthOf(max ?? openKeys.at(-1) ?? first)))

  const fmt = (options) => new Intl.DateTimeFormat(locale, { ...options, timeZone: "UTC" })
  const monthFormat = fmt({ month: "long", year: "numeric" })
  const dayFormat = fmt({ weekday: "long", day: "numeric", month: "long", year: "numeric" })
  const weekdays = Array.from({ length: 7 }, (_, i) => {
    const date = new Date(Date.UTC(2023, 0, 1 + ((weekStart + i) % 7))) // 2023-01-01 is a Sunday
    return { short: fmt({ weekday: "short" }).format(date), long: fmt({ weekday: "long" }).format(date) }
  })
  const note = root.dataset.note ? `<div class="goose-booking-calendar__note">${root.dataset.note}</div>` : ""
  const count = endMonth - startMonth + 1

  let html = ""
  for (let index = 0; index < count; index++) {
    const month = startMonth + index
    const y = Math.floor(month / 12)
    const m = month % 12
    const title = monthFormat.format(new Date(Date.UTC(y, m, 1)))
    const offset = (new Date(Date.UTC(y, m, 1)).getUTCDay() - weekStart + 7) % 7
    const days = new Date(Date.UTC(y, m + 1, 0)).getUTCDate()
    const monthId = `${id}-m${index}`
    const prev = index > 0
      ? `<label class="goose-booking-calendar__nav" for="${id}-m${index - 1}">${chevron(true)}<span class="goose-booking-calendar__sr">Previous month</span></label>`
      : `<span class="goose-booking-calendar__nav" data-disabled="">${chevron(true)}</span>`
    const next = index < count - 1
      ? `<label class="goose-booking-calendar__nav" for="${id}-m${index + 1}">${chevron(false)}<span class="goose-booking-calendar__sr">Next month</span></label>`
      : `<span class="goose-booking-calendar__nav" data-disabled="">${chevron(false)}</span>`
    let cells = weekdays
      .map((w, i) => `<abbr class="goose-booking-calendar__weekday" title="${w.long}" aria-hidden="true" style="--col: ${i + 1}">${w.short}</abbr>`)
      .join("")
    for (let d = 1; d <= days; d++) {
      const key = toKey(y, m, d)
      const col = ((offset + d - 1) % 7) + 1
      const label = dayFormat.format(utc(key))
      const todayAttr = key === today ? " data-today=\"\"" : ""
      if (!isOpen(key)) {
        cells += `<span class="goose-booking-calendar__closed" style="--col: ${col}"${todayAttr}><span aria-hidden="true">${d}</span><span class="goose-booking-calendar__sr">${label}, no free times</span></span>`
        continue
      }
      const times = slots[key]
        .map((time, i) => `<div class="goose-booking-calendar__slot" style="--i: ${Math.min(i, 7)}"><label class="goose-booking-calendar__time"><input class="goose-booking-calendar__sr" type="radio" name="time" value="${time}" data-time="">${time}</label></div>`)
        .join("")
      cells += `<input class="goose-booking-calendar__day-radio goose-booking-calendar__sr" type="radio" id="${id}-${key}" name="date" value="${key}" data-day="" aria-label="${label}"${key === today ? " aria-current=\"date\"" : ""}>`
        + `<label class="goose-booking-calendar__day" for="${id}-${key}" style="--col: ${col}"${todayAttr}>${d}</label>`
        + `<div class="goose-booking-calendar__times" role="radiogroup" aria-label="Available times: ${label}">${times}</div>`
    }
    html += `<input class="goose-booking-calendar__month-radio goose-booking-calendar__sr" type="radio" id="${monthId}" name="${id}-month" form="${id}-none" aria-label="${title}"${index === 0 ? " checked" : ""}>`
      // A group, not a <section>: named sections are region landmarks, and two calendars
      // showing the same month would repeat a landmark name.
      + `<div class="goose-booking-calendar__month" role="group" aria-labelledby="${monthId}-title" style="--bc-weeks: ${Math.ceil((offset + days) / 7)}">`
      + `<div class="goose-booking-calendar__grid"><div class="goose-booking-calendar__head">${prev}<h4 class="goose-booking-calendar__title" id="${monthId}-title">${title}</h4>${next}</div>`
      + cells
      + `<div class="goose-booking-calendar__side"><div class="goose-booking-calendar__side-title">Available times</div>${note}</div>`
      + `<p class="goose-booking-calendar__empty">${openKeys.length ? "Pick a highlighted day to see free times." : "No free times on this day."}</p>`
      + "</div></div>"
  }
  html += `<div class="goose-booking-calendar__footer">`
    + `<p class="goose-booking-calendar__error" role="alert"></p>`
    + `<p class="goose-booking-calendar__status" role="status"></p>`
    + `<button class="goose-booking-calendar__book" type="submit" aria-disabled="true"><span class="goose-booking-calendar__book-states">`
    + `<span class="goose-booking-calendar__book-state">Book</span>`
    + `<span class="goose-booking-calendar__book-state" data-hidden="" aria-hidden="true"><svg class="goose-booking-calendar__spinner" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M21 12a9 9 0 1 1-6.219-8.56"/></svg>Booking…</span>`
    + "</span></button></div>"
  root.innerHTML = html

  const form = root.closest("form")
  const error = root.querySelector(".goose-booking-calendar__error")
  const status = root.querySelector(".goose-booking-calendar__status")
  const book = root.querySelector(".goose-booking-calendar__book")
  const [idle, busyState] = root.querySelectorAll(".goose-booking-calendar__book-state")
  let busy = false

  const setPending = (pending) => {
    busy = pending
    book.setAttribute("aria-busy", String(pending))
    idle.toggleAttribute("data-hidden", pending)
    idle.setAttribute("aria-hidden", String(pending))
    busyState.toggleAttribute("data-hidden", !pending)
    busyState.setAttribute("aria-hidden", String(!pending))
  }

  const chosenTime = () => {
    const day = root.querySelector("input[data-day]:checked")
    return day && root.querySelector(`[id="${day.id}"] + .goose-booking-calendar__day + .goose-booking-calendar__times input:checked`)
  }
  const syncBook = () => book.setAttribute("aria-disabled", String(!chosenTime()))

  root.addEventListener("change", (event) => {
    error.textContent = ""
    status.textContent = ""
    if (event.target.hasAttribute("data-day")) {
      for (const time of root.querySelectorAll("input[data-time]:checked")) time.checked = false
    }
    syncBook()
  })

  form.addEventListener("submit", async (event) => {
    event.preventDefault()
    if (busy) return
    const day = root.querySelector("input[data-day]:checked")
    const time = chosenTime()
    error.textContent = ""
    status.textContent = ""
    if (!day || !time) {
      status.textContent = day ? "Pick a time first." : "Pick a day and a time first."
      return
    }
    setPending(true)
    try {
      if ("fail" in root.dataset) {
        await wait(900)
        throw new Error("Slot taken")
      }
      await wait(1200)
      status.textContent = `Booked: ${day.getAttribute("aria-label")} at ${time.value}`
      time.checked = false
      syncBook()
    } catch {
      error.textContent = "Could not book this time. Please try again."
    } finally {
      setPending(false)
    }
  })
}

document.querySelectorAll(".goose-booking-calendar").forEach(setupBookingCalendar)
