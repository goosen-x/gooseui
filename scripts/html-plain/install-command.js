// GooseUI Install Command: switching works in CSS. The script copies the visible command,
// stores the chosen manager in localStorage and keeps every block with the same
// data-storage-key (in this page and in other open tabs) on that manager.
const blocks = [...document.querySelectorAll(".goose-install-command")]

function apply(key, manager) {
  for (const block of blocks) {
    if (block.dataset.storageKey !== key) continue
    const radio = block.querySelector(`.goose-install-command__radio[value="${manager}"]`)
    if (radio && !radio.checked) radio.checked = true
  }
}

for (const block of blocks) {
  const key = block.dataset.storageKey
  const copy = block.querySelector(".goose-install-command__copy")
  const status = block.querySelector(".goose-install-command__status")
  let timer = 0

  block.addEventListener("change", (event) => {
    if (!event.target.matches(".goose-install-command__radio")) return
    const manager = event.target.value
    apply(key, manager)
    try {
      localStorage.setItem(key, manager)
    } catch {
      // storage blocked: the blocks on this page still follow each other
    }
  })

  copy.addEventListener("click", async () => {
    const manager = block.querySelector(".goose-install-command__radio:checked").value
    const text = block.querySelector(`[data-pm="${manager}"]`).textContent
    try {
      await navigator.clipboard.writeText(text)
      copy.setAttribute("data-copied", "")
      copy.setAttribute("aria-label", "Copied")
      status.textContent = "Command copied"
    } catch {
      status.textContent = "Could not copy. Select the command and copy it manually"
    }
    clearTimeout(timer)
    timer = setTimeout(() => {
      copy.removeAttribute("data-copied")
      copy.setAttribute("aria-label", "Copy command")
      status.textContent = ""
    }, 2000)
  })
}

const keys = new Set(blocks.map((block) => block.dataset.storageKey))
for (const key of keys) {
  try {
    const saved = localStorage.getItem(key)
    if (saved) apply(key, saved)
  } catch {
    // ignore
  }
}

window.addEventListener("storage", (event) => {
  if (event.key && keys.has(event.key) && event.newValue) apply(event.key, event.newValue)
})
