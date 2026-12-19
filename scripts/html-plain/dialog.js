// GooseUI Dialog: keeps the saved profile (Save commits, Cancel/Escape/backdrop revert) and wires
// command/commandfor and the backdrop click in browsers without Invoker Commands or closedby.
for (const root of document.querySelectorAll(".goose-dialog")) {
  const dialog = root.querySelector(".goose-dialog__content")
  const form = dialog.querySelector(".goose-dialog__form")
  const status = root.querySelector(".goose-dialog__status")

  dialog.addEventListener("close", () => {
    if (dialog.returnValue === "save") {
      for (const input of form.elements) if (input.localName === "input") input.defaultValue = input.value
      status.textContent = `Saved: ${form.elements.name.value} (@${form.elements.username.value})`
    } else {
      form.reset()
    }
    dialog.returnValue = ""
  })

  if (!("command" in HTMLButtonElement.prototype)) {
    root.addEventListener("click", (event) => {
      const button = event.target.closest("button[commandfor]")
      if (!button || button.getAttribute("commandfor") !== dialog.id) return
      const command = button.getAttribute("command")
      if (command === "show-modal" && !dialog.open) dialog.showModal()
      if (command === "close" && dialog.open) dialog.close(button.value)
    })
  }

  if (!("closedBy" in HTMLDialogElement.prototype)) {
    dialog.addEventListener("click", (event) => {
      if (event.target !== dialog) return
      const box = dialog.getBoundingClientRect()
      const inside = event.clientX >= box.left && event.clientX <= box.right && event.clientY >= box.top && event.clientY <= box.bottom
      if (!inside) dialog.close()
    })
  }
}
