// GooseUI Repeater: adds, removes and moves rows. A new row is a copy of the first one with
// empty fields. Titles follow the "title" field, focus stays on a sensible control after every
// change, and a live status says what happened. Folding itself is native <details>.
for (const root of document.querySelectorAll(".goose-repeater")) {
  const list = root.querySelector(".goose-repeater__list")
  const addButton = root.querySelector(".goose-repeater__add")
  const empty = root.querySelector(".goose-repeater__empty")
  const status = root.querySelector(".goose-repeater__status")
  const max = Number(root.dataset.max || Infinity)
  const blank = list.firstElementChild.cloneNode(true)
  for (const input of blank.querySelectorAll("input")) input.removeAttribute("value")

  const rows = () => [...list.children]
  const button = (row, name) => row.querySelector(`[data-${name}]`)

  const refresh = () => {
    const all = rows()
    all.forEach((row, index) => {
      const title = row.querySelector("[name=title]").value.trim() || `Row ${index + 1}`
      row.querySelector(".goose-repeater__number").textContent = String(index + 1)
      row.querySelector(".goose-repeater__title").textContent = title
      const [up, down] = row.querySelectorAll("[data-move]")
      up.disabled = index === 0
      down.disabled = index === all.length - 1
      up.setAttribute("aria-label", `Move up: ${title}`)
      down.setAttribute("aria-label", `Move down: ${title}`)
      button(row, "remove").setAttribute("aria-label", `Remove: ${title}`)
    })
    empty.hidden = all.length > 0
    addButton.hidden = all.length >= max
  }

  addButton.addEventListener("click", () => {
    const row = blank.cloneNode(true)
    list.append(row)
    row.querySelector("details").open = true
    refresh()
    status.textContent = `Row ${rows().length} added`
    row.querySelector("input").focus()
  })

  list.addEventListener("input", refresh)
  list.addEventListener("click", (event) => {
    const pressed = event.target.closest("button")
    if (!pressed) return
    const row = pressed.closest(".goose-repeater__row")
    const index = rows().indexOf(row)
    if (pressed.dataset.move) {
      const step = Number(pressed.dataset.move)
      const other = rows()[index + step]
      if (step < 0) other.before(row)
      else other.after(row)
      refresh()
      status.textContent = `Row moved to position ${index + step + 1}`
      // At the edge the pressed button turns off, the opposite one takes the focus
      const target = pressed.disabled ? row.querySelector("[data-move]:enabled") : pressed
      target?.focus()
      return
    }
    const near = rows()[index + 1] ?? rows()[index - 1]
    row.remove()
    refresh()
    status.textContent = `Row ${index + 1} removed`
    if (near) near.querySelector("summary").focus()
    else addButton.focus()
  })

  refresh()
}
