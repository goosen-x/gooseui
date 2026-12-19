// GooseUI Toast: creates toasts from the template, stacks and measures them, pauses the timers while
// the stack is hovered or focused, closes the newest on Escape, and runs the promise and Undo demos.
for (const root of document.querySelectorAll(".goose-toast")) {
  const region = root.querySelector(".goose-toast__region")
  const list = root.querySelector(".goose-toast__list")
  const template = root.querySelector("template")
  const GAP = 14
  const MAX = 5
  const VISIBLE = 3
  let toasts = [] // newest first
  let hovered = false
  let focused = false

  if (region.showPopover) region.showPopover()

  const paused = () => hovered || focused

  const layout = () => {
    let offset = 0
    toasts.forEach((toast, i) => {
      toast.el.style.setProperty("--i", String(i))
      toast.el.style.setProperty("--o", `${offset}px`)
      toast.el.toggleAttribute("data-front", i === 0)
      toast.el.toggleAttribute("data-hidden", i >= VISIBLE && !region.hasAttribute("data-expanded"))
      offset += toast.height + GAP
    })
    list.style.setProperty("--front-height", toasts[0] ? `${toasts[0].height}px` : "auto")
  }

  const setExpanded = () => {
    const expanded = paused() && toasts.length > 1
    region.toggleAttribute("data-expanded", expanded)
    region.toggleAttribute("data-paused", paused())
    for (const toast of toasts) paused() ? stopTimer(toast) : startTimer(toast)
    layout()
  }

  const stopTimer = (toast) => {
    if (!toast.timer) return
    clearTimeout(toast.timer)
    toast.timer = 0
    toast.remaining -= performance.now() - toast.started
  }

  const startTimer = (toast) => {
    if (toast.timer || !Number.isFinite(toast.remaining)) return
    toast.started = performance.now()
    toast.timer = setTimeout(() => dismiss(toast), Math.max(0, toast.remaining))
  }

  const dismiss = (toast) => {
    if (!toasts.includes(toast)) return
    clearTimeout(toast.timer)
    const hadFocus = toast.el.contains(document.activeElement)
    toasts = toasts.filter((t) => t !== toast)
    toast.el.setAttribute("data-removed", "")
    setTimeout(() => toast.el.remove(), 300)
    if (hadFocus) (toasts[0]?.el.querySelector(".goose-toast__close") ?? region).focus()
    if (!toasts.length) { hovered = false; focused = false }
    setExpanded()
  }

  const update = (toast, { type, title, description = "", duration = 4000 }) => {
    const el = toast.el
    el.dataset.type = type
    el.querySelector(".goose-toast__title").textContent = title
    el.querySelector(".goose-toast__description").textContent = description
    clearTimeout(toast.timer)
    toast.timer = 0
    toast.remaining = type === "loading" ? Infinity : duration
    el.toggleAttribute("data-timed", Number.isFinite(toast.remaining))
    el.style.setProperty("--duration", `${duration}ms`)
    const bar = el.querySelector(".goose-toast__bar")
    bar.replaceWith(bar.cloneNode()) // restarts the timer animation
    // Measure the natural height: only toasts behind the front one are squeezed
    const front = el.hasAttribute("data-front")
    el.setAttribute("data-front", "")
    toast.height = el.offsetHeight
    el.toggleAttribute("data-front", front)
    if (!paused()) startTimer(toast)
    layout()
  }

  const add = (options, action) => {
    const el = template.content.firstElementChild.cloneNode(true)
    const toast = { el, timer: 0, remaining: 0, started: 0, height: 0 }
    const button = el.querySelector(".goose-toast__action")
    if (action) button.addEventListener("click", () => action(toast))
    else button.remove()
    el.querySelector(".goose-toast__close").addEventListener("click", () => dismiss(toast))
    list.append(el)
    toasts.unshift(toast)
    while (toasts.length > MAX) dismiss(toasts[toasts.length - 1])
    update(toast, options)
    return toast
  }

  root.querySelector(".goose-toast__triggers").addEventListener("click", (event) => {
    const trigger = event.target.closest(".goose-toast__trigger")
    if (!trigger) return
    const { toast: kind, title, description } = trigger.dataset
    if (kind === "promise") {
      const toast = add({ type: "loading", title })
      setTimeout(() => update(toast, { type: "success", title: "Draft saved", description: "All changes are stored." }), 1600)
    } else if (kind === "action") {
      add({ type: "default", title, description, duration: 6000 }, (toast) => {
        dismiss(toast)
        add({ type: "info", title: "Message recalled" })
      })
    } else {
      add({ type: kind, title })
    }
  })

  region.addEventListener("pointerenter", () => { hovered = true; setExpanded() })
  region.addEventListener("pointerleave", () => { hovered = false; setExpanded() })
  region.addEventListener("focusin", () => { focused = true; setExpanded() })
  region.addEventListener("focusout", (event) => {
    if (region.contains(event.relatedTarget)) return
    focused = false
    setExpanded()
  })
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && toasts.length) dismiss(toasts[0])
  })
}
