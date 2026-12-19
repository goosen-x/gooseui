// GooseUI Gantt Chart: everything but the live clock is CSS. A now-layer with data-now="auto"
// follows the local time every 30 s (hours from data-from), hides outside the range and keeps
// its pill inside the chart near the edges.
const pad = (n) => String(n).padStart(2, "0")

for (const layer of document.querySelectorAll('.goose-gantt__now-layer[data-now="auto"]')) {
  const chart = layer.closest(".goose-gantt")
  const label = layer.querySelector(".goose-gantt__now-label")
  const from = Number(layer.dataset.from ?? 0)

  const tick = () => {
    const span = Number(getComputedStyle(chart).getPropertyValue("--gantt-span")) || 24
    const date = new Date()
    const hours = date.getHours() + date.getMinutes() / 60 + date.getSeconds() / 3600 - from
    const inside = hours >= 0 && hours <= span
    layer.hidden = !inside
    if (!inside) return
    const ratio = hours / span
    layer.style.setProperty("--now", hours.toFixed(4))
    layer.dataset.edge = ratio < 0.04 ? "start" : ratio > 0.96 ? "end" : ""
    label.textContent = `${pad(date.getHours())}:${pad(date.getMinutes())}`
  }

  tick()
  setInterval(tick, 30_000)
}
