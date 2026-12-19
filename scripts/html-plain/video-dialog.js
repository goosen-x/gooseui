// GooseUI Video Dialog: plays the video when the dialog opens and stops it on close; wires
// command/commandfor and the backdrop click in browsers without Invoker Commands or closedby.
for (const root of document.querySelectorAll(".goose-video-dialog")) {
  const dialog = root.querySelector(".goose-video-dialog__dialog")
  const video = dialog.querySelector(".goose-video-dialog__video")

  const play = () => {
    video.focus({ preventScroll: true })
    video.play().catch(() => {})
  }

  dialog.addEventListener("close", () => {
    video.pause()
    video.currentTime = 0
  })

  if ("command" in HTMLButtonElement.prototype) {
    dialog.addEventListener("command", (event) => {
      if (event.command === "show-modal") requestAnimationFrame(play)
    })
  } else {
    root.addEventListener("click", (event) => {
      const button = event.target.closest("button[commandfor]")
      if (!button || button.getAttribute("commandfor") !== dialog.id) return
      const command = button.getAttribute("command")
      if (command === "show-modal" && !dialog.open) {
        dialog.showModal()
        play()
      }
      if (command === "close" && dialog.open) dialog.close()
    })
  }

  if (!("closedBy" in HTMLDialogElement.prototype)) {
    dialog.addEventListener("click", (event) => {
      if (event.target === dialog) dialog.close()
    })
  }
}
