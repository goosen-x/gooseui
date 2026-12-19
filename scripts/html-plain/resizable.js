// GooseUI Resizable: drag a separator or use the arrow keys (Shift for bigger steps), Home/End to
// jump to the limits and Enter to restore the start size. Sizes are percentages in --size;
// min/max (data-min, data-max) hold for the mouse and the keyboard alike.
for (const handle of document.querySelectorAll(".goose-resizable__handle")) {
  const group = handle.parentElement
  const vertical = group.dataset.direction === "vertical"
  const before = handle.previousElementSibling
  const after = handle.nextElementSibling
  const min = Number(before.dataset.min ?? 0)
  const max = Number(before.dataset.max ?? 100)
  const size = (panel) => Number(panel.style.getPropertyValue("--size"))
  const total = size(before) + size(after)
  const initial = size(before)

  const set = (value) => {
    const next = Math.min(max, Math.max(min, Math.min(total, value)))
    before.style.setProperty("--size", next.toFixed(2))
    after.style.setProperty("--size", (total - next).toFixed(2))
    handle.setAttribute("aria-valuenow", String(Math.round(next)))
  }

  handle.addEventListener("pointerdown", (event) => {
    if (event.button !== 0) return
    event.preventDefault()
    handle.setPointerCapture(event.pointerId)
    handle.focus()
    handle.setAttribute("data-dragging", "")
    group.setAttribute("data-resizing", "")
  })

  handle.addEventListener("pointermove", (event) => {
    if (!handle.hasAttribute("data-dragging")) return
    const a = before.getBoundingClientRect()
    const b = after.getBoundingClientRect()
    const rtl = getComputedStyle(group).direction === "rtl"
    let share
    if (vertical) share = (event.clientY - a.top) / (b.bottom - a.top)
    else if (rtl) share = (a.right - event.clientX) / (a.right - b.left)
    else share = (event.clientX - a.left) / (b.right - a.left)
    set(share * total)
  })

  const stop = () => {
    handle.removeAttribute("data-dragging")
    group.removeAttribute("data-resizing")
  }
  handle.addEventListener("pointerup", stop)
  handle.addEventListener("pointercancel", stop)

  handle.addEventListener("keydown", (event) => {
    const step = event.shiftKey ? 10 : 2
    const rtl = !vertical && getComputedStyle(group).direction === "rtl"
    const grow = vertical ? "ArrowDown" : rtl ? "ArrowLeft" : "ArrowRight"
    const shrink = vertical ? "ArrowUp" : rtl ? "ArrowRight" : "ArrowLeft"
    if (event.key === grow) set(size(before) + step)
    else if (event.key === shrink) set(size(before) - step)
    else if (event.key === "Home") set(min)
    else if (event.key === "End") set(max)
    else if (event.key === "Enter") set(initial)
    else return
    event.preventDefault()
  })
}
