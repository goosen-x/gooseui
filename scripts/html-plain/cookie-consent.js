// GooseUI Cookie Consent: the <dialog> form closes the banner by itself (method="dialog");
// this script stores the answer under data-storage-key, hides the banner on load when an
// answer exists, keeps tabs in sync (storage event) and reopens it after "Show again".
// The stored value: { status: accepted | declined | custom, categories, timestamp }.
const memory = new Map() // fallback when localStorage is blocked

function read(key) {
  try {
    return localStorage.getItem(key) ?? memory.get(key) ?? null
  } catch {
    return memory.get(key) ?? null
  }
}

function write(key, value) {
  memory.delete(key)
  try {
    if (value === null) localStorage.removeItem(key)
    else localStorage.setItem(key, value)
  } catch {
    if (value !== null) memory.set(key, value)
  }
}

for (const dialog of document.querySelectorAll(".goose-cookie-consent")) {
  const key = dialog.dataset.storageKey
  const card = dialog.closest(".goose-cookie-consent-demo__case")
  const code = card.querySelector(".goose-cookie-consent-demo__code")
  const reset = card.querySelector(".goose-cookie-consent-demo__reset")
  const pill = card.querySelector(".goose-cookie-consent-demo__pill")
  const hasCategories = Boolean(dialog.querySelector("[data-category]"))

  function sync() {
    let value = null
    try {
      value = JSON.parse(read(key) || "null")
    } catch {
      value = null
    }
    if (value && dialog.open) dialog.close()
    if (!value && !dialog.open) {
      const settings = dialog.querySelector(".goose-cookie-consent__settings")
      if (settings) settings.open = false
      dialog.show()
    }
    code.textContent = value
      ? JSON.stringify(hasCategories ? { status: value.status, categories: value.categories } : { status: value.status })
      : "no answer yet"
    reset.disabled = !value
    if (pill) {
      const allowed = value?.categories?.analytics === true
      pill.dataset.allowed = String(allowed)
      pill.textContent = allowed ? "allowed" : "blocked"
    }
  }

  dialog.addEventListener("submit", (event) => {
    const status = event.submitter?.value
    if (!status) return
    const categories = {}
    for (const input of dialog.querySelectorAll("[data-category]")) {
      categories[input.name] = input.hasAttribute("data-required") || status === "accepted" || (status === "custom" && input.checked)
    }
    write(key, JSON.stringify({ status, categories, timestamp: Date.now() }))
    // The banner is gone: keep keyboard users next to it
    requestAnimationFrame(() => {
      sync()
      reset.focus()
    })
  })

  reset.addEventListener("click", () => {
    write(key, null)
    sync()
  })

  window.addEventListener("storage", (event) => {
    if (event.key === key || event.key === null) sync()
  })

  sync()
}
