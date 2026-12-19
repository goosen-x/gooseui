// GooseUI Loading Overlay: the look is CSS. The script runs a fake 2 s request: it sets
// data-loading, makes the content inert and aria-busy, announces "Loading" (plus the message)
// in the status region, then announces the result and gives focus back to the trigger, which
// lost it while the content was inert.
const DURATION = 2000

for (const overlay of document.querySelectorAll(".goose-loading-overlay")) {
  const content = overlay.querySelector(".goose-loading-overlay__content")
  const status = overlay.querySelector(".goose-loading-overlay__status")
  const trigger = overlay.querySelector("[data-lo-start]")
  const form = overlay.querySelector("[data-lo-form]")

  function setLoading(loading) {
    overlay.dataset.loading = String(loading)
    content.inert = loading
    if (loading) content.setAttribute("aria-busy", "true")
    else content.removeAttribute("aria-busy")
  }

  function start() {
    if (overlay.dataset.loading === "true") return
    setLoading(true)
    const message = overlay.dataset.message
    status.textContent = message ? `Loading. ${message}` : "Loading"
    setTimeout(() => {
      setLoading(false)
      status.textContent = overlay.dataset.done ?? ""
      requestAnimationFrame(() => {
        if (document.activeElement === document.body || !document.activeElement) trigger.focus()
      })
    }, DURATION)
  }

  if (form) {
    form.addEventListener("submit", (event) => {
      event.preventDefault()
      if (form.reportValidity()) start()
    })
  } else {
    trigger.addEventListener("click", start)
  }
}
