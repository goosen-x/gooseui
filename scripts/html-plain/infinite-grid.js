const GLIDE = 325
const mod = (n, size) => ((n % size) + size) % size

// Shift between rows that keeps copies of one item as far apart as possible.
function rowShift(count) {
  let best = 0
  let widest = 0
  for (let shift = 0; shift < count; shift++) {
    let nearest = count
    for (let row = 1; row < nearest; row++) {
      const column = mod(row * shift, count)
      nearest = Math.min(nearest, Math.hypot(Math.min(column, count - column), row))
    }
    if (nearest > widest) {
      widest = nearest
      best = shift
    }
  }
  return best
}

for (const root of document.querySelectorAll(".goose-infinite-grid")) {
  const items = [...root.querySelectorAll("li")]
  const shift = rowShift(items.length)
  const calm = matchMedia("(prefers-reduced-motion: reduce)")
  const stage = document.createElement("div")
  stage.className = "goose-infinite-grid__stage"
  stage.setAttribute("aria-hidden", "true")
  root.append(stage)
  root.dataset.ready = ""

  const cells = new Map()
  let x = 0, y = 0, vx = 0, vy = 0, cell = 0, frame = 0, time = 0
  let drag = null, dragged = false

  function add(column, row) {
    const copy = document.createElement("div")
    copy.className = "goose-infinite-grid__cell"
    copy.style.setProperty("--column", column)
    copy.style.setProperty("--row", row)
    const source = items[mod(column + row * shift, items.length)]
    copy.append(...[...source.children].map((child) => child.cloneNode(true)))
    stage.append(copy)
    return copy
  }

  function draw() {
    stage.style.translate = `${x}px ${y}px`
    if (!cell) return
    const w = root.clientWidth / 2, h = root.clientHeight / 2
    const left = Math.floor((-w - x) / cell + .5), right = Math.ceil((w - x) / cell - .5)
    const top = Math.floor((-h - y) / cell + .5), bottom = Math.ceil((h - y) / cell - .5)
    const visible = new Set()
    for (let row = top; row <= bottom; row++) {
      for (let column = left; column <= right; column++) {
        const key = `${column}:${row}`
        visible.add(key)
        if (!cells.has(key)) cells.set(key, add(column, row))
      }
    }
    for (const [key, copy] of cells) {
      if (visible.has(key)) continue
      copy.remove()
      cells.delete(key)
    }
  }

  function stop() {
    cancelAnimationFrame(frame)
    frame = vx = vy = 0
  }

  // Exponential decay: from any moment the stage still travels velocity × GLIDE.
  function tick(now) {
    const left = Math.exp(-Math.max(0, now - time) / GLIDE)
    time = now
    x += vx * GLIDE * (1 - left)
    y += vy * GLIDE * (1 - left)
    vx *= left
    vy *= left
    if (Math.hypot(vx, vy) * GLIDE < .5) stop()
    else frame = requestAnimationFrame(tick)
    draw()
  }

  function run() {
    if (calm.matches) {
      x += vx * GLIDE
      y += vy * GLIDE
      stop()
      draw()
    } else if (!frame) {
      time = performance.now()
      frame = requestAnimationFrame(tick)
    }
  }

  root.addEventListener("pointerdown", (event) => {
    if (drag || event.button) return
    stop()
    dragged = false
    drag = { id: event.pointerId, x: event.clientX, y: event.clientY, at: event.timeStamp }
  })
  root.addEventListener("pointermove", (event) => {
    if (event.pointerId !== drag?.id) return
    const dx = event.clientX - drag.x, dy = event.clientY - drag.y
    if (!dragged) {
      if (Math.hypot(dx, dy) < 4) return
      dragged = true
      root.setPointerCapture(event.pointerId)
      root.dataset.dragging = ""
    }
    const passed = Math.max(1, event.timeStamp - drag.at)
    vx = .3 * vx + .7 * dx / passed
    vy = .3 * vy + .7 * dy / passed
    x += dx
    y += dy
    drag = { id: drag.id, x: event.clientX, y: event.clientY, at: event.timeStamp }
    draw()
  })
  for (const type of ["pointerup", "pointercancel"]) {
    root.addEventListener(type, (event) => {
      if (event.pointerId !== drag?.id) return
      const held = event.timeStamp - drag.at > 80
      drag = null
      delete root.dataset.dragging
      if (!dragged) return
      if (held || calm.matches || type === "pointercancel") stop()
      // A sharp flick must not throw the grid several screens away.
      const slow = Math.min(1, 4 / (Math.hypot(vx, vy) || 1))
      vx *= slow
      vy *= slow
      run()
    })
  }
  root.addEventListener("dragstart", (event) => event.preventDefault())
  root.addEventListener("keydown", (event) => {
    if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return
    const step = { ArrowLeft: [1, 0], ArrowRight: [-1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] }[event.key]
    if (!step) return
    event.preventDefault()
    vx += step[0] * cell / GLIDE
    vy += step[1] * cell / GLIDE
    run()
  })

  new ResizeObserver(() => {
    const next = parseFloat(getComputedStyle(items[0]).width)
    if (!next) return
    if (cell) {
      x *= next / cell
      y *= next / cell
    }
    cell = next
    draw()
  }).observe(root)
}
