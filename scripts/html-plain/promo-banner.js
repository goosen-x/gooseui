// GooseUI Promo Banner: closing already works through form method="dialog". The script reopens
// the banner from the demo button, keeps a dismissal in localStorage when "Remember dismissal"
// is on (a remembered banner stays closed on the next visit) and closes it after the CTA.
const STORAGE_KEY = "goose-promo-banner-dismissed"

const storage = {
  get() {
    try {
      return localStorage.getItem(STORAGE_KEY) === "true"
    } catch {
      return false
    }
  },
  set(value) {
    try {
      if (value) localStorage.setItem(STORAGE_KEY, "true")
      else localStorage.removeItem(STORAGE_KEY)
    } catch {
      // storage can be blocked; the banner still works for this visit
    }
  },
}

for (const demo of document.querySelectorAll(".goose-promo-banner-demo")) {
  const banner = demo.querySelector(".goose-promo-banner")
  const remember = demo.querySelector("[data-promo-remember]")
  const show = demo.querySelector("[data-promo-show]")

  if (storage.get()) {
    banner.removeAttribute("open")
    remember.checked = true
  }

  let reopening = false

  banner.addEventListener("close", () => {
    if (reopening) {
      reopening = false
      return
    }
    if (remember.checked) storage.set(true)
    if (banner.contains(document.activeElement) || document.activeElement === document.body) show.focus()
  })

  remember.addEventListener("change", () => {
    if (!remember.checked) storage.set(false)
  })

  show.addEventListener("click", () => {
    storage.set(false)
    if (banner.open) {
      reopening = true
      banner.close()
    }
    // Next frame, so the entry transition replays when the banner was already open
    requestAnimationFrame(() => banner.show())
  })

  banner.querySelector("[data-promo-cta]").addEventListener("click", (event) => {
    event.preventDefault()
    banner.close("cta")
  })
}
