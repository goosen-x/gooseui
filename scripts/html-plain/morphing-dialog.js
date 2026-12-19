// GooseUI Morphing Dialog: the dialog opens and closes natively (command="show-modal" /
// command="close", closedby="any"). The script takes over those clicks to wrap them in a view
// transition that morphs the card into the dialog and back, and opens the dialog itself where
// invoker commands are missing. Reduced motion or no View Transitions: plain open/close.
const reducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches

function morph(from, to, update) {
  if (!document.startViewTransition || reducedMotion()) {
    update()
    return
  }
  const dialog = from instanceof HTMLDialogElement ? from : to
  // A morph is already running (a backdrop click and closedby can fire together)
  if ("vt" in dialog.dataset) return
  dialog.dataset.vt = ""
  const name = `goose-morph-${dialog.id}`
  from.style.viewTransitionName = name
  const transition = document.startViewTransition(() => {
    from.style.viewTransitionName = ""
    update()
    to.style.viewTransitionName = name
  })
  transition.ready.catch(() => {})
  transition.finished.finally(() => {
    to.style.viewTransitionName = ""
    delete dialog.dataset.vt
  })
}

for (const dialog of document.querySelectorAll(".goose-morphing-dialog")) {
  const trigger = document.querySelector(`.goose-morphing-dialog__trigger[commandfor="${dialog.id}"]`)

  const open = () => {
    if (dialog.open) return
    morph(trigger, dialog, () => {
      trigger.setAttribute("data-expanded", "")
      dialog.showModal()
    })
  }

  const close = () => {
    if (!dialog.open) return
    morph(dialog, trigger, () => {
      trigger.removeAttribute("data-expanded")
      dialog.close()
    })
  }

  trigger.addEventListener("click", (event) => {
    event.preventDefault()
    open()
  })

  for (const button of dialog.querySelectorAll('[command="close"]')) {
    button.addEventListener("click", (event) => {
      event.preventDefault()
      close()
    })
  }

  // Esc and light dismiss: cancel the native close and morph instead
  dialog.addEventListener("cancel", (event) => {
    event.preventDefault()
    close()
  })

  // Backdrop click where closedby is not supported
  dialog.addEventListener("click", (event) => {
    if (event.target === dialog) close()
  })

  // Closed some other way: show the card again and give it focus back
  dialog.addEventListener("close", () => {
    trigger.removeAttribute("data-expanded")
    trigger.focus()
  })
}
