/** Visible cells, inclusive. Cell 0:0 starts in the centre. */
export type PanRange = { c0: number; c1: number; r0: number; r1: number }

export type InfinitePan = {
  /** Glide until the cell is in the centre. */
  moveTo: (column: number, row: number) => void
  /** Column and row under the centre, with fractions. */
  center: () => { column: number; row: number }
  destroy: () => void
}

const GLIDE = 325
const WHEEL = 90
const DRAG_START = 4
/** Pixels per millisecond. A sharp flick must not throw the grid several screens away. */
const MAX_SPEED = 4

const mod = (n: number, size: number) => ((n % size) + size) % size

/** Shift between rows that keeps copies of one item as far apart as possible. */
export function rowShift(count: number) {
  let best = 0
  let widest = 0
  for (let shift = 0; shift < count; shift++) {
    let nearest = count
    for (let row = 1; row < nearest; row++) {
      const column = mod(row * shift, count)
      nearest = Math.min(
        nearest,
        Math.hypot(Math.min(column, count - column), row),
      )
    }
    if (nearest > widest) {
      widest = nearest
      best = shift
    }
  }
  return best
}

export const itemAt = (
  column: number,
  row: number,
  count: number,
  shift: number,
) => mod(column + row * shift, count)

/** The copy of an item closest to a point of the grid. */
export function nearestCell(
  index: number,
  from: { column: number; row: number },
  count: number,
  shift: number,
) {
  const column = Math.round(from.column)
  const row = Math.round(from.row)
  let best = { column, row, distance: Number.POSITIVE_INFINITY }
  for (let r = row - count; r <= row + count; r++) {
    let step = mod(index - r * shift - column, count)
    if (step > count / 2) step -= count
    const distance = Math.hypot(step, r - row)
    if (distance < best.distance) {
      best = { column: column + step, row: r, distance }
    }
  }
  return best
}

