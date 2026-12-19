// GooseUI Sheet: Save commits the form, any other close reverts it; wires command/commandfor and the
// backdrop click in browsers without Invoker Commands or closedby.
for (const root of document.querySelectorAll(".goose-sheet")) {
  const panel = root.querySelector(".goose-sheet__panel")
  const form = panel.querySelector(".goose-sheet__form")
  const status = root.querySelector(".goose-sheet__status")

  panel.addEventListener("close", () => {
    if (panel.returnValue === "save") {
      for (const input of form.querySelectorAll("input")) {
        if (input.type === "checkbox") input.defaultChecked = input.checked
        else input.defaultValue = input.value
      }
      const { name, email, digest } = form.elements
      status.textContent = `Saved: ${name.value} · ${email.value}${digest.checked ? " · weekly digest" : ""}`
    } else {
      form.reset()
    }
    panel.returnValue = ""
  })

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
