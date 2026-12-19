// GooseUI Activity Heatmap: draws one row per weekday and one column per week from the demo
// data, keeps a single tab stop in the grid (arrows, Home/End within a weekday, PageUp/PageDown
// to the first and last day), shows one shared tooltip and reports the picked day (click,
// Enter or Space) in the live readout. data-from / data-to set the range, data-week-start the
// first weekday (or the radios), data-seed the repeatable demo data. fit() sizes the cells to
// the card: the whole range when it fits, otherwise a whole number of weeks next to the sticky
// weekday column, with the latest week at the right edge.
const DAY = 86400000

const parseDay = (text) => {
  const [y, m, d] = text.split("-").map(Number)
  return Math.floor(Date.UTC(y, m - 1, d) / DAY)
}
// 1970-01-01 was a Thursday
const weekday = (day) => (((day + 4) % 7) + 7) % 7
const toKey = (day) => new Date(day * DAY).toISOString().slice(0, 10)
const remPx = () => parseFloat(getComputedStyle(document.documentElement).fontSize) || 16
const toRem = (value) => `${value / remPx()}rem`

// Repeatable demo data: busy weekdays, quieter weekends
function demoData(start, end, seed) {
  let state = seed
  const random = () => (state = (state * 16807) % 2147483647) / 2147483647
  const counts = new Map()
  for (let day = start; day <= end; day++) {
    const weekend = weekday(day) % 6 === 0
    const active = random() < (weekend ? 0.3 : 0.72)
    counts.set(day, active ? 1 + Math.floor(random() * (weekend ? 4 : 12)) : 0)
  }
  return counts
}

