// GooseUI Image Viewer: zoom (wheel at the cursor, pinch, buttons, + / -), pan (drag, arrows,
// Shift for bigger steps), rotate (R / Shift+R), fit (0), double click or double tap toggles 2x.
// The pan is clamped so the image never leaves the viewport. The dialog opens with
// command="show-modal"; the script adds a fallback and focuses the viewer on open.
const PAN_STEP = 48
const clamp = (value, min, max) => Math.min(max, Math.max(min, value))
const distance = (a, b) => Math.hypot(a.x - b.x, a.y - b.y)

function createViewer(root) {
  const viewport = root.querySelector(".goose-image-viewer__viewport")
  const image = root.querySelector(".goose-image-viewer__image")
  const error = root.querySelector(".goose-image-viewer__error")
  const zoomOut = root.querySelector('[data-action="zoom-out"]')
  const zoomIn = root.querySelector('[data-action="zoom-in"]')
  const zoomOutput = root.querySelector(".goose-image-viewer__zoom")
  const minZoom = Number(root.dataset.minZoom ?? 0.5)
  const maxZoom = Number(root.dataset.maxZoom ?? 4)
  const zoomStep = Number(root.dataset.zoomStep ?? 0.25)
  const initial = { scale: 1, x: 0, y: 0, rotation: 0 }
  let view = { ...initial }
  let natural = null
  let box = { w: 0, h: 0 }
  const pointers = new Map()
  let gesture = null
  let lastTap = null
  let lastPointerType = "mouse"
  let dragging = false

  function getFit(rotation) {
    if (!natural || !box.w || !box.h) return { fit: 0, w: 0, h: 0 }
    const sideways = Math.abs(rotation / 90) % 2 === 1
    const rw = sideways ? natural.h : natural.w
    const rh = sideways ? natural.w : natural.h
    const fit = Math.min(box.w / rw, box.h / rh)
    return { fit, w: rw * fit, h: rh * fit }
  }

  function clampView(next) {
    const scale = clamp(next.scale, minZoom, maxZoom)
    const { w, h } = getFit(next.rotation)
    const limX = Math.max(0, (w * scale - box.w) / 2)
    const limY = Math.max(0, (h * scale - box.h) / 2)
    return { ...next, scale, x: clamp(next.x, -limX, limX), y: clamp(next.y, -limY, limY) }
  }

  function zoomAround(current, nextScale, at = { x: 0, y: 0 }) {
    const scale = clamp(nextScale, minZoom, maxZoom)
    const k = scale / current.scale
    return clampView({ ...current, scale, x: at.x - k * (at.x - current.x), y: at.y - k * (at.y - current.y) })
  }

  function render() {
    const fitted = getFit(view.rotation)
    const ready = natural && fitted.fit > 0
    image.toggleAttribute("data-ready", Boolean(ready))
    if (ready) {
      image.style.inlineSize = `${natural.w}px`
      image.style.blockSize = `${natural.h}px`
      image.style.transform = `translate(-50%, -50%) translate(${view.x}px, ${view.y}px) rotate(${view.rotation}deg) scale(${fitted.fit * view.scale})`
    }
    const pannable = fitted.w * view.scale > box.w + 1 || fitted.h * view.scale > box.h + 1
    viewport.dataset.cursor = dragging ? "grabbing" : pannable ? "grab" : "zoom"
    zoomOutput.value = `${Math.round(view.scale * 100)}%`
    zoomOut.disabled = view.scale <= minZoom + 1e-6
    zoomIn.disabled = view.scale >= maxZoom - 1e-6
  }

  function set(next, smooth) {
    image.toggleAttribute("data-smooth", smooth)
    view = next
    render()
  }

  const act = (update) => set(update(view), true)
  const snapUp = (s) => (Math.floor(s / zoomStep + 1e-6) + 1) * zoomStep
  const snapDown = (s) => (Math.ceil(s / zoomStep - 1e-6) - 1) * zoomStep
  const actions = {
    "zoom-in": () => act((v) => zoomAround(v, snapUp(v.scale))),
    "zoom-out": () => act((v) => zoomAround(v, snapDown(v.scale))),
    fit: () => act((v) => clampView({ ...v, scale: 1, x: 0, y: 0 })),
    reset: () => act(() => clampView(initial)),
    rotate: (dir = 1) =>
      act((v) => clampView({ ...v, rotation: v.rotation + 90 * dir, x: dir === 1 ? -v.y : v.y, y: dir === 1 ? v.x : -v.x })),
  }
  const pan = (dx, dy) => act((v) => clampView({ ...v, x: v.x + dx, y: v.y + dy }))
  const toggleZoom = (at) =>
    act((v) => (v.scale > 1.01 ? clampView({ ...v, scale: 1, x: 0, y: 0 }) : zoomAround(v, Math.min(2, maxZoom), at)))

  function toLocal(clientX, clientY) {
    const rect = viewport.getBoundingClientRect()
    return { x: clientX - rect.left - rect.width / 2, y: clientY - rect.top - rect.height / 2 }
  }

  function startGesture() {
    const points = [...pointers.values()]
    if (points.length >= 2) {
      gesture = {
        kind: "pinch",
        dist: distance(points[0], points[1]) || 1,
        mid: { x: (points[0].x + points[1].x) / 2, y: (points[0].y + points[1].y) / 2 },
        origin: view,
      }
    } else if (points.length === 1) {
      gesture = { kind: "pan", start: points[0], origin: view, moved: false }
    } else gesture = null
  }

  function onLoad() {
    natural = { w: image.naturalWidth || 1, h: image.naturalHeight || 1 }
    view = clampView(view)
    render()
  }

  if (image.complete && image.naturalWidth) onLoad()
  image.addEventListener("load", onLoad)
  image.addEventListener("error", () => {
    error.hidden = false
    image.hidden = true
  })

  new ResizeObserver(([entry]) => {
    box = { w: entry.contentRect.width, h: entry.contentRect.height }
    view = clampView(view)
    render()
  }).observe(viewport)

  viewport.addEventListener(
    "wheel",
    (event) => {
      event.preventDefault()
      const delta = event.deltaMode === 1 ? event.deltaY * 16 : event.deltaY
      const factor = Math.exp(-delta * (event.ctrlKey ? 0.01 : 0.0015))
      set(zoomAround(view, view.scale * factor, toLocal(event.clientX, event.clientY)), false)
    },
    { passive: false },
  )

  viewport.addEventListener("pointerdown", (event) => {
    lastPointerType = event.pointerType
    if (event.pointerType === "mouse" && event.button !== 0) return
    viewport.setPointerCapture(event.pointerId)
    pointers.set(event.pointerId, toLocal(event.clientX, event.clientY))
    image.removeAttribute("data-smooth")
    startGesture()
  })

  viewport.addEventListener("pointermove", (event) => {
    if (!pointers.has(event.pointerId)) return
    const point = toLocal(event.clientX, event.clientY)
    pointers.set(event.pointerId, point)
    if (!gesture) return
    if (gesture.kind === "pan") {
      const dx = point.x - gesture.start.x
      const dy = point.y - gesture.start.y
      if (!gesture.moved && Math.hypot(dx, dy) < 3) return
      gesture.moved = true
      dragging = true
      set(clampView({ ...gesture.origin, x: gesture.origin.x + dx, y: gesture.origin.y + dy }), false)
      return
    }
    const points = [...pointers.values()]
    if (points.length < 2) return
    const mid = { x: (points[0].x + points[1].x) / 2, y: (points[0].y + points[1].y) / 2 }
    const origin = gesture.origin
    const scale = clamp((origin.scale * distance(points[0], points[1])) / gesture.dist, minZoom, maxZoom)
    const k = scale / origin.scale
    set(clampView({ ...origin, scale, x: mid.x - k * (gesture.mid.x - origin.x), y: mid.y - k * (gesture.mid.y - origin.y) }), false)
  })

  const end = (event) => {
    if (!pointers.has(event.pointerId)) return
    const point = toLocal(event.clientX, event.clientY)
    pointers.delete(event.pointerId)
    if (event.type === "pointerup" && event.pointerType === "touch" && gesture?.kind === "pan" && !gesture.moved && !pointers.size) {
      if (lastTap && event.timeStamp - lastTap.t < 300 && distance(lastTap.p, point) < 30) {
        lastTap = null
        toggleZoom(point)
      } else lastTap = { t: event.timeStamp, p: point }
    }
    if (!pointers.size) {
      dragging = false
      render()
    }
    startGesture()
  }
  viewport.addEventListener("pointerup", end)
  viewport.addEventListener("pointercancel", end)

  viewport.addEventListener("dblclick", (event) => {
    if (lastPointerType !== "touch") toggleZoom(toLocal(event.clientX, event.clientY))
  })

  root.addEventListener("keydown", (event) => {
    if (event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey) return
    const step = event.shiftKey ? PAN_STEP * 3 : PAN_STEP
    const keys = {
      "+": actions["zoom-in"],
      "=": actions["zoom-in"],
      "-": actions["zoom-out"],
      _: actions["zoom-out"],
      0: actions.fit,
      r: () => actions.rotate(1),
      R: () => actions.rotate(-1),
      ArrowLeft: () => pan(step, 0),
      ArrowRight: () => pan(-step, 0),
      ArrowUp: () => pan(0, step),
      ArrowDown: () => pan(0, -step),
    }
    const run = keys[event.key]
    if (!run) return
    if (event.key.startsWith("Arrow") && event.target !== viewport) return
    event.preventDefault()
    run()
  })

  root.querySelector(".goose-image-viewer__toolbar").addEventListener("click", (event) => {
    const button = event.target.closest("[data-action]")
    if (button) actions[button.dataset.action]()
  })

  render()
}

for (const root of document.querySelectorAll(".goose-image-viewer")) createViewer(root)

// Dialog: fallback for browsers without invoker commands, focus the viewer on open
for (const trigger of document.querySelectorAll(".goose-image-viewer-demo__trigger")) {
  const dialog = document.getElementById(trigger.getAttribute("commandfor"))
  const focusViewer = () => requestAnimationFrame(() => dialog.querySelector(".goose-image-viewer__viewport").focus())
  trigger.addEventListener("click", (event) => {
    if (!("command" in HTMLButtonElement.prototype)) {
      event.preventDefault()
      dialog.showModal()
    }
    focusViewer()
  })
  if (!("command" in HTMLButtonElement.prototype)) {
    for (const close of dialog.querySelectorAll('[command="close"]')) close.addEventListener("click", () => dialog.close())
  }
}
