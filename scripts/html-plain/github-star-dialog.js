// GooseUI GitHub Star Dialog: ticks the star counter on open, throws star confetti and thanks the
// visitor after the GitHub click, and wires command/commandfor and closedby where they are missing.
for (const root of document.querySelectorAll(".goose-github-star-dialog")) {
  const dialog = root.querySelector(".goose-github-star-dialog__dialog")
  const number = dialog.querySelector(".goose-github-star-dialog__number")
  const title = dialog.querySelector(".goose-github-star-dialog__title")
  const cta = dialog.querySelector(".goose-github-star-dialog__cta")
  const burst = dialog.querySelector(".goose-github-star-dialog__burst")
  const stars = Number(dialog.dataset.stars)
  const format = (n) => n.toLocaleString("en-US")
  const reduced = () => matchMedia("(prefers-reduced-motion: reduce)").matches
  const initialTitle = title.textContent
  let frame = 0
  let closeTimer = 0

  const tick = () => {
    cancelAnimationFrame(frame)
    if (reduced()) {
      number.textContent = format(stars)
      return
    }
    const from = Math.max(0, stars - 25)
    const start = performance.now() + 150
    const step = (now) => {
      const t = Math.min(1, Math.max(0, (now - start) / 1200))
      number.textContent = format(Math.round(from + (stars - from) * (1 - (1 - t) ** 3)))
      if (t < 1) frame = requestAnimationFrame(step)
    }
    number.textContent = format(from)
    frame = requestAnimationFrame(step)
  }

  const throwConfetti = () => {
    burst.replaceChildren()
    const colors = ["var(--chart-4)", "var(--chart-5)", "var(--primary)", "white"]
    for (let i = 0; i < 18; i++) {
      const angle = (i / 18) * Math.PI * 2 + (i % 2 ? 0.2 : 0)
      const distance = 4.4 + ((i * 37) % 60) / 16
      const bit = document.createElementNS("http://www.w3.org/2000/svg", "svg")
      bit.setAttribute("viewBox", "0 0 24 24")
      bit.setAttribute("class", "goose-github-star-dialog__bit")
      bit.style.setProperty("--dx", `${(Math.cos(angle) * distance * 1.3).toFixed(2)}rem`)
      bit.style.setProperty("--dy", `${(Math.sin(angle) * distance - 1.9).toFixed(2)}rem`)
      bit.style.setProperty("--r", `${(i % 2 ? 1 : -1) * (120 + i * 20)}deg`)
      bit.style.setProperty("--size", `${(10 + ((i * 7) % 10)) / 16}rem`)
      bit.style.setProperty("--color", colors[i % colors.length])
      bit.innerHTML = '<path d="M12 2.3l2.9 6 6.6.9-4.8 4.7 1.1 6.6L12 17.4l-5.9 3.1 1.1-6.6-4.7-4.7 6.5-.9z"/>'
      burst.append(bit)
    }
  }

  // The link opens GitHub in a new tab; the dialog celebrates and closes itself.
  cta.addEventListener("click", () => {
    title.textContent = title.dataset.thanks
    number.textContent = format(stars + 1)
    clearTimeout(closeTimer)
    if (reduced()) {
      dialog.close()
      return
    }
    throwConfetti()
    closeTimer = setTimeout(() => dialog.close(), 1100)
  })

  dialog.addEventListener("close", () => {
    cancelAnimationFrame(frame)
    clearTimeout(closeTimer)
    setTimeout(() => {
      title.textContent = initialTitle
      burst.replaceChildren()
    }, 250)
  })

  const open = () => {
    if (dialog.open) return
    dialog.showModal()
    tick()
  }

  if ("command" in HTMLButtonElement.prototype) {
    dialog.addEventListener("command", (event) => {
      if (event.command === "show-modal") requestAnimationFrame(tick)
    })
  } else {
    root.addEventListener("click", (event) => {
      const button = event.target.closest("button[commandfor]")
      if (button && button.getAttribute("commandfor") === dialog.id) open()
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
