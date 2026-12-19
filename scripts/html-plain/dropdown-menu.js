// GooseUI Dropdown Menu: opening, light dismiss and Esc are the popover's own. The script adds
// the menu keyboard model (ArrowDown/Up on the trigger opens on the first/last item, arrows,
// Home/End and typeahead move, Enter/Space activate, Tab closes), aria-expanded, checkbox items,
// focus return, and positions the menu where CSS anchor positioning is missing.
const anchors = CSS.supports("anchor-name: --a")

for (const trigger of document.querySelectorAll(".goose-dropdown-menu__trigger")) {
  const menu = document.getElementById(trigger.getAttribute("popovertarget"))
  const status = document.querySelector(".goose-dropdown-menu-demo__status")
  const items = () => [...menu.querySelectorAll('[role^="menuitem"]:not([aria-disabled="true"])')]
  let focusLast = false
  let typed = ""
  let typedTimer = 0

  function place() {
    if (anchors) return
    const rect = trigger.getBoundingClientRect()
    const height = menu.offsetHeight
    const below = rect.bottom + height + 8 <= innerHeight
    menu.style.insetInlineStart = `${Math.max(8, Math.min(rect.left, innerWidth - menu.offsetWidth - 8))}px`
    menu.style.insetBlockStart = `${below ? rect.bottom : rect.top - height - 8}px`
  }

  menu.addEventListener("toggle", (event) => {
    const open = event.newState === "open"
    trigger.setAttribute("aria-expanded", String(open))
    if (open) {
      place()
      const list = items()
      ;(focusLast ? list.at(-1) : list[0])?.focus()
      focusLast = false
    } else if (menu.contains(document.activeElement) || document.activeElement === document.body) {
      trigger.focus()
    }
  })

  trigger.addEventListener("keydown", (event) => {
    if (event.key !== "ArrowDown" && event.key !== "ArrowUp") return
    event.preventDefault()
    focusLast = event.key === "ArrowUp"
    if (!menu.matches(":popover-open")) menu.showPopover({ source: trigger })
    else (focusLast ? items().at(-1) : items()[0])?.focus()
  })

  menu.addEventListener("keydown", (event) => {
    const list = items()
    const index = list.indexOf(document.activeElement)
    if (event.key === "Tab") {
      menu.hidePopover()
      return
    }
    const moves = {
      ArrowDown: (index + 1) % list.length,
      ArrowUp: (index - 1 + list.length) % list.length,
      Home: 0,
      End: list.length - 1,
    }
    if (event.key in moves) {
      event.preventDefault()
      list[moves[event.key]]?.focus()
      return
    }
    if (event.key.length === 1 && /\S/.test(event.key)) {
      typed += event.key.toLowerCase()
      clearTimeout(typedTimer)
      typedTimer = setTimeout(() => (typed = ""), 500)
      const ordered = [...list.slice(index + 1), ...list.slice(0, index + 1)]
      ordered.find((item) => item.textContent.trim().toLowerCase().startsWith(typed))?.focus()
    }
  })

  menu.addEventListener("click", (event) => {
    const item = event.target.closest('[role^="menuitem"]')
    if (!item || item.getAttribute("aria-disabled") === "true") return
    const label = item.textContent.replace(/\s+/g, " ").trim()
    if (item.getAttribute("role") === "menuitemcheckbox") {
      const checked = item.getAttribute("aria-checked") !== "true"
      item.setAttribute("aria-checked", String(checked))
      status.textContent = `${label}: ${checked ? "on" : "off"}`
      return
    }
    status.textContent = `Chose “${label.replace(/\s[⇧⌘].*$/, "")}”`
    menu.hidePopover()
  })

  if (!anchors) addEventListener("resize", () => menu.matches(":popover-open") && place())
}