function setup(root) {
  const start = parseDay(root.dataset.from)
  const end = parseDay(root.dataset.to)
  const counts = demoData(start, end, Number(root.dataset.seed) || 1)
  const max = Math.max(0, ...counts.values())
  const level = (n) => (n <= 0 || max <= 0 ? 0 : Math.min(4, Math.max(1, Math.ceil((n / max) * 4))))

  const locale = root.dataset.locale || "en-US"
  const fmtMonth = new Intl.DateTimeFormat(locale, { month: "short", timeZone: "UTC" })
  const fmtWeekday = new Intl.DateTimeFormat(locale, { weekday: "short", timeZone: "UTC" })
  const fmtDate = new Intl.DateTimeFormat(locale, { dateStyle: "medium", timeZone: "UTC" })
  const fmtNumber = new Intl.NumberFormat(locale)
  const describe = (day) => {
    const n = counts.get(day) ?? 0
    const date = fmtDate.format(new Date(day * DAY))
    return `${n === 0 ? "No" : fmtNumber.format(n)} ${n === 1 ? "activity" : "activities"} on ${date}`
  }

  const grid = root.querySelector(".goose-activity-heatmap__grid")
  const months = root.querySelector(".goose-activity-heatmap__months")
  const scroller = root.querySelector(".goose-activity-heatmap__scroller")
  const tip = root.querySelector(".goose-activity-heatmap__tip")
  const readout = root.querySelector(".goose-activity-heatmap__readout")
  const total = root.querySelector(".goose-activity-heatmap__total")
  const radios = root.querySelectorAll(".goose-activity-heatmap__radio")

  let sum = 0
  for (const n of counts.values()) sum += n
  total.textContent = fmtNumber.format(sum)

  let gridStart = start
  let weeks = 0
  let active = end // the day holding the tab stop
  let picked = null
  let width = 0 // scroller width the cells were fitted to
  let step = 0 // one week column in px, cell plus gap
  let shown = 0 // week columns that fit next to the weekday labels

  function render(weekStartsOn) {
    gridStart = start - ((weekday(start) - weekStartsOn + 7) % 7)
    weeks = Math.ceil((end - gridStart + 1) / 7)

    // A month is labelled on the first column whose last day falls into it
    const marks = []
    let prev = -1
    for (let c = 0; c < weeks; c++) {
      const date = new Date(Math.min(end, gridStart + c * 7 + 6) * DAY)
      if (date.getUTCMonth() !== prev) {
        marks.push({ col: c, text: fmtMonth.format(date) })
        prev = date.getUTCMonth()
      }
    }
    // Labels need about two columns: drop a squeezed first one and one that would overhang the end
    if (marks.length > 1 && marks[1].col - marks[0].col < 3) marks.shift()
    if (marks.length > 1 && weeks - marks.at(-1).col < 2) marks.pop()
    months.replaceChildren(
      ...marks.map(({ col, text }) => {
        const mark = document.createElement("span")
        mark.className = "goose-activity-heatmap__month"
        mark.style.setProperty("--col", col)
        mark.textContent = text
        return mark
      }),
    )

    const rows = []
    for (let r = 0; r < 7; r++) {
      const row = document.createElement("div")
      row.className = "goose-activity-heatmap__row"
      row.setAttribute("role", "row")
      const label = document.createElement("span")
      label.className = "goose-activity-heatmap__weekday"
      label.setAttribute("aria-hidden", "true")
      // Day 3 (1970-01-04) was a Sunday; label every other row
      if (r % 2 === 1) label.textContent = fmtWeekday.format(new Date((3 + weekStartsOn + r) * DAY))
      row.append(label)
      for (let c = 0; c < weeks; c++) {
        const day = gridStart + c * 7 + r
        const cell = document.createElement("span")
        cell.setAttribute("role", "gridcell")
        if (day < start || day > end) {
          cell.className = "goose-activity-heatmap__blank"
          cell.setAttribute("aria-hidden", "true")
        } else {
          cell.className = "goose-activity-heatmap__cell"
          cell.dataset.day = day
          cell.dataset.date = toKey(day)
          cell.dataset.level = level(counts.get(day) ?? 0)
          cell.tabIndex = day === active ? 0 : -1
          cell.setAttribute("aria-label", describe(day))
          cell.setAttribute("aria-selected", String(day === picked))
        }
        row.append(cell)
      }
      rows.push(row)
    }
    grid.replaceChildren(...rows)
  }

  const cellOf = (target) => target.closest?.(".goose-activity-heatmap__cell")
  const focusedCell = () => {
    const cell = cellOf(document.activeElement ?? document.body)
    return cell && grid.contains(cell) ? cell : null
  }
  const columnOf = (cell) => Math.floor((Number(cell.dataset.day) - gridStart) / 7)

  // Cells shrink from --cell towards --cell-min until every week fits. If they still do not,
  // the scroller holds a whole number of weeks, so at rest no cell is cut by either edge.
  function fit() {
    width = scroller.getBoundingClientRect().width
    if (!width) return
    const style = getComputedStyle(root)
    const [cell, min, gap, label, pad] = ["--cell", "--cell-min", "--gap", "--label", "--end"].map(
      (name) => parseFloat(style.getPropertyValue(name)) * remPx(),
    )
    // Keep the same week at the right edge; the first fit starts at the latest week
    const anchor = step ? Math.min(weeks, Math.round(scroller.scrollLeft / step) + shown) : weeks
    const room = width - label - pad + gap
    shown = Math.max(1, Math.min(weeks, Math.floor(room / (min + gap))))
    step = shown < weeks ? room / shown : Math.min(cell + gap, room / weeks)
    root.style.setProperty("--size", toRem(step - gap))
    scroller.scrollLeft = Math.max(0, anchor - shown) * step
    const focused = focusedCell()
    if (focused) reveal(focused)
    syncMonths()
    followFocus()
  }

  // Scroll by whole weeks so the day sits clear of the weekday column and of the far edge
  function reveal(cell) {
    const col = columnOf(cell)
    const first = Math.round(scroller.scrollLeft / step)
    if (col < first) scroller.scrollLeft = col * step
    else if (col >= first + shown) scroller.scrollLeft = (col - shown + 1) * step
  }

  const inView = (cell) => {
    const x = columnOf(cell) * step - scroller.scrollLeft
    return x > -1 && x + step <= shown * step + 1
  }

  // A month label is hidden while the weekday column or the far edge would cut it
  function syncMonths() {
    const from = scroller.scrollLeft - 1
    const to = scroller.scrollLeft + width - months.offsetLeft + 1
    for (const mark of months.children)
      mark.toggleAttribute("data-off", mark.offsetLeft < from || mark.offsetLeft + mark.offsetWidth > to)
  }

  // The tooltip sits above the cell and is clamped to the card, so it never widens the page
  function showTip(cell) {
    tip.textContent = cell.getAttribute("aria-label")
    const box = root.getBoundingClientRect()
    const rect = cell.getBoundingClientRect()
    const tipWidth = tip.offsetWidth
    const center = rect.left + rect.width / 2 - box.left
    const x = Math.min(Math.max(center - tipWidth / 2, 0), Math.max(0, box.width - tipWidth))
    const edge = Math.min(12, tipWidth / 2)
    tip.style.setProperty("--tip-x", toRem(x))
    tip.style.setProperty("--tip-y", toRem(rect.top - box.top))
    tip.style.setProperty("--tip-arrow", toRem(Math.min(Math.max(center - x, edge), tipWidth - edge)))
    tip.dataset.open = ""
  }

  function hideTip() {
    delete tip.dataset.open
  }

  function moveTo(day) {
    const next = grid.querySelector(`[data-day="${Math.min(end, Math.max(start, day))}"]`)
    if (!next) return
    grid.querySelector('[tabindex="0"]')?.setAttribute("tabindex", "-1")
    next.tabIndex = 0
    active = Number(next.dataset.day)
    next.focus({ preventScroll: true })
    next.scrollIntoView({ block: "nearest", inline: "nearest" })
    reveal(next)
    showTip(next)
  }

  function pick(cell) {
    grid.querySelector('[aria-selected="true"]')?.setAttribute("aria-selected", "false")
    cell.setAttribute("aria-selected", "true")
    picked = Number(cell.dataset.day)
    readout.textContent = `Picked: ${cell.getAttribute("aria-label")}`
  }

  grid.addEventListener("keydown", (event) => {
    const cell = cellOf(event.target)
    if (!cell) return
    const day = Number(cell.dataset.day)
    // A row is one weekday, so Home and End go to its first and last week
    const row = (day - gridStart) % 7
    const first = gridStart + row
    const last = gridStart + (weeks - 1) * 7 + row
    const moves = {
      ArrowRight: day + 7,
      ArrowLeft: day - 7,
      ArrowDown: day + 1,
      ArrowUp: day - 1,
      Home: first < start ? first + 7 : first,
      End: last > end ? last - 7 : last,
      PageUp: start,
      PageDown: end,
    }
    if (event.key in moves) {
      event.preventDefault()
      moveTo(moves[event.key])
    } else if (event.key === "Enter" || event.key === " ") {
      event.preventDefault()
      pick(cell)
    } else if (event.key === "Escape") {
      hideTip()
    }
  })

  // Focus moved by mouse or Tab: keep the single tab stop on that day
  grid.addEventListener("focusin", (event) => {
    const cell = cellOf(event.target)
    if (!cell) return
    if (cell.tabIndex !== 0) {
      grid.querySelector('[tabindex="0"]')?.setAttribute("tabindex", "-1")
      cell.tabIndex = 0
    }
    active = Number(cell.dataset.day)
    reveal(cell)
    showTip(cell)
  })
  grid.addEventListener("focusout", (event) => {
    if (!cellOf(event.relatedTarget ?? document.body)) hideTip()
  })
  grid.addEventListener("pointerover", (event) => {
    const cell = cellOf(event.target)
    if (cell) showTip(cell)
  })
  // After the pointer leaves, the grid scrolls or the card resizes, the tooltip follows the
  // focused day while it is fully in view
  function followFocus() {
    const focused = focusedCell()
    if (focused && inView(focused)) showTip(focused)
    else hideTip()
  }
  grid.addEventListener("pointerleave", followFocus)
  grid.addEventListener("click", (event) => {
    const cell = cellOf(event.target)
    if (cell) pick(cell)
  })
  scroller.addEventListener(
    "scroll",
    () => {
      syncMonths()
      followFocus()
    },
    { passive: true },
  )

  for (const radio of radios)
    radio.addEventListener("change", () => {
      hideTip()
      render(Number(radio.value))
      fit()
    })

  const checked = root.querySelector(".goose-activity-heatmap__radio:checked")
  render(Number(checked?.value ?? root.dataset.weekStart ?? 0))
  root.setAttribute("data-ready", "")
  fit()
  new ResizeObserver(() => {
    if (scroller.getBoundingClientRect().width !== width) fit()
  }).observe(scroller)
}

for (const root of document.querySelectorAll(".goose-activity-heatmap")) setup(root)
