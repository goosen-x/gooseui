// GooseUI Split Button: runs the actions, keeps aria-expanded in sync with the popover, moves focus
// into the menu and adds the menu keys (arrows, Home/End, typeahead, Escape back to the chevron).
for (const root of document.querySelectorAll(".goose-split-button")) {
  const main = root.querySelector(".goose-split-button__main")
  const toggle = root.querySelector(".goose-split-button__toggle")
  const menu = root.querySelector(".goose-split-button__menu")
  const status = root.querySelector(".goose-split-button__status")
  const items = [...menu.querySelectorAll(".goose-split-button__item")]
  const enabled = () => items.filter((item) => item.getAttribute("aria-disabled") !== "true")

  const run = (message) => { status.textContent = message }
  main.addEventListener("click", () => run(main.dataset.message))

  // Placement without anchor positioning: under the group, aligned to its end
  const place = () => {
    if (CSS.supports("anchor-name: --a")) return
    const box = toggle.parentElement.getBoundingClientRect()
    const width = menu.offsetWidth
    menu.style.setProperty("inset", `${box.bottom + 4}px auto auto ${Math.max(8, box.right - width)}px`)
  }

  menu.addEventListener("toggle", (event) => {
    const open = event.newState === "open"
    toggle.setAttribute("aria-expanded", String(open))
    if (open) {
      place()
      enabled()[0]?.focus()
    }
  })

  menu.addEventListener("click", (event) => {
    const item = event.target.closest(".goose-split-button__item")
    if (!item || item.getAttribute("aria-disabled") === "true") return
    run(item.dataset.message)
    menu.hidePopover()
    toggle.focus()
  })

  toggle.addEventListener("keydown", (event) => {
    if (event.key !== "ArrowDown" && event.key !== "ArrowUp") return
    event.preventDefault()
    menu.showPopover()
    if (event.key === "ArrowUp") enabled().at(-1)?.focus()
  })

  menu.addEventListener("keydown", (event) => {
    const list = enabled()
    const index = list.indexOf(document.activeElement)
    let next = null
    if (event.key === "ArrowDown") next = list[(index + 1) % list.length]
    else if (event.key === "ArrowUp") next = list[(index - 1 + list.length) % list.length]
    else if (event.key === "Home") next = list[0]
    else if (event.key === "End") next = list.at(-1)
    else if (event.key === "Escape") {
      event.preventDefault()
      menu.hidePopover()
      toggle.focus()
      return
    } else if (event.key === "Tab") {
      menu.hidePopover()
      return
    } else if (event.key.length === 1) {
      next = list.find((item) => item.textContent.trim().toLowerCase().startsWith(event.key.toLowerCase()))
    }
    if (next) {
      event.preventDefault()
      next.focus()
    }
  })
}
