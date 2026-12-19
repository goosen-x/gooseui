// GooseUI Device Frame: hovering tilts the phone toward the pointer (--df-px/py, up to 12°),
// dragging the frame turns it (--df-dx/dy) and it eases back on release. Off with reduced
// motion. The app screen demo only confirms the saved switches.
const reduce = matchMedia("(prefers-reduced-motion: reduce)")
const finePointer = matchMedia("(hover: hover) and (pointer: fine)")

for (const frame of document.querySelectorAll(".goose-device-frame")) {
  let drag = null

  frame.addEventListener("pointermove", (event) => {
    if (reduce.matches) return
    if (drag) {
      frame.style.setProperty("--df-dy", String(drag.dy + (event.clientX - drag.x) * 0.5))
      frame.style.setProperty("--df-dx", String(Math.max(-40, Math.min(40, drag.dx - (event.clientY - drag.y) * 0.4))))
      return
    }
    if (!finePointer.matches) return
    const rect = frame.getBoundingClientRect()
    const x = (event.clientX - rect.left) / rect.width - 0.5
    const y = (event.clientY - rect.top) / rect.height - 0.5
    frame.style.setProperty("--df-py", (x * 24).toFixed(2))
    frame.style.setProperty("--df-px", (-y * 16).toFixed(2))
  })

  frame.addEventListener("pointerleave", () => {
    if (drag) return
    frame.style.setProperty("--df-px", "0")
    frame.style.setProperty("--df-py", "0")
  })

  // Only the metal shell and the bezel start a drag, so the screen stays scrollable and clickable
  frame.addEventListener("pointerdown", (event) => {
    if (reduce.matches || !event.target.closest(".goose-device-frame__shell, .goose-device-frame__bezel")) return
    frame.setPointerCapture(event.pointerId)
    drag = { x: event.clientX, y: event.clientY, dx: 0, dy: 0 }
    frame.setAttribute("data-dragging", "")
  })

  const release = () => {
    if (!drag) return
    drag = null
    frame.removeAttribute("data-dragging")
    frame.style.setProperty("--df-dx", "0")
    frame.style.setProperty("--df-dy", "0")
  }
  frame.addEventListener("pointerup", release)
  frame.addEventListener("pointercancel", release)
}

for (const save of document.querySelectorAll(".goose-device-frame-app__save")) {
  const app = save.closest(".goose-device-frame-app")
  const status = app.querySelector(".goose-device-frame-app__status")
  save.addEventListener("click", () => {
    const on = [...app.querySelectorAll(".goose-device-frame-app__switch:checked")].length
    status.textContent = `Saved: ${on} of 6 on`
  })
}