/** Drag, wheel and arrow keys move the stage. Only a change of the visible cells calls onRange. */
export function infinitePan(
  root: HTMLElement,
  stage: HTMLElement,
  { wheel, onRange }: { wheel: boolean; onRange: (range: PanRange) => void },
): InfinitePan {
  const calm = matchMedia("(prefers-reduced-motion: reduce)")
  const events = new AbortController()
  let x = 0
  let y = 0
  let vx = 0
  let vy = 0
  let glide = GLIDE
  let cell = 0
  let width = 0
  let height = 0
  let frame = 0
  let time = 0
  let seen = ""
  let drag: { id: number; x: number; y: number; at: number } | null = null
  let dragged = false

  function draw() {
    stage.style.translate = `${x}px ${y}px`
    if (!cell || !width || !height) return
    const range = {
      c0: Math.floor((-width / 2 - x) / cell + 0.5),
      c1: Math.ceil((width / 2 - x) / cell - 0.5),
      r0: Math.floor((-height / 2 - y) / cell + 0.5),
      r1: Math.ceil((height / 2 - y) / cell - 0.5),
    }
    const key = Object.values(range).join()
    if (key === seen) return
    seen = key
    onRange(range)
  }

  function stop() {
    cancelAnimationFrame(frame)
    frame = 0
    vx = 0
    vy = 0
  }

  // Exponential decay: from any moment the stage still travels velocity × glide.
  function tick(now: number) {
    const left = Math.exp(-Math.max(0, now - time) / glide)
    time = now
    x += vx * glide * (1 - left)
    y += vy * glide * (1 - left)
    vx *= left
    vy *= left
    if (Math.hypot(vx, vy) * glide < 0.5) {
      x += vx * glide
      y += vy * glide
      stop()
    } else {
      frame = requestAnimationFrame(tick)
    }
    draw()
  }

  function run() {
    if (calm.matches) {
      x += vx * glide
      y += vy * glide
      stop()
      draw()
    } else if (!frame) {
      time = performance.now()
      frame = requestAnimationFrame(tick)
    }
  }

  /** Adds a distance to what is left of the current glide. */
  function moveBy(dx: number, dy: number, duration = GLIDE) {
    vx = (vx * glide + dx) / duration
    vy = (vy * glide + dy) / duration
    glide = duration
    run()
  }

  const on = <K extends keyof HTMLElementEventMap>(
    type: K,
    listener: (event: HTMLElementEventMap[K]) => void,
    options?: AddEventListenerOptions,
  ) =>
    root.addEventListener(type, listener, { ...options, signal: events.signal })

  on("pointerdown", (event) => {
    if (drag || event.button !== 0) return
    stop()
    dragged = false
    drag = {
      id: event.pointerId,
      x: event.clientX,
      y: event.clientY,
      at: event.timeStamp,
    }
  })
  on("pointermove", (event) => {
    if (event.pointerId !== drag?.id) return
    const dx = event.clientX - drag.x
    const dy = event.clientY - drag.y
    if (!dragged) {
      if (Math.hypot(dx, dy) < DRAG_START) return
      dragged = true
      root.setPointerCapture(event.pointerId)
      root.dataset.dragging = ""
    }
    const passed = Math.max(1, event.timeStamp - drag.at)
    vx = 0.3 * vx + (0.7 * dx) / passed
    vy = 0.3 * vy + (0.7 * dy) / passed
    x += dx
    y += dy
    drag = {
      id: drag.id,
      x: event.clientX,
      y: event.clientY,
      at: event.timeStamp,
    }
    draw()
  })
  const release = (event: PointerEvent) => {
    if (event.pointerId !== drag?.id) return
    const held = event.timeStamp - drag.at > 80
    drag = null
    delete root.dataset.dragging
    if (!dragged) return
    if (held || calm.matches || event.type === "pointercancel") stop()
    const slow = Math.min(1, MAX_SPEED / (Math.hypot(vx, vy) || 1))
    vx *= slow
    vy *= slow
    glide = GLIDE
    run()
  }
  on("pointerup", release)
  on("pointercancel", release)
  on("dragstart", (event) => event.preventDefault())
  // Letting go of the grid over a link must not open it. Enter on a link has no detail.
  on(
    "click",
    (event) => {
      if (!dragged || !event.detail) return
      dragged = false
      event.preventDefault()
      event.stopPropagation()
    },
    { capture: true },
  )
  on("keydown", (event) => {
    if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return
    const step = {
      ArrowLeft: [1, 0],
      ArrowRight: [-1, 0],
      ArrowUp: [0, 1],
      ArrowDown: [0, -1],
    }[event.key]
    if (!step) return
    event.preventDefault()
    moveBy(step[0] * cell, step[1] * cell)
  })
  if (wheel) {
    on(
      "wheel",
      (event) => {
        if (event.ctrlKey) return
        event.preventDefault()
        const unit = event.deltaMode ? 16 : 1
        // Shift turns a vertical mouse wheel sideways on systems that do not do it themselves.
        const sideways = event.shiftKey && !event.deltaX
        moveBy(
          -(sideways ? event.deltaY : event.deltaX) * unit,
          sideways ? 0 : -event.deltaY * unit,
          WHEEL,
        )
      },
      { passive: false },
    )
  }

  const resize = new ResizeObserver(() => {
    const first = stage.firstElementChild
    if (!first) return
    const next = Number.parseFloat(getComputedStyle(first).width)
    if (!next) return
    // Same cells stay in the centre when the cell size follows the container.
    if (cell) {
      x *= next / cell
      y *= next / cell
    }
    cell = next
    width = root.clientWidth
    height = root.clientHeight
    draw()
  })
  resize.observe(root)

  return {
    moveTo(column, row) {
      stop()
      moveBy(-column * cell - x, -row * cell - y)
    },
    center: () =>
      cell ? { column: -x / cell, row: -y / cell } : { column: 0, row: 0 },
    destroy() {
      cancelAnimationFrame(frame)
      resize.disconnect()
      events.abort()
    },
  }
}
