// GooseUI Context Menu. Opens on right click, on long press (touch), and from the keyboard with
// Shift+F10 or the Menu key. The menu is an auto popover: light dismiss and Esc come from the
// browser. Keyboard inside: arrows, Home/End, typeahead (repeat a letter to cycle), Enter/Space,
// ArrowRight/ArrowLeft for the submenu, Tab closes. Focus returns to the trigger on close.
// Disabled items (aria-disabled) are skipped by the arrows and do nothing.
const EDGE = 4

function place(menu, x, y, flipX) {
  menu.style.setProperty("--cm-x", "0px")
  menu.style.setProperty("--cm-y", "0px")
  const { width, height } = menu.getBoundingClientRect()
  let left = x
  let top = y
  let originX = "left"
  let originY = "top"
  if (left + width > innerWidth - EDGE) {
    left = Math.max(EDGE, (flipX ?? x) - width)
    originX = "right"
  }
  if (top + height > innerHeight - EDGE) {
    top = Math.max(EDGE, y - height)
    originY = "bottom"
  }
  menu.style.setProperty("--cm-x", `${left}px`)
  menu.style.setProperty("--cm-y", `${top}px`)
  menu.style.setProperty("--cm-origin", `${originY} ${originX}`)
}

const items = (menu) => [...menu.querySelectorAll(":scope > .goose-context-menu__item, :scope > .goose-context-menu__group > .goose-context-menu__item")]
const enabled = (menu) => items(menu).filter((item) => item.getAttribute("aria-disabled") !== "true")
const label = (item) => item.querySelector(".goose-context-menu__text").textContent.trim().toLowerCase()

function setupMenu(menu, onSelect) {
  const sub = menu.querySelector(".goose-context-menu--sub")
  const subTrigger = menu.querySelector(".goose-context-menu__sub-trigger")
  let trigger = null
  let hoverTimer

  function open(target, x, y) {
    trigger = target
    trigger.dataset.state = "open"
    menu.showPopover()
    place(menu, x, y)
    enabled(menu)[0]?.focus()
  }

  function openSub(focusFirst) {
    if (!sub || sub.matches(":popover-open")) {
      if (focusFirst) enabled(sub)[0]?.focus()
      return
    }
    sub.showPopover()
    subTrigger.setAttribute("aria-expanded", "true")
    const rect = subTrigger.getBoundingClientRect()
    const rtl = getComputedStyle(menu).direction === "rtl"
    if (rtl) place(sub, Math.max(EDGE, rect.left - sub.offsetWidth + 2), rect.top - 5, rect.right)
    else place(sub, rect.right - 2, rect.top - 5, rect.left + 2)
    if (focusFirst) enabled(sub)[0]?.focus()
  }

  const closeSub = () => sub?.matches(":popover-open") && sub.hidePopover()

  // beforetoggle runs synchronously, so a menu reopened right away is not cleaned up late
  menu.addEventListener("beforetoggle", (event) => {
    if (event.newState !== "closed" || !trigger) return
    delete trigger.dataset.state
    const lost = document.activeElement === document.body || menu.contains(document.activeElement)
    if (lost && trigger.isConnected) trigger.focus()
    trigger = null
  })

  sub?.addEventListener("beforetoggle", (event) => {
    if (event.newState !== "closed") return
    subTrigger.setAttribute("aria-expanded", "false")
    if (sub.contains(document.activeElement) || document.activeElement === document.body) subTrigger.focus()
  })

  function onKey(event, list, inSub) {
    const current = list.indexOf(document.activeElement)
    let next = -1
    if (event.key === "ArrowDown") next = (current + 1) % list.length
    else if (event.key === "ArrowUp") next = (current - 1 + list.length) % list.length
    else if (event.key === "Home") next = 0
    else if (event.key === "End") next = list.length - 1
    else if (event.key === "Tab") {
      event.preventDefault()
      menu.hidePopover()
      return
    } else if (!inSub && document.activeElement === subTrigger && event.key === (getComputedStyle(menu).direction === "rtl" ? "ArrowLeft" : "ArrowRight")) {
      event.preventDefault()
      openSub(true)
      return
    } else if (inSub && event.key === (getComputedStyle(menu).direction === "rtl" ? "ArrowRight" : "ArrowLeft")) {
      event.preventDefault()
      closeSub()
      subTrigger.focus()
      return
    } else if (event.key.length === 1 && /\S/.test(event.key)) {
      // Typeahead: the next item after the current one that starts with the letter
      const key = event.key.toLowerCase()
      const ordered = [...list.slice(current + 1), ...list.slice(0, current + 1)]
      const hit = ordered.find((item) => label(item).startsWith(key))
      hit?.focus()
      return
    } else return
    event.preventDefault()
    list[next]?.focus()
  }

  menu.addEventListener("keydown", (event) => {
    const inSub = Boolean(sub?.contains(event.target))
    event.stopPropagation()
    onKey(event, enabled(inSub ? sub : menu), inSub)
  })

  // Focus follows the pointer; hovering Share opens it, hovering anything else closes it
  menu.addEventListener("pointerover", (event) => {
    const item = event.target.closest(".goose-context-menu__item")
    if (!item || event.pointerType === "touch") return
    if (item.getAttribute("aria-disabled") !== "true") item.focus({ preventScroll: true })
    clearTimeout(hoverTimer)
    if (item === subTrigger) hoverTimer = setTimeout(() => openSub(false), 100)
    else if (!sub?.contains(item)) closeSub()
  })

  menu.addEventListener("click", (event) => {
    const item = event.target.closest(".goose-context-menu__item")
    if (!item || item.getAttribute("aria-disabled") === "true") return
    if (item === subTrigger) {
      openSub(true)
      return
    }
    const role = item.getAttribute("role")
    if (role === "menuitemcheckbox") item.setAttribute("aria-checked", String(item.getAttribute("aria-checked") !== "true"))
    if (role === "menuitemradio") {
      for (const other of item.parentElement.querySelectorAll("[role='menuitemradio']")) other.setAttribute("aria-checked", String(other === item))
    }
    const target = trigger
    menu.hidePopover()
    onSelect(item, target)
  })

  return { open }
}

