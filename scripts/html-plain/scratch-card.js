// GooseUI Scratch Card: paints the foil from the finish's custom properties on a canvas, erases it
// under the pointer, reveals the prize past 55 % (or on Reveal), copies the code, resets, and
// repaints when the finish or the theme changes.
for (const root of document.querySelectorAll(".goose-scratch-card")) {
  const card = root.querySelector(".goose-scratch-card__card")
  const canvas = root.querySelector(".goose-scratch-card__canvas")
  const reveal = root.querySelector(".goose-scratch-card__reveal")
  const copy = root.querySelector(".goose-scratch-card__copy")
  const reset = root.querySelector(".goose-scratch-card__reset")
  const progress = root.querySelector(".goose-scratch-card__progress")
  const ctx = canvas.getContext("2d", { willReadFrequently: true })
  const THRESHOLD = 0.55
  let last = null
  let strokes = 0

  // Resolve a custom property to a colour the canvas understands
  const probe = document.createElement("span")
  probe.hidden = true
  card.append(probe)
  const color = (name, fallback) => {
    probe.style.setProperty("color", `var(${name})`)
    const value = getComputedStyle(probe).color
    ctx.fillStyle = fallback
    ctx.fillStyle = value
    return ctx.fillStyle
  }

  const paint = () => {
    const dpr = devicePixelRatio || 1
    const { width, height } = card.getBoundingClientRect()
    canvas.width = Math.round(width * dpr)
    canvas.height = Math.round(height * dpr)
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    ctx.globalCompositeOperation = "source-over"
    const gradient = ctx.createLinearGradient(0, 0, width, height)
    gradient.addColorStop(0, color("--scratch-1", "#bbb"))
    gradient.addColorStop(0.35, color("--scratch-2", "#eee"))
    gradient.addColorStop(0.65, color("--scratch-3", "#ccc"))
    gradient.addColorStop(1, color("--scratch-4", "#aaa"))
    ctx.fillStyle = gradient
    ctx.fillRect(0, 0, width, height)
    // A little grain so it reads as foil
    for (let i = 0; i < (width * height) / 60; i++) {
      ctx.fillStyle = `rgba(255,255,255,${Math.random() * 0.25})`
      ctx.fillRect(Math.random() * width, Math.random() * height, 1, 1)
    }
    ctx.fillStyle = color("--scratch-text", "#444")
    ctx.font = "600 16px system-ui, sans-serif"
    ctx.textAlign = "center"
    ctx.textBaseline = "middle"
    ctx.fillText("Scratch to reveal", width / 2, height / 2)
    card.setAttribute("data-ready", "")
  }

  const scratched = () => {
    const { width, height } = canvas
    const data = ctx.getImageData(0, 0, width, height).data
    let clear = 0
    let total = 0
    const step = 4 * 12
    for (let i = 3; i < data.length; i += step) {
      total++
      if (data[i] < 32) clear++
    }
    return total ? clear / total : 0
  }

  const setRevealed = () => {
    card.dataset.state = "revealed"
    progress.textContent = "Revealed"
    copy.tabIndex = 0
  }

  const point = (event) => {
    const box = canvas.getBoundingClientRect()
    return { x: event.clientX - box.left, y: event.clientY - box.top }
  }

  const scratch = (from, to) => {
    ctx.globalCompositeOperation = "destination-out"
    ctx.lineWidth = 32
    ctx.lineCap = "round"
    ctx.beginPath()
    ctx.moveTo(from.x, from.y)
    ctx.lineTo(to.x, to.y)
    ctx.stroke()
  }

  canvas.addEventListener("pointerdown", (event) => {
    if (card.dataset.state === "revealed") return
    canvas.setPointerCapture(event.pointerId)
    card.setAttribute("data-touched", "")
    last = point(event)
    scratch(last, { x: last.x + 0.1, y: last.y })
  })

  canvas.addEventListener("pointermove", (event) => {
    if (!last) return
    const next = point(event)
    scratch(last, next)
    last = next
    if (++strokes % 6 === 0) {
      const share = scratched()
      progress.textContent = `Scratched: ${Math.round(share * 100)}%`
      if (share >= THRESHOLD) setRevealed()
    }
  })

  const end = () => {
    if (!last) return
    last = null
    if (card.dataset.state === "revealed") return
    const share = scratched()
    progress.textContent = `Scratched: ${Math.round(share * 100)}%`
    if (share >= THRESHOLD) setRevealed()
  }
  canvas.addEventListener("pointerup", end)
  canvas.addEventListener("pointercancel", end)

  reveal.addEventListener("click", () => {
    setRevealed()
    copy.focus()
  })

  copy.addEventListener("click", async () => {
    const code = root.querySelector(".goose-scratch-card__code").textContent
    try {
      await navigator.clipboard.writeText(code)
      copy.textContent = "Copied"
    } catch {
      copy.textContent = "Select and copy"
    }
    setTimeout(() => { copy.textContent = "Copy" }, 1600)
  })

  reset.addEventListener("click", () => {
    card.dataset.state = "covered"
    card.removeAttribute("data-touched")
    copy.tabIndex = -1
    progress.textContent = "Scratched: 0%"
    paint()
  })

  root.addEventListener("change", (event) => {
    if (event.target.name !== "scratch-finish") return
    card.dataset.finish = event.target.value
    if (card.dataset.state !== "revealed") reset.click()
  })

  new ResizeObserver(() => { if (card.dataset.state !== "revealed") paint() }).observe(card)
  new MutationObserver(() => { if (card.dataset.state !== "revealed" && !card.hasAttribute("data-touched")) paint() })
    .observe(document.documentElement, { attributes: true, attributeFilter: ["class"] })
}
