// GooseUI Cart Popover: opening, light dismiss and Escape are native. This script keeps the
// quantities, opens the panel as a modal sheet on a phone, hands the focus on after Remove
// and glides the panel to its new height.
const phone = matchMedia("(width < 40rem)")
const calm = matchMedia("(prefers-reduced-motion: reduce)")

for (const cart of document.querySelectorAll(".goose-cart")) {
  const find = (name) => cart.querySelector(".goose-cart__" + name)
  const trigger = find("trigger")
  const panel = find("panel")
  const badge = find("badge")
  const lines = () => [...cart.querySelectorAll(".goose-cart__line")]
  const { currency, locale } = cart.dataset
  const plural = new Intl.PluralRules(locale)

  // Money is added up in whole cents (or yen), so 0.1 + 0.2 stays 0.3
  const style = { style: "currency", currency }
  const unit = 10 ** new Intl.NumberFormat(locale, style).resolvedOptions().maximumFractionDigits
  const total = (line) => Math.round(line.dataset.price * unit) * line.dataset.quantity
  function money(cents) {
    const whole = lines().every((line) => Math.round(line.dataset.price * unit) % unit === 0)
    const digits = whole ? 0 : Math.log10(unit)
    return new Intl.NumberFormat(locale, { ...style, minimumFractionDigits: digits, maximumFractionDigits: digits }).format(cents / unit)
  }

  function glide(node, from, to) {
    if (calm.matches) return
    // Safari may show the first frame once more at the end, so the last one is held
    const animation = node.animate([from, to], { id: "goose-cart", duration: 260, easing: "cubic-bezier(.2, .8, .2, 1)", fill: "both" })
    animation.onfinish = () => animation.cancel()
  }

  function update() {
    const rows = lines()
    const count = rows.reduce((sum, line) => sum + Number(line.dataset.quantity), 0)
    const words = count + (plural.select(count) === "one" ? " item" : " items")
    for (const line of rows) {
      const { quantity } = line.dataset
      line.querySelector(".goose-cart__quantity").textContent = quantity
      line.querySelector(".goose-cart__price").textContent = money(total(line))
      const decrease = line.querySelector("[data-action=decrease]")
      if (quantity === "1") decrease.setAttribute("aria-disabled", "true")
      else decrease.removeAttribute("aria-disabled")
    }
    trigger.setAttribute("aria-label", "Cart, " + words)
    badge.textContent = count > 99 ? "99+" : count
    badge.toggleAttribute("data-empty", count === 0)
    badge.toggleAttribute("data-many", count > 99)
    glide(badge, { scale: 1.3 }, { scale: 1 })
    find("count").textContent = count ? words : ""
    find("sum-value").textContent = money(rows.reduce((sum, line) => sum + total(line), 0))
    find("lines").hidden = find("footer").hidden = !rows.length
    find("empty").hidden = rows.length > 0
  }

  function tops() {
    const { top } = panel.getBoundingClientRect()
    return new Map(lines().map((line) => [line, line.getBoundingClientRect().top - top]))
  }

  function remove(line) {
    const index = lines().indexOf(line)
    const height = panel.offsetHeight
    const before = tops()
    line.remove()
    update()
    for (const animation of panel.getAnimations({ subtree: true })) if (animation.id === "goose-cart") animation.cancel()
    const rows = lines()
    const next = rows[Math.min(index, rows.length - 1)]
    ;(next?.querySelector("[data-action=remove]") ?? panel).focus()
    // The panel and the lines below glide from their old places
    const after = tops()
    glide(panel, { height: height + "px" }, { height: panel.offsetHeight + "px" })
    for (const row of rows) {
      const shift = before.get(row) - after.get(row)
      if (shift) glide(row, { translate: "0 " + shift + "px" }, { translate: "0 0" })
    }
    if (!rows.length) glide(find("empty"), { opacity: 0 }, { opacity: 1 })
  }

  const isOpen = () => panel.open || panel.matches(":popover-open")
  // Safari and Firefox have no overlay property and take a closed dialog off the screen at
  // once. There the sheet slides down first and closes after that
  const slidesFirst = () => phone.matches && !calm.matches && !CSS.supports("overlay", "auto")
  let leaving = []
  function close() {
    if (!isOpen() || leaving.length) return
    if (!panel.open) return panel.hidePopover()
    if (!slidesFirst()) return panel.close()
    const options = { duration: 250, easing: "ease", fill: "forwards" }
    leaving = [panel.animate({ translate: "0 100%" }, options), panel.animate({ opacity: 0 }, { ...options, pseudoElement: "::backdrop" })]
    leaving[0].onfinish = () => panel.close()
  }
  function opened() {
    trigger.setAttribute("aria-expanded", "true")
    panel.focus({ preventScroll: true })
  }
  function closed() {
    trigger.setAttribute("aria-expanded", "false")
    for (const animation of leaving.splice(0)) animation.cancel()
    const active = document.activeElement
    if (active === document.body || panel.contains(active)) trigger.focus({ preventScroll: true })
  }

  trigger.addEventListener("click", (event) => {
    if (isOpen() || !phone.matches) return
    event.preventDefault()
    panel.showModal()
    opened()
  })
  panel.addEventListener("toggle", (event) => (event.newState === "open" ? opened() : closed()))
  panel.addEventListener("cancel", (event) => {
    // Escape or a tap outside the sheet
    if (!slidesFirst()) return
    event.preventDefault()
    close()
  })
  panel.addEventListener("close", closed)
  // Tab has left the popover: do not cover what is focused now
  panel.addEventListener("focusout", (event) => {
    const next = event.relatedTarget
    if (next && next !== trigger && !panel.contains(next)) close()
  })

  panel.addEventListener("click", (event) => {
    const button = event.target.closest("[data-action]")
    // A click on the backdrop of the sheet has the dialog as its target
    if ((event.target === panel && panel.open) || event.target.closest("a") || button?.dataset.action === "close") close()
    if (!button || button.hasAttribute("aria-disabled")) return
    const line = button.closest(".goose-cart__line")
    if (!line) return
    const { action } = button.dataset
    const { title } = line.dataset
    if (action === "remove") {
      remove(line)
      find("status").textContent = title + " removed"
      return
    }
    line.dataset.quantity = Number(line.dataset.quantity) + (action === "increase" ? 1 : -1)
    update()
    find("status").textContent = title + ", quantity " + line.dataset.quantity
  })
}