// Opening: right click, Shift+F10 / Menu key, long press
function bind(container, controller) {
  let keyboardAt = 0
  let press = null
  const openAtElement = (target) => {
    const rect = target.getBoundingClientRect()
    controller.open(target, rect.left + Math.min(24, rect.width / 2), rect.top + Math.min(rect.height, 48))
  }
  container.addEventListener("contextmenu", (event) => {
    const target = event.target.closest(".goose-context-menu__trigger")
    if (!target) return
    event.preventDefault()
    if (performance.now() - keyboardAt < 300) return
    if (event.clientX === 0 && event.clientY === 0) openAtElement(target)
    else controller.open(target, event.clientX, event.clientY)
  })
  container.addEventListener("keydown", (event) => {
    const target = event.target.closest(".goose-context-menu__trigger")
    if (!target || !((event.shiftKey && event.key === "F10") || event.key === "ContextMenu")) return
    event.preventDefault()
    keyboardAt = performance.now()
    openAtElement(target)
  })
  container.addEventListener("pointerdown", (event) => {
    const target = event.target.closest(".goose-context-menu__trigger")
    if (!target || event.pointerType !== "touch") return
    press = {
      x: event.clientX,
      y: event.clientY,
      timer: setTimeout(() => {
        keyboardAt = performance.now() // swallow the native contextmenu that may follow
        controller.open(target, press.x, press.y)
      }, 550),
    }
  })
  const cancel = (event) => {
    if (!press) return
    if (event.type === "pointermove" && Math.hypot(event.clientX - press.x, event.clientY - press.y) < 10) return
    clearTimeout(press.timer)
    press = null
  }
  for (const type of ["pointerup", "pointercancel", "pointermove"]) container.addEventListener(type, cancel)
}

// Files demo
const files = document.querySelector(".goose-context-menu-demo__files")
const fileMenu = document.getElementById(files.dataset.menu)
const status = document.querySelector(".goose-context-menu-demo__status")
const reset = document.querySelector(".goose-context-menu-demo__reset")
const original = files.innerHTML
const syncReset = () => (reset.hidden = files.innerHTML === original)

const fileController = setupMenu(fileMenu, (item, trigger) => {
  const name = trigger.dataset.name
  const action = item.dataset.action
  const say = (text) => (status.textContent = `${text}: ${name}`)
  if (action === "open") say("Opened")
  if (action === "download") say("Downloading")
  if (action === "link") say("Link copied")
  if (action === "email") say("Email draft created")
  if (action === "post") say("Posted to #design-team")
  if (action === "duplicate") {
    const dot = name.lastIndexOf(".")
    const copy = dot > 0 ? `${name.slice(0, dot)} (copy)${name.slice(dot)}` : `${name} (copy)`
    const li = trigger.parentElement.cloneNode(true)
    const button = li.querySelector(".goose-context-menu__trigger")
    delete button.dataset.state
    button.dataset.name = copy
    li.querySelector(".goose-context-menu-demo__file-name").textContent = copy
    li.querySelector(".goose-context-menu-demo__file-meta").textContent = "just now"
    trigger.parentElement.after(li)
    status.textContent = `Duplicated: ${copy}`
  }
  if (action === "delete") {
    const li = trigger.parentElement
    const next = li.nextElementSibling ?? li.previousElementSibling
    li.remove()
    status.textContent = `Moved to Trash: ${name}`
    syncReset()
    ;(next?.querySelector(".goose-context-menu__trigger") ?? reset).focus()
  }
  syncReset()
})
bind(files, fileController)

reset.addEventListener("click", () => {
  files.innerHTML = original
  syncReset()
  status.textContent = "Files restored"
  files.querySelector(".goose-context-menu__trigger").focus()
})

// Canvas demo
const canvas = document.querySelector(".goose-context-menu-demo__canvas")
const readout = canvas.querySelector(".goose-context-menu-demo__readout")
const viewMenu = document.getElementById(canvas.dataset.menu)
const canvasController = setupMenu(viewMenu, (item) => {
  if (item.dataset.option) canvas.toggleAttribute(`data-${item.dataset.option}`, item.getAttribute("aria-checked") === "true")
  if (item.dataset.zoom) canvas.style.setProperty("--zoom", item.dataset.zoom)
  readout.textContent = `${Number(canvas.style.getPropertyValue("--zoom")) * 100}% · show grid ${canvas.hasAttribute("data-grid") ? "on" : "off"}`
})
bind(canvas.parentElement, canvasController)
