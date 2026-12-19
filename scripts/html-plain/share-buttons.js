// GooseUI Share Buttons: copies the link (Clipboard API with a selection fallback) and reveals the
// system share sheet button only in browsers that have navigator.share.
for (const root of document.querySelectorAll(".goose-share-buttons")) {
  const { url, title } = root.dataset
  const status = root.querySelector(".goose-share-buttons__status")
  const copy = root.querySelector('[data-action="copy"]')
  const label = copy.querySelector(".goose-share-buttons__copy-label")
  const nativeItem = root.querySelector("[data-native-share]")
  let timer = 0

  const fallbackCopy = () => {
    const field = document.createElement("textarea")
    field.value = url
    field.setAttribute("readonly", "")
    field.style.setProperty("position", "fixed")
    field.style.setProperty("opacity", "0")
    document.body.append(field)
    field.select()
    const ok = document.execCommand("copy")
    field.remove()
    return ok
  }

  copy.addEventListener("click", async () => {
    let ok = false
    try {
      await navigator.clipboard.writeText(url)
      ok = true
    } catch {
      ok = fallbackCopy()
    }
    status.textContent = ok ? "Link copied" : `Copy failed, the link is ${url}`
    if (!ok) return
    copy.setAttribute("data-copied", "")
    label.textContent = "Copied"
    clearTimeout(timer)
    timer = setTimeout(() => {
      copy.removeAttribute("data-copied")
      label.textContent = "Copy link"
    }, 2000)
  })

  if (navigator.share) {
    nativeItem.hidden = false
    root.querySelector('[data-action="share"]').addEventListener("click", async () => {
      try {
        await navigator.share({ title, url })
        status.textContent = "Shared"
      } catch (error) {
        if (error.name !== "AbortError") status.textContent = "Sharing is not available here"
      }
    })
  }
}
