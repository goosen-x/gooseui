// GooseUI Relative Time: dates the demo rows from the moment the page opened, words them with
// Intl.RelativeTimeFormat (numeric: "auto"), fills datetime and title, and refreshes each label
// only as often as its unit needs (seconds every 5 s, minutes every 30 s, then every 5 min).
{
  const start = Date.now()
  const locale = document.documentElement.lang || navigator.language || "en"
  const rtf = new Intl.RelativeTimeFormat(locale, { numeric: "auto" })
  const full = new Intl.DateTimeFormat(locale, { dateStyle: "full", timeStyle: "short" })
  const UNITS = [
    ["year", 31_536_000_000], ["month", 2_592_000_000], ["week", 604_800_000],
    ["day", 86_400_000], ["hour", 3_600_000], ["minute", 60_000], ["second", 1000],
  ]

  const word = (diff) => {
    for (const [unit, ms] of UNITS) {
      if (Math.abs(diff) >= ms || unit === "second") return [rtf.format(Math.round(diff / ms), unit), ms]
    }
  }

  const times = [...document.querySelectorAll(".goose-relative-time__time")].map((el) => {
    const date = new Date(start + Number(el.dataset.offset))
    el.dateTime = date.toISOString()
    el.title = full.format(date)
    return { el, date }
  })

  const tick = () => {
    const now = Date.now()
    let next = 300_000
    for (const { el, date } of times) {
      const diff = date.getTime() - now
      const [text, unit] = word(diff)
      if (el.textContent !== text) el.textContent = text
      const staleAfter = Number(el.dataset.staleAfter)
      if (staleAfter) el.toggleAttribute("data-stale", now - date.getTime() > staleAfter)
      next = Math.min(next, unit <= 1000 ? 5000 : unit <= 60_000 ? 30_000 : 300_000)
      if (staleAfter && now - date.getTime() <= staleAfter) next = Math.min(next, 5000)
    }
    setTimeout(tick, next)
  }
  tick()
}
