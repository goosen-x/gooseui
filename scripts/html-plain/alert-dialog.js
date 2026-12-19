// GooseUI Alert Dialog: reports the choice (dialog.returnValue) and wires command/commandfor in browsers without Invoker Commands.
for (const root of document.querySelectorAll(".goose-alert-dialog")) {
  const dialog = root.querySelector(".goose-alert-dialog__content")
  const status = root.querySelector(".goose-alert-dialog__status")

  dialog.addEventListener("close", () => {
    status.textContent = dialog.returnValue === "confirm"
      ? "Account deleted. We have emailed you a copy of your data."
      : "Nothing changed: your account is still active."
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
}
