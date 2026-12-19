// GooseUI Tooltip: shows the popover on hover (300 ms delay) or keyboard focus, hides it on leave,
// blur or Escape (WCAG 1.4.13), and places it by hand where CSS anchor positioning is missing.
{
  const anchors = CSS.supports("anchor-name: --a")
  const GAP = 6

  const place = (trigger, tip) => {
    if (anchors) return
    const t = trigger.getBoundingClientRect()
    const box = tip.getBoundingClientRect()
    let side = tip.dataset.side
    if (side === "top" && t.top - box.height - GAP < 0) side = "bottom"
    else if (side === "bottom" && t.bottom + box.height + GAP > innerHeight) side = "top"
    else if (side === "left" && t.left - box.width - GAP < 0) side = "right"
    else if (side === "right" && t.right + box.width + GAP > innerWidth) side = "left"
    let x = t.left + (t.width - box.width) / 2
    let y = t.top + (t.height - box.height) / 2
    if (side === "top") y = t.top - box.height - GAP
    if (side === "bottom") y = t.bottom + GAP
    if (side === "left") x = t.left - box.width - GAP
    if (side === "right") x = t.right + GAP
    x = Math.min(Math.max(8, x), innerWidth - box.width - 8)
    tip.style.setProperty("inset", `${y}px auto auto ${x}px`)
  }

  for (const trigger of document.querySelectorAll(".goose-tooltip__trigger")) {
    const tip = document.getElementById(trigger.dataset.tooltip)
    let timer = 0
    const show = (delay) => {
      clearTimeout(timer)
      timer = setTimeout(() => {
        if (!tip.matches(":popover-open")) tip.showPopover()
        place(trigger, tip)
      }, delay)
    }
    const hide = () => {
      clearTimeout(timer)
      if (tip.matches(":popover-open")) tip.hidePopover()
    }
    trigger.addEventListener("pointerenter", (event) => { if (event.pointerType === "mouse") show(300) })
    trigger.addEventListener("pointerleave", hide)
    trigger.addEventListener("focus", () => { if (trigger.matches(":focus-visible")) show(0) })
    trigger.addEventListener("blur", hide)
    trigger.addEventListener("pointerdown", hide)
    document.addEventListener("keydown", (event) => { if (event.key === "Escape") hide() })
  }
}
