// GooseUI Hover Card: fallback for browsers without interestfor (hover/focus with delays) and
// without CSS anchor positioning (places the card under the link). Native browsers skip it all.
for (const root of document.querySelectorAll(".goose-hover-card")) {
  const trigger = root.querySelector(".goose-hover-card__trigger")
  const card = root.querySelector(".goose-hover-card__card")

  if (!CSS.supports("anchor-name: --a")) {
    card.addEventListener("toggle", (event) => {
      if (event.newState !== "open") return
      const link = trigger.getBoundingClientRect()
      const box = card.getBoundingClientRect()
      const below = link.bottom + 8 + box.height <= innerHeight
      const x = Math.min(Math.max(8, link.left + link.width / 2 - box.width / 2), innerWidth - box.width - 8)
      card.style.setProperty("--x", `${x}px`)
      card.style.setProperty("--y", `${below ? link.bottom + 8 : link.top - 8 - box.height}px`)
      card.setAttribute("data-placed", "")
    })
  }

  if ("interestForElement" in HTMLAnchorElement.prototype) continue
  let timer = 0
  const later = (fn, ms) => { clearTimeout(timer); timer = setTimeout(fn, ms) }
  const show = () => { if (!card.matches(":popover-open")) card.showPopover() }
  const hide = () => { if (card.matches(":popover-open")) card.hidePopover() }
  const inside = (node) => trigger.contains(node) || card.contains(node)

  trigger.addEventListener("pointerenter", (event) => { if (event.pointerType === "mouse") later(show, 500) })
  card.addEventListener("pointerenter", () => clearTimeout(timer))
  for (const el of [trigger, card]) {
    el.addEventListener("pointerleave", (event) => { if (!inside(event.relatedTarget)) later(hide, 300) })
    el.addEventListener("focusout", (event) => { if (!inside(event.relatedTarget)) later(hide, 300) })
  }
  trigger.addEventListener("focus", () => { if (trigger.matches(":focus-visible")) { clearTimeout(timer); show() } })
}
