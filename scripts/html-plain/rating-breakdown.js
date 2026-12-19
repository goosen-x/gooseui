// GooseUI Rating Breakdown: the markup already holds the computed state, so the block works
// without JS. Here a vote in the live block adds one to that score and recomputes the average,
// the stars, the total and every bar (the bars slide to their new widths in CSS).
const formatCount = new Intl.NumberFormat("en-US")

function render(root, counts) {
  const max = counts.length
  const total = counts.reduce((acc, count) => acc + count, 0)
  const sum = counts.reduce((acc, count, i) => acc + count * (i + 1), 0)
  const average = total > 0 ? sum / total : 0

  root.querySelector(".goose-rating-breakdown__average").textContent = average.toFixed(1)
  const stars = root.querySelector(".goose-rating-breakdown__stars")
  stars.style.setProperty("--rb-average", String(average))
  stars.setAttribute("aria-label", `Average ${average.toFixed(1)} out of ${max}`)
  root.querySelector(".goose-rating-breakdown__total").textContent =
    `${formatCount.format(total)} ${total === 1 ? "rating" : "ratings"}`

  root.querySelectorAll(".goose-rating-breakdown__row").forEach((row, i) => {
    const score = max - i
    const count = counts[score - 1] ?? 0
    const percent = total > 0 ? (count / total) * 100 : 0
    row.style.setProperty("--rb-percent", `${percent.toFixed(1)}%`)
    row.querySelector(".goose-rating-breakdown__count").textContent = formatCount.format(count)
    row.querySelector(".goose-rating-breakdown__sr").textContent =
      `Score ${score}: ${count} (${Math.round(percent)}%)`
  })
}

for (const root of document.querySelectorAll(".goose-rating-breakdown[data-live]")) {
  const counts = JSON.parse(root.dataset.counts)
  const status = root.querySelector(".goose-rating-breakdown__status")

  root.querySelector(".goose-rating-breakdown__vote").addEventListener("change", (event) => {
    const score = Number(event.target.value)
    if (!score) return
    counts[score - 1] += 1
    root.dataset.counts = JSON.stringify(counts)
    render(root, counts)
    status.textContent = `Thanks, your ${score}-star rating was added`
  })
}
