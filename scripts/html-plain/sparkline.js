// GooseUI Sparkline: draws data-points, a JSON list of [name, number] pairs, inside every
// .goose-sparkline. null instead of a number is a gap. The number of one point shows under the
// mouse, under a finger and with the arrow keys. More attributes: data-min-span is the smallest
// difference that takes the whole height, data-unit follows each number, data-gap names a gap,
// data-fill tints the area under the line.
for (const root of document.querySelectorAll(".goose-sparkline[data-points]:not([role])")) {
  const { points, minSpan = 0, unit = "", gap = "No data" } = root.dataset
  const data = JSON.parse(points)
  const values = data.map(([, value]) => value).filter((value) => value !== null)
  if (values.length) draw(root, data, values, Number(minSpan), unit, gap)
}

function draw(root, data, values, minSpan, unit, gap) {
  const number = new Intl.NumberFormat(document.documentElement.lang || "en")
  const low = Math.min(...values)
  const high = Math.max(...values)
  const span = Math.max(high - low, minSpan) || 1
  const top = (low + high + span) / 2
  const last = data.length - 1
  const stops = data.map(([name, value], i) => ({
    name,
    // Screen readers often skip a hyphen and always read a minus
    text: value === null ? gap : number.format(value).replace("-", "−") + unit,
    x: last ? (i / last) * 100 : 100,
    // 15% above and below leave room for the line and the dots
    y: value === null ? null : 15 + ((top - value) / span) * 70,
  }))

  let line = ""
  let area = ""
  const dots = [stops.findLast((stop) => stop.y !== null)]
  stops.forEach((stop, i) => {
    if (stop.y === null) return
    const starts = (stops[i - 1]?.y ?? null) === null
    const ends = (stops[i + 1]?.y ?? null) === null
    line += `${starts ? "M" : "L"}${stop.x} ${stop.y}`
    area += `${starts ? `M${stop.x} 100` : ""}L${stop.x} ${stop.y}${ends ? "V100Z" : ""}`
    // A point between two gaps has no line, so it gets a dot
    if (starts && ends && stop !== dots[0]) dots.push(stop)
  })

  // The phrase from the page becomes the name of the picture
  root.setAttribute("aria-label", root.textContent.trim())
  root.setAttribute("role", "img")
  root.tabIndex = 0
  // Time runs from left to right in every language
  root.dir = "ltr"
  root.innerHTML = `<div class="goose-sparkline__plot">
    <svg class="goose-sparkline__svg" viewBox="0 0 100 100" preserveAspectRatio="none">
      <path class="goose-sparkline__area" d="${area}"></path>
      <path class="goose-sparkline__line" d="${line}"></path>
    </svg>
    ${dots.map(({ x, y }) => `<span class="goose-sparkline__dot" style="--x: ${x}%; --y: ${y}%"></span>`).join("")}
    <span class="goose-sparkline__dot" data-chosen hidden></span>
    <span class="goose-sparkline__rail" hidden><span class="goose-sparkline__tip"><span class="goose-sparkline__value"></span> <span class="goose-sparkline__name"></span></span></span>
  </div>`

  const plot = root.firstElementChild
  const chosen = root.querySelector("[data-chosen]")
  const rail = root.querySelector(".goose-sparkline__rail")
  let index = last

  function show(at) {
    index = Math.min(Math.max(at, 0), last)
    const { name, text, x, y } = stops[index]
    plot.style.setProperty("--x", `${x}%`)
    plot.style.setProperty("--y", `${y}%`)
    chosen.hidden = y === null
    rail.hidden = false
    rail.querySelector(".goose-sparkline__value").textContent = text
    rail.querySelector(".goose-sparkline__name").textContent = name
  }
  function hide() {
    chosen.hidden = rail.hidden = true
    index = last
  }
  function follow(event) {
    // The plot and not the chart: a padding would point at the neighbour
    const box = plot.getBoundingClientRect()
    show(Math.round(((event.clientX - box.left) / box.width) * last))
  }

  root.addEventListener("pointermove", follow)
  root.addEventListener("pointerdown", (event) => {
    // A finger leaves no hover behind, so the next touch anywhere hides the number
    window.addEventListener("pointerdown", hide, { capture: true, once: true })
    follow(event)
  })
  // The finger scrolls the page: the chart is not what it was after
  root.addEventListener("pointercancel", hide)
  // Only for the mouse: after a touch the number stays
  root.addEventListener("mouseleave", hide)
  root.addEventListener("focus", () => root.matches(":focus-visible") && show(last))
  root.addEventListener("blur", hide)
  root.addEventListener("keydown", (event) => {
    if (event.key === "Escape") return hide()
    const next = { ArrowLeft: index - 1, ArrowRight: index + 1, Home: 0, End: last }[event.key]
    // With Ctrl, Shift, Alt or Cmd the key belongs to the browser
    if (next === undefined || event.ctrlKey || event.shiftKey || event.altKey || event.metaKey) return
    event.preventDefault()
    show(next)
  })
}
