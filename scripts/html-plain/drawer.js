// GooseUI Drawer: swipe down on the handle or header to close, Submit saves the goal (other closes
// revert it), and fallbacks for command/commandfor and closedby="any" in older browsers.
for (const root of document.querySelectorAll(".goose-drawer")) {
  const panel = root.querySelector(".goose-drawer__panel")
  const form = panel.querySelector(".goose-drawer__form")
  const input = form.elements.goal
  const goal = root.querySelector(".goose-drawer__goal")

  panel.addEventListener("close", () => {
    if (panel.returnValue === "save") {
      input.defaultValue = input.value
      goal.value = input.value
    } else {
      form.reset()
    }
    panel.returnValue = ""
  })

  // Swipe down: follow the pointer, then close past 100 px or on a quick flick, else snap back.
  let startY = 0
  let lastY = 0
  let lastTime = 0
  let velocity = 0
  let dragging = false
  panel.addEventListener("pointerdown", (event) => {
    if (event.button !== 0 || !event.target.closest("[data-drag]")) return
    if (event.target.closest("a, button, input, select, textarea")) return
    dragging = true
    startY = lastY = event.clientY
    lastTime = event.timeStamp
    velocity = 0
    panel.setAttribute("data-dragging", "")
    event.target.setPointerCapture(event.pointerId)
  })
  panel.addEventListener("pointermove", (event) => {
    if (!dragging) return
    const dt = event.timeStamp - lastTime
    if (dt > 0) velocity = (event.clientY - lastY) / dt
    lastY = event.clientY
    lastTime = event.timeStamp
    panel.style.setProperty("--drag", `${Math.max(0, event.clientY - startY)}px`)
  })
  const end = (event) => {
    if (!dragging) return
    dragging = false
    const close = event.type === "pointerup" && (event.clientY - startY > 100 || velocity > 0.5)
    // The CSS transition takes over from the current offset: back to 0 or down off the screen.
    panel.removeAttribute("data-dragging")
    panel.style.removeProperty("--drag")
    if (close) panel.close()
  }
  panel.addEventListener("pointerup", end)
  panel.addEventListener("pointercancel", end)

  if (!("command" in HTMLButtonElement.prototype)) {
    root.addEventListener("click", (event) => {
      const button = event.target.closest("button[commandfor]")
      if (!button || button.getAttribute("commandfor") !== panel.id) return
      const command = button.getAttribute("command")
      if (command === "show-modal" && !panel.open) panel.showModal()
      if (command === "close" && panel.open) panel.close(button.value)
    })
  }

  if (!("closedBy" in HTMLDialogElement.prototype)) {
    panel.addEventListener("click", (event) => {
      if (event.target !== panel) return
      const box = panel.getBoundingClientRect()
      const inside = event.clientX >= box.left && event.clientX <= box.right && event.clientY >= box.top && event.clientY <= box.bottom
      if (!inside) panel.close()
    })
  }
}
