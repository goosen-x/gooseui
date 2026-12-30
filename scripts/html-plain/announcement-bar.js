// GooseUI Announcement Bar: the close button is remembered under data-storage-key, the
// countdown runs to data-ends-at (an ISO date with a time zone) and hides the bar at the end.
// So that a closed bar never flashes, put this into an inline script right after the opening
// tag of the bar, it runs before the first paint:
//   { const b = document.currentScript.parentNode, d = b.dataset
//     b.hidden = Date.parse(d.endsAt) <= Date.now() || !!localStorage.getItem(d.storageKey) }
const SECOND = 1000
const DAY = 86400 * SECOND

function isClosed(bar) {
  try {
    return Boolean(bar.dataset.storageKey && localStorage.getItem(bar.dataset.storageKey))
  } catch {
    return false // storage is blocked: the bar shows again on the next visit
  }
}

// The height goes to zero in CSS, then the bar leaves the layout
function collapse(bar) {
  if (bar.hidden) return
  bar.dataset.closed = ""
  // With reduced motion there are no transitions to wait for
  Promise.allSettled(bar.getAnimations().map((a) => a.finished)).then(() => {
    bar.hidden = bar.dataset.closed !== undefined
  })
}

// "Time left: 2 days 14 hours 9 minutes" in the language of the page
function describe(label, minutes) {
  const lang = document.documentElement.lang || undefined
  const text = [["day", Math.floor(minutes / 1440)], ["hour", Math.floor(minutes / 60) % 24], ["minute", minutes % 60]]
    .filter(([, value]) => value > 0)
    .map(([unit, value]) => new Intl.NumberFormat(lang, { style: "unit", unit, unitDisplay: "long" }).format(value))
  return `${label}: ${text.join(" ")}`
}

function startCountdown(bar, timer, endsAt) {
  const digits = timer.querySelector(".goose-announcement-bar__digits")
  const values = timer.querySelectorAll(".goose-announcement-bar__value")
  const spoken = timer.querySelector(".goose-announcement-bar__spoken")

  function tick() {
    const ms = endsAt - Date.now()
    if (ms <= 0) return collapse(bar)
    const left = Math.ceil(ms / SECOND)
    const parts = [Math.floor(left / 86400), Math.floor(left / 3600) % 24, Math.floor(left / 60) % 60, left % 60]
    values.forEach((value, i) => {
      value.textContent = String(parts[i]).padStart(2, "0")
    })
    // Changes once a minute, and role="timer" is not announced on its own
    const text = describe(timer.dataset.label, Math.ceil(left / 60))
    if (spoken.textContent !== text) spoken.textContent = text
    bar.toggleAttribute("data-last-day", left < 86400)
    digits.dataset.ready = ""
    setTimeout(tick, ms % SECOND || SECOND)
  }
  tick()
}

for (const bar of document.querySelectorAll(".goose-announcement-bar")) {
  // Demo only: the sale always ends in two days and a bit. Write your own date into data-ends-at.
  if (bar.dataset.endsAt === "demo") bar.dataset.endsAt = new Date(Date.now() + 2.6 * DAY).toISOString()

  const endsAt = Date.parse(bar.dataset.endsAt)
  const timer = bar.querySelector(".goose-announcement-bar__countdown")
  bar.hidden = endsAt <= Date.now() || isClosed(bar)
  if (timer && endsAt) startCountdown(bar, timer, endsAt)

  bar.querySelector(".goose-announcement-bar__close")?.addEventListener("click", () => {
    try {
      if (bar.dataset.storageKey) localStorage.setItem(bar.dataset.storageKey, "1")
    } catch {
      // storage is blocked: the bar stays closed until the page reloads
    }
    collapse(bar)
  })
}

// Demo only: brings the first bar back
document.querySelector(".goose-announcement-bar-demo__reset")?.addEventListener("click", () => {
  const bar = document.querySelector(".goose-announcement-bar")
  try {
    localStorage.removeItem(bar.dataset.storageKey)
  } catch {
    // storage is blocked: nothing was saved
  }
  if (bar.hidden) {
    bar.dataset.closed = ""
    bar.hidden = false
    bar.getBoundingClientRect() // lay out the closed state first, so there is something to animate from
  }
  delete bar.dataset.closed // a bar that is still closing turns back halfway
})
