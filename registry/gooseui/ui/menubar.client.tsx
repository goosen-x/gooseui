"use client"

import * as React from "react"

const ITEM = '[role^="menuitem"]:not(:disabled):not([aria-disabled="true"])'
const GAP = 8

/**
 * Client island of Menubar. Renders nothing. Opening and closing of every menu
 * stay native (popover="auto" + popovertarget); this adds what the browser does
 * not: arrow-key movement between menus and items, hover switching while a
 * menu is open, typeahead, checkbox and radio state, roving tab stop,
 * aria-expanded, focus return, and placement in browsers without anchor
 * positioning.
 */
export function MenubarController({ id }: { id: string }) {
  React.useEffect(() => {
    const bar = document.getElementById(id)
    if (!bar) return
    const native = CSS.supports("anchor-name: --a")
    let keyboard = false
    let from: "first" | "last" = "first"
    let typed = ""
    let typedAt = 0

    const triggers = () =>
      Array.from(
        bar.querySelectorAll<HTMLElement>('[data-slot="menubar-trigger"]'),
      )
    const menuOf = (trigger: Element | null) => {
      const target = trigger?.getAttribute("popovertarget")
      return target ? document.getElementById(target) : null
    }
    const triggerOf = (menu: Element | null) =>
      menu
        ? (triggers().find(
            (t) => t.getAttribute("popovertarget") === menu.id,
          ) ?? null)
        : null
    const items = (menu: Element) =>
      Array.from(menu.querySelectorAll<HTMLElement>(ITEM))
    const anyOpen = () => bar.querySelector(":popover-open") !== null
    const focus = (el: HTMLElement | undefined | null) =>
      el?.focus({ preventScroll: true })

    const setStop = (active: HTMLElement | null) => {
      for (const t of triggers()) t.tabIndex = t === active ? 0 : -1
    }
    setStop(triggers()[0] ?? null)

    const open = (trigger: HTMLElement, where: "first" | "last" | null) => {
      const menu = menuOf(trigger)
      if (!menu) return
      keyboard = where !== null
      from = where ?? "first"
      if (!menu.matches(":popover-open")) menu.showPopover()
      else if (where) {
        const list = items(menu)
        focus(where === "last" ? list.at(-1) : list[0])
      }
    }

    const step = (list: HTMLElement[], current: Element | null, by: number) => {
      const index = current ? list.indexOf(current as HTMLElement) : -1
      if (index === -1) return by > 0 ? list[0] : list.at(-1)
      return list[(index + by + list.length) % list.length]
    }

    const place = (menu: HTMLElement) => {
      if (native) return
      const trigger = triggerOf(menu)
      if (!trigger) return
      const a = trigger.getBoundingClientRect()
      const w = menu.offsetWidth
      const h = menu.offsetHeight
      const below = innerHeight - a.bottom
      const top =
        below < h + GAP && a.top > below ? a.top - h - 4 : a.bottom + 4
      const left = Math.max(GAP, Math.min(a.left, innerWidth - w - GAP))
      Object.assign(menu.style, {
        position: "fixed",
        inset: "auto",
        margin: "0",
        left: `${left}px`,
        top: `${Math.max(GAP, top)}px`,
      })
    }

    const onToggle = (event: Event) => {
      const menu = event.target as HTMLElement
      if (menu.dataset.slot !== "menubar-content") return
      const trigger = triggerOf(menu)
      const isOpen = (event as ToggleEvent).newState === "open"
      trigger?.setAttribute("aria-expanded", String(isOpen))
      if (isOpen) {
        place(menu)
        menu.style.visibility = ""
        if (trigger) setStop(trigger)
        if (keyboard) {
          const list = items(menu)
          focus(from === "last" ? list.at(-1) : list[0])
        } else focus(menu)
      } else {
        const active = document.activeElement
        if (
          !anyOpen() &&
          (!active || active === document.body || menu.contains(active))
        )
          focus(trigger)
      }
    }
    const onBeforeToggle = (event: Event) => {
      const menu = event.target as HTMLElement
      if (
        !native &&
        menu.dataset.slot === "menubar-content" &&
        (event as ToggleEvent).newState === "open"
      )
        menu.style.visibility = "hidden"
    }

    const onKeyDown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement
      const { key } = event
      const trigger = target.closest<HTMLElement>(
        '[data-slot="menubar-trigger"]',
      )
      const menu = target.closest<HTMLElement>('[data-slot="menubar-content"]')
      keyboard = true
      if (trigger) {
        const list = triggers()
        const wasOpen = menuOf(trigger)?.matches(":popover-open")
        if (key === "ArrowRight" || key === "ArrowLeft") {
          event.preventDefault()
          const next = step(list, trigger, key === "ArrowRight" ? 1 : -1)
          if (!next) return
          focus(next)
          if (wasOpen) open(next, "first")
        } else if (key === "Home" || key === "End") {
          event.preventDefault()
          focus(key === "Home" ? list[0] : list.at(-1))
        } else if (key === "ArrowDown" || key === "ArrowUp") {
          event.preventDefault()
          open(trigger, key === "ArrowDown" ? "first" : "last")
        }
        return
      }
      if (!menu) return
      const list = items(menu)
      const current = target.closest<HTMLElement>('[role^="menuitem"]')
      if (key === "ArrowDown" || key === "ArrowUp") {
        event.preventDefault()
        focus(step(list, current, key === "ArrowDown" ? 1 : -1))
      } else if (key === "Home" || key === "End") {
        event.preventDefault()
        focus(key === "Home" ? list[0] : list.at(-1))
      } else if (key === "ArrowRight" || key === "ArrowLeft") {
        event.preventDefault()
        const all = triggers()
        const next = step(all, triggerOf(menu), key === "ArrowRight" ? 1 : -1)
        if (next) open(next, "first")
      } else if (key === "Tab") {
        menu.hidePopover()
      } else if (key.length === 1 && !event.metaKey && !event.ctrlKey) {
        const now = Date.now()
        typed = now - typedAt > 700 ? key : typed + key
        typedAt = now
        const text = typed.toLowerCase()
        const ordered = [
          ...list.slice(current ? list.indexOf(current) + 1 : 0),
          ...list,
        ]
        focus(
          ordered.find((el) =>
            (el.textContent ?? "").trim().toLowerCase().startsWith(text),
          ),
        )
      }
    }

    const onPointerDown = () => {
      keyboard = false
    }

    const onPointerOver = (event: PointerEvent) => {
      const target = event.target as HTMLElement
      const trigger = target.closest<HTMLElement>(
        '[data-slot="menubar-trigger"]',
      )
      if (trigger) {
        const menu = menuOf(trigger)
        if (anyOpen() && menu && !menu.matches(":popover-open")) {
          keyboard = false
          open(trigger, null)
        }
        return
      }
      const item = target.closest<HTMLElement>(ITEM)
      if (item && document.activeElement !== item) focus(item)
    }

    const onClick = (event: MouseEvent) => {
      const target = event.target as HTMLElement
      const item = target.closest<HTMLElement>('[role^="menuitem"]')
      const menu = item?.closest<HTMLElement>('[data-slot="menubar-content"]')
      if (!item || !menu || item.matches(":disabled, [aria-disabled='true']"))
        return
      const role = item.getAttribute("role")
      if (role === "menuitemcheckbox") {
        const next = item.getAttribute("aria-checked") !== "true"
        item.setAttribute("aria-checked", String(next))
      } else if (role === "menuitemradio") {
        const group = item.closest('[role="group"]') ?? menu
        for (const radio of group.querySelectorAll('[role="menuitemradio"]'))
          radio.setAttribute("aria-checked", String(radio === item))
      }
      if (item.dataset.keepOpen === undefined) {
        menu.hidePopover()
        if (!anyOpen()) focus(triggerOf(menu))
      }
    }

    const onFocusIn = (event: FocusEvent) => {
      const trigger = (event.target as HTMLElement).closest<HTMLElement>(
        '[data-slot="menubar-trigger"]',
      )
      if (trigger) setStop(trigger)
    }

    const onFocusOut = (event: FocusEvent) => {
      const menu = (event.target as HTMLElement).closest<HTMLElement>(
        '[data-slot="menubar-content"]',
      )
      const next = event.relatedTarget as Node | null
      if (!menu || !next || menu.contains(next)) return
      if (triggerOf(menu)?.contains(next)) return
      if (menu.matches(":popover-open") && !bar.contains(next))
        menu.hidePopover()
    }

    const onResize = () => {
      for (const m of bar.querySelectorAll<HTMLElement>(":popover-open"))
        place(m)
    }

    bar.addEventListener("toggle", onToggle, true)
    bar.addEventListener("beforetoggle", onBeforeToggle, true)
    bar.addEventListener("keydown", onKeyDown)
    bar.addEventListener("pointerdown", onPointerDown)
    bar.addEventListener("pointerover", onPointerOver)
    bar.addEventListener("click", onClick)
    bar.addEventListener("focusin", onFocusIn)
    bar.addEventListener("focusout", onFocusOut)
    window.addEventListener("resize", onResize)
    return () => {
      bar.removeEventListener("toggle", onToggle, true)
      bar.removeEventListener("beforetoggle", onBeforeToggle, true)
      bar.removeEventListener("keydown", onKeyDown)
      bar.removeEventListener("pointerdown", onPointerDown)
      bar.removeEventListener("pointerover", onPointerOver)
      bar.removeEventListener("click", onClick)
      bar.removeEventListener("focusin", onFocusIn)
      bar.removeEventListener("focusout", onFocusOut)
      window.removeEventListener("resize", onResize)
    }
  }, [id])

  return null
}
