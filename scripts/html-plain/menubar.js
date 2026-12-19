// GooseUI Menubar: the menubar keyboard model on top of native popovers (Left/Right between menus,
// Up/Down/Home/End between items, typeahead, hover switching), checkbox/radio state, aria-expanded,
// roving tab stop, focus return, and placement where CSS anchor positioning is missing.
for (const root of document.querySelectorAll(".goose-menubar")) {
  const bar = root.querySelector(".goose-menubar__bar")
  const status = root.querySelector(".goose-menubar__status")
  const triggers = [...bar.querySelectorAll(".goose-menubar__trigger")]
  const ITEM = '[role^="menuitem"]:not(.goose-menubar__trigger):not(:disabled)'
  const native = CSS.supports("anchor-name: --a")
  let keyboard = false
  let from = "first"
  let typed = ""
  let typedAt = 0

  if (typeof bar.querySelector("[popover]").showPopover !== "function") {
    status.textContent = "This browser has no Popover API: menus cannot open."
    continue
  }

  const menuOf = (trigger) => document.getElementById(trigger.getAttribute("popovertarget"))
  const triggerOf = (menu) => triggers.find((t) => t.getAttribute("popovertarget") === menu.id)
  const items = (menu) => [...menu.querySelectorAll(ITEM)]
  const anyOpen = () => bar.querySelector(":popover-open") !== null
  const focus = (el) => el?.focus({ preventScroll: true })
  const setStop = (active) => { for (const t of triggers) t.tabIndex = t === active ? 0 : -1 }
  const step = (list, current, by) => {
    const index = list.indexOf(current)
    if (index === -1) return by > 0 ? list[0] : list.at(-1)
    return list[(index + by + list.length) % list.length]
  }

  const open = (trigger, where) => {
    const menu = menuOf(trigger)
    keyboard = where !== null
    from = where ?? "first"
    if (!menu.matches(":popover-open")) menu.showPopover()
    else if (where) focus(where === "last" ? items(menu).at(-1) : items(menu)[0])
  }

  // Fallback placement: under the trigger, above it when there is no room, kept on screen.
  const place = (menu) => {
    if (native) return
    const a = triggerOf(menu).getBoundingClientRect()
    const gap = 8
    const below = innerHeight - a.bottom
    const top = below < menu.offsetHeight + gap && a.top > below ? a.top - menu.offsetHeight - 4 : a.bottom + 4
    const left = Math.max(gap, Math.min(a.left, innerWidth - menu.offsetWidth - gap))
    Object.assign(menu.style, { position: "fixed", inset: "auto", left: `${left}px`, top: `${Math.max(gap, top)}px` })
  }

  bar.addEventListener("toggle", (event) => {
    const menu = event.target
    const trigger = triggerOf(menu)
    if (!trigger) return
    const isOpen = event.newState === "open"
    trigger.setAttribute("aria-expanded", String(isOpen))
    if (isOpen) {
      place(menu)
      setStop(trigger)
      if (keyboard) focus(from === "last" ? items(menu).at(-1) : items(menu)[0])
      else focus(menu)
    } else {
      const active = document.activeElement
      if (!anyOpen() && (!active || active === document.body || menu.contains(active))) focus(trigger)
    }
  }, true)

  bar.addEventListener("keydown", (event) => {
    const { key } = event
    const trigger = event.target.closest(".goose-menubar__trigger")
    const menu = event.target.closest(".goose-menubar__content")
    keyboard = true
    if (trigger) {
      const wasOpen = menuOf(trigger).matches(":popover-open")
      if (key === "ArrowRight" || key === "ArrowLeft") {
        event.preventDefault()
        const next = step(triggers, trigger, key === "ArrowRight" ? 1 : -1)
        focus(next)
        if (wasOpen) open(next, "first")
      } else if (key === "Home" || key === "End") {
        event.preventDefault()
        focus(key === "Home" ? triggers[0] : triggers.at(-1))
      } else if (key === "ArrowDown" || key === "ArrowUp") {
        event.preventDefault()
        open(trigger, key === "ArrowDown" ? "first" : "last")
      }
      return
    }
    if (!menu) return
    const list = items(menu)
    const current = event.target.closest('[role^="menuitem"]')
    if (key === "ArrowDown" || key === "ArrowUp") {
      event.preventDefault()
      focus(step(list, current, key === "ArrowDown" ? 1 : -1))
    } else if (key === "Home" || key === "End") {
      event.preventDefault()
      focus(key === "Home" ? list[0] : list.at(-1))
    } else if (key === "ArrowRight" || key === "ArrowLeft") {
      event.preventDefault()
      open(step(triggers, triggerOf(menu), key === "ArrowRight" ? 1 : -1), "first")
    } else if (key === "Tab") {
      menu.hidePopover()
    } else if (key.length === 1 && !event.metaKey && !event.ctrlKey && !event.altKey) {
      const now = Date.now()
      typed = now - typedAt > 700 ? key : typed + key
      typedAt = now
      const text = typed.toLowerCase()
      const ordered = [...list.slice(list.indexOf(current) + 1), ...list]
      focus(ordered.find((el) => el.textContent.trim().toLowerCase().startsWith(text)))
    }
  })

  bar.addEventListener("pointerdown", () => { keyboard = false })

  bar.addEventListener("pointerover", (event) => {
    const trigger = event.target.closest(".goose-menubar__trigger")
    if (trigger) {
      if (anyOpen() && !menuOf(trigger).matches(":popover-open")) open(trigger, null)
      return
    }
    const item = event.target.closest(ITEM)
    if (item && document.activeElement !== item) focus(item)
  })

  bar.addEventListener("click", (event) => {
    const item = event.target.closest('[role^="menuitem"]:not(.goose-menubar__trigger)')
    if (!item || item.disabled) return
    const menu = item.closest(".goose-menubar__content")
    const role = item.getAttribute("role")
    const label = item.firstChild.textContent.trim() || item.textContent.trim()
    if (role === "menuitemcheckbox") {
      const next = item.getAttribute("aria-checked") !== "true"
      item.setAttribute("aria-checked", String(next))
      status.textContent = `${item.textContent.trim()}: ${next ? "on" : "off"}`
    } else if (role === "menuitemradio") {
      for (const radio of item.closest('[role="group"]').querySelectorAll('[role="menuitemradio"]'))
        radio.setAttribute("aria-checked", String(radio === item))
      status.textContent = `Zoom: ${item.textContent.trim()}`
    } else {
      status.textContent = `Chosen: ${label}`
    }
    if (!item.hasAttribute("data-keep-open")) menu.hidePopover()
  })

  bar.addEventListener("focusin", (event) => {
    const trigger = event.target.closest(".goose-menubar__trigger")
    if (trigger) setStop(trigger)
  })

  bar.addEventListener("focusout", (event) => {
    const menu = event.target.closest(".goose-menubar__content")
    const next = event.relatedTarget
    if (!menu || !next || menu.contains(next) || triggerOf(menu) === next) return
    if (menu.matches(":popover-open") && !bar.contains(next)) menu.hidePopover()
  })

  addEventListener("resize", () => { for (const menu of bar.querySelectorAll(":popover-open")) place(menu) })
}
