// GooseUI Copy Button: copies data-value. Clipboard API in secure contexts, a hidden textarea +
// execCommand fallback over plain http. data-copied stays for 2 s (icon morph, label swap);
// icon buttons also switch their name (aria-label → data-copied-label). The toast is the
// polite live region (live regions inside the button itself are unreliable).
async function writeText(text) {
  if (window.isSecureContext && navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(text)
      return
    } catch {
      // Permission denied or document not focused: try the legacy path
    }
  }
  const active = document.activeElement
  const textarea = document.createElement("textarea")
  textarea.value = text
  textarea.setAttribute("readonly", "")
  textarea.style.position = "fixed"
  textarea.style.opacity = "0"
  document.body.append(textarea)
  textarea.select()
  let ok = false
  try {
    ok = document.execCommand("copy")
  } finally {
    textarea.remove()
    active?.focus({ preventScroll: true })
  }
  if (!ok) throw new Error("Copy is not supported")
}

const live = document.querySelector(".goose-copy-button__live")
let liveTimer

function announce(message, failed) {
  live.textContent = message
  live.toggleAttribute("data-error", failed)
  live.setAttribute("data-open", "")
  clearTimeout(liveTimer)
  liveTimer = setTimeout(() => live.removeAttribute("data-open"), 2000)
}

for (const button of document.querySelectorAll(".goose-copy-button")) {
  const copyName = button.getAttribute("aria-label")
  const copiedName = button.dataset.copiedLabel
  let timer
  const setName = (name) => {
    if (!copyName) return
    button.setAttribute("aria-label", name)
    button.title = name
  }
  button.addEventListener("click", async () => {
    try {
      await writeText(button.dataset.value)
    } catch {
      announce("Could not copy, select the text instead", true)
      return
    }
    button.setAttribute("data-copied", "")
    setName(copiedName)
    announce(button.dataset.toast || button.querySelector(".goose-copy-button__copied-label")?.textContent || "Copied", false)
    clearTimeout(timer)
    timer = setTimeout(() => {
      button.removeAttribute("data-copied")
      setName(copyName)
    }, 2000)
  })
}
