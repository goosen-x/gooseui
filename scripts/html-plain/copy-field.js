// GooseUI Copy Field: copies data-value (not the shown text, so masked values copy in full).
// Clipboard API in secure contexts, a hidden textarea + execCommand fallback over plain http.
// The button gets data-copied for 2 s (icon morph) and its name switches to "Copied: …";
// the toast says what was copied and is the polite live region.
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

const toast = document.querySelector(".goose-copy-field__toast")
let toastTimer

function showToast(message, failed) {
  toast.textContent = message
  toast.toggleAttribute("data-error", failed)
  toast.setAttribute("data-open", "")
  clearTimeout(toastTimer)
  toastTimer = setTimeout(() => toast.removeAttribute("data-open"), 2000)
}

for (const button of document.querySelectorAll(".goose-copy-field__copy")) {
  const copyName = button.getAttribute("aria-label")
  const copiedName = copyName.replace(/^Copy/, "Copied")
  let timer
  button.addEventListener("click", async () => {
    try {
      await writeText(button.dataset.value)
    } catch {
      showToast("Could not copy, select the text instead", true)
      return
    }
    button.setAttribute("data-copied", "")
    button.setAttribute("aria-label", copiedName)
    button.title = copiedName
    showToast(button.dataset.toast || "Copied", false)
    clearTimeout(timer)
    timer = setTimeout(() => {
      button.removeAttribute("data-copied")
      button.setAttribute("aria-label", copyName)
      button.title = copyName
    }, 2000)
  })
}
