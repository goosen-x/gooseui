// GooseUI Signature Pad: draws smooth strokes with pointer events (mouse, pen pressure, touch) on a
// HiDPI canvas, keeps them as point lists for Undo, redraws on resize and theme change, and saves a
// trimmed PNG with dark ink on a transparent background.
for (const root of document.querySelectorAll(".goose-signature-pad")) {
  const pad = root.querySelector(".goose-signature-pad__pad")
  const canvas = root.querySelector(".goose-signature-pad__canvas")
  const count = root.querySelector(".goose-signature-pad__count")
  const status = root.querySelector(".goose-signature-pad__status")
  const undo = root.querySelector('[data-action="undo"]')
  const clear = root.querySelector('[data-action="clear"]')
  const save = root.querySelector('[data-action="save"]')
  const result = root.querySelector(".goose-signature-pad__result")
  const image = root.querySelector(".goose-signature-pad__image")
  const download = root.querySelector(".goose-signature-pad__download")
  const ctx = canvas.getContext("2d")
  const strokes = []
  let current = null
  let url = ""

  const width = (point) => 1.2 + 2.6 * (point.p || 0.5)

  const drawStroke = (context, stroke, color) => {
    context.strokeStyle = color
    context.fillStyle = color
    context.lineCap = "round"
    context.lineJoin = "round"
    const pts = stroke
    if (pts.length === 1) {
      context.beginPath()
      context.arc(pts[0].x, pts[0].y, width(pts[0]) / 2, 0, Math.PI * 2)
      context.fill()
      return
    }
    // Quadratic curves through the midpoints give a smooth line
    for (let i = 1; i < pts.length; i++) {
      const a = pts[i - 1]
      const b = pts[i]
      const prevMid = i > 1 ? { x: (pts[i - 2].x + a.x) / 2, y: (pts[i - 2].y + a.y) / 2 } : a
      const mid = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 }
      context.beginPath()
      context.lineWidth = width(b)
      context.moveTo(prevMid.x, prevMid.y)
      context.quadraticCurveTo(a.x, a.y, mid.x, mid.y)
      context.stroke()
    }
  }

  const ink = () => getComputedStyle(pad).color

  const redraw = () => {
    const dpr = devicePixelRatio || 1
    const { width: w, height: h } = canvas.getBoundingClientRect()
    canvas.width = Math.round(w * dpr)
    canvas.height = Math.round(h * dpr)
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    ctx.clearRect(0, 0, w, h)
    const color = ink()
    for (const stroke of strokes) drawStroke(ctx, stroke, color)
  }

  const update = () => {
    const n = strokes.length
    pad.toggleAttribute("data-dirty", n > 0)
    undo.disabled = n === 0
    clear.disabled = n === 0
    count.textContent = n ? `Strokes: ${n}` : "Waiting for the pen"
  }

  const point = (event) => {
    const box = canvas.getBoundingClientRect()
    return { x: event.clientX - box.left, y: event.clientY - box.top, p: event.pointerType === "pen" ? event.pressure : 0.5 }
  }

  canvas.addEventListener("pointerdown", (event) => {
    if (event.button !== 0) return
    canvas.setPointerCapture(event.pointerId)
    current = [point(event)]
    strokes.push(current)
    count.textContent = "Drawing…"
    pad.setAttribute("data-dirty", "")
    drawStroke(ctx, current, ink())
  })

  canvas.addEventListener("pointermove", (event) => {
    if (!current) return
    const events = event.getCoalescedEvents ? event.getCoalescedEvents() : [event]
    for (const e of events) current.push(point(e))
    drawStroke(ctx, current.slice(-3), ink())
  })

  const end = () => {
    if (!current) return
    current = null
    update()
  }
  canvas.addEventListener("pointerup", end)
  canvas.addEventListener("pointercancel", end)

  undo.addEventListener("click", () => {
    strokes.pop()
    redraw()
    update()
    status.textContent = ""
  })

  clear.addEventListener("click", () => {
    strokes.length = 0
    redraw()
    update()
    status.textContent = ""
    result.hidden = true
  })

  save.addEventListener("click", () => {
    if (!strokes.length) {
      status.textContent = "Draw something first"
      return
    }
    // Bounds of all points plus the widest pen, at 2x for a crisp image
    const pts = strokes.flat()
    const pad2 = 6
    const minX = Math.min(...pts.map((p) => p.x)) - pad2
    const minY = Math.min(...pts.map((p) => p.y)) - pad2
    const maxX = Math.max(...pts.map((p) => p.x)) + pad2
    const maxY = Math.max(...pts.map((p) => p.y)) + pad2
    const scale = 2
    const out = document.createElement("canvas")
    out.width = Math.ceil((maxX - minX) * scale)
    out.height = Math.ceil((maxY - minY) * scale)
    const octx = out.getContext("2d")
    octx.setTransform(scale, 0, 0, scale, -minX * scale, -minY * scale)
    for (const stroke of strokes) drawStroke(octx, stroke, "#111")
    out.toBlob((blob) => {
      if (!blob) return
      if (url) URL.revokeObjectURL(url)
      url = URL.createObjectURL(blob)
      image.src = url
      download.href = url
      result.hidden = false
      status.textContent = `Signature saved: ${out.width}×${out.height} px, ${(blob.size / 1024).toFixed(1)} KB`
    }, "image/png")
  })

  new ResizeObserver(redraw).observe(canvas)
  // Ink follows the theme: redraw when the class on <html> changes
  new MutationObserver(redraw).observe(document.documentElement, { attributes: true, attributeFilter: ["class"] })
  update()
}
