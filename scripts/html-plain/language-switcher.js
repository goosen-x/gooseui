// GooseUI Language Switcher: plain clicks switch the language in place (links still work in a new tab),
// arrow keys / Home / End / typeahead move through the menu, aria-expanded and aria-current stay in sync.
for (const root of document.querySelectorAll(".goose-language-switcher")) {
  const trigger = root.querySelector(".goose-language-switcher__trigger")
  const menu = root.querySelector(".goose-language-switcher__menu")
  const code = root.querySelector(".goose-language-switcher__code")
  const greeting = root.querySelector(".goose-language-switcher__greeting")
  const items = [...menu.querySelectorAll(".goose-language-switcher__item")]
  const greetings = { en: "Welcome to GooseUI", de: "Willkommen bei GooseUI", fr: "Bienvenue sur GooseUI", es: "Bienvenido a GooseUI", it: "Benvenuto su GooseUI" }
  let keyboard = false

  const current = () => items.find((item) => item.getAttribute("aria-current") === "true") ?? items[0]
  const place = () => {
    if (CSS.supports("anchor-name: --a")) return
    const box = trigger.getBoundingClientRect()
    const left = Math.max(8, Math.min(box.right - menu.offsetWidth, innerWidth - menu.offsetWidth - 8))
    Object.assign(menu.style, { position: "fixed", inset: "auto", left: `${left}px`, top: `${box.bottom + 4}px` })
  }

  const choose = (item) => {
    for (const other of items) other.removeAttribute("aria-current")
    item.setAttribute("aria-current", "true")
    const lang = item.getAttribute("hreflang")
    code.textContent = lang
    greeting.lang = lang
    greeting.textContent = greetings[lang]
    menu.hidePopover()
    trigger.focus()
  }

  trigger.addEventListener("pointerdown", () => { keyboard = false })
  trigger.addEventListener("keydown", (event) => {
    keyboard = true
    if (event.key !== "ArrowDown" && event.key !== "ArrowUp") return
    event.preventDefault()
    menu.showPopover()
    ;(event.key === "ArrowUp" ? items.at(-1) : current()).focus()
  })

  menu.addEventListener("toggle", (event) => {
    const open = event.newState === "open"
    trigger.setAttribute("aria-expanded", String(open))
    if (open) {
      place()
      if (keyboard && !menu.contains(document.activeElement)) current().focus()
    } else if (menu.contains(document.activeElement) || document.activeElement === document.body) {
      trigger.focus()
    }
  })

  menu.addEventListener("pointerover", (event) => event.target.closest(".goose-language-switcher__item")?.focus({ preventScroll: true }))

  menu.addEventListener("keydown", (event) => {
    const index = items.indexOf(document.activeElement)
    const go = (i) => { event.preventDefault(); items[(i + items.length) % items.length].focus() }
    if (event.key === "ArrowDown") go(index + 1)
    else if (event.key === "ArrowUp") go(index - 1)
    else if (event.key === "Home") go(0)
    else if (event.key === "End") go(items.length - 1)
    else if (event.key === "Tab") menu.hidePopover()
    else if (event.key === " ") { event.preventDefault(); document.activeElement.click() }
    else if (event.key.length === 1) {
      const next = items.find((item, i) => i !== index && item.textContent.trim().toLowerCase().startsWith(event.key.toLowerCase()))
      next?.focus()
    }
  })

  menu.addEventListener("click", (event) => {
    const item = event.target.closest(".goose-language-switcher__item")
    if (!item || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) return
    event.preventDefault()
    choose(item)
  })
}
