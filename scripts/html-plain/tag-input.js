// GooseUI Tag Input: turns typed text and picked suggestions into chips (Enter, comma, paste),
// runs the combobox keyboard model (arrows, Home/End, Enter, Escape) and removes chips by button
// or Backspace, keeping a hidden comma-separated field and a live status in sync.
for (const root of document.querySelectorAll(".goose-tag-input")) {
  const control = root.querySelector(".goose-tag-input__control")
  const list = root.querySelector(".goose-tag-input__tags")
  const input = root.querySelector(".goose-tag-input__input")
  const listbox = root.querySelector(".goose-tag-input__suggestions")
  const value = root.querySelector(".goose-tag-input__value")
  const status = root.querySelector(".goose-tag-input__status")
  const options = listbox.dataset.options.split("|")
  const firstTag = list.querySelector(".goose-tag-input__tag")
  let active = -1

  const tags = () => [...list.querySelectorAll(".goose-tag-input__tag-text")].map((el) => el.textContent)

  const sync = () => { value.value = tags().join(",") }

  const add = (raw) => {
    const text = raw.trim()
    if (!text) return false
    if (tags().some((tag) => tag.toLowerCase() === text.toLowerCase())) {
      status.textContent = `${text} is already added.`
      return false
    }
    const tag = firstTag.cloneNode(true)
    tag.querySelector(".goose-tag-input__tag-text").textContent = text
    tag.querySelector(".goose-tag-input__remove").setAttribute("aria-label", `Remove ${text}`)
    list.append(tag)
    status.textContent = `${text} added.`
    sync()
    return true
  }

  const remove = (tag) => {
    const text = tag.querySelector(".goose-tag-input__tag-text").textContent
    tag.remove()
    status.textContent = `${text} removed.`
    sync()
    input.focus()
  }

  const close = () => {
    listbox.hidden = true
    input.setAttribute("aria-expanded", "false")
    input.removeAttribute("aria-activedescendant")
    active = -1
  }

  const highlight = (index) => {
    const items = [...listbox.querySelectorAll(".goose-tag-input__option")]
    if (!items.length) return
    active = (index + items.length) % items.length
    items.forEach((item, i) => item.setAttribute("aria-selected", String(i === active)))
    input.setAttribute("aria-activedescendant", items[active].id)
    items[active].scrollIntoView({ block: "nearest" })
  }

  const open = (showAll = false) => {
    const query = showAll ? "" : input.value.trim().toLowerCase()
    const taken = new Set(tags().map((tag) => tag.toLowerCase()))
    const matches = options.filter((option) => !taken.has(option.toLowerCase()) && option.toLowerCase().includes(query))
    listbox.replaceChildren(
      ...matches.map((option, i) => {
        const item = document.createElement("li")
        item.className = "goose-tag-input__option"
        item.id = `${listbox.id}-${i}`
        item.setAttribute("role", "option")
        item.setAttribute("aria-selected", "false")
        item.textContent = option
        return item
      }),
    )
    if (!matches.length) {
      const empty = document.createElement("li")
      empty.className = "goose-tag-input__empty"
      empty.setAttribute("role", "presentation")
      empty.textContent = input.value.trim() ? `Press Enter to add “${input.value.trim()}”` : "No more suggestions"
      listbox.append(empty)
    }
    listbox.hidden = false
    input.setAttribute("aria-expanded", "true")
    active = -1
    input.removeAttribute("aria-activedescendant")
    if (query && matches.length) highlight(0)
  }

  const commit = (text) => {
    if (add(text)) input.value = ""
    close()
  }

  input.addEventListener("input", () => {
    status.textContent = ""
    if (input.value.includes(",")) {
      const parts = input.value.split(",")
      input.value = parts.pop()
      parts.forEach(add)
    }
    if (input.value.trim()) open()
    else close()
  })

  input.addEventListener("paste", (event) => {
    const text = event.clipboardData?.getData("text") ?? ""
    if (!/[,;\n]/.test(text)) return
    event.preventDefault()
    text.split(/[,;\n]/).forEach(add)
    close()
  })

  input.addEventListener("keydown", (event) => {
    const items = listbox.querySelectorAll(".goose-tag-input__option")
    if (event.key === "ArrowDown") {
      event.preventDefault()
      if (listbox.hidden) open(true)
      highlight(active + 1)
    } else if (event.key === "ArrowUp") {
      event.preventDefault()
      if (listbox.hidden) open(true)
      highlight(active - 1)
    } else if ((event.key === "Home" || event.key === "End") && !listbox.hidden && items.length) {
      event.preventDefault()
      highlight(event.key === "Home" ? 0 : items.length - 1)
    } else if (event.key === "Enter") {
      event.preventDefault()
      commit(active >= 0 && !listbox.hidden ? items[active].textContent : input.value)
    } else if (event.key === "Escape" && !listbox.hidden) {
      event.preventDefault()
      close()
    } else if (event.key === "Backspace" && input.value === "") {
      const last = list.querySelector(".goose-tag-input__tag:last-child")
      if (last) remove(last)
    }
  })

  input.addEventListener("blur", () => setTimeout(close, 120))

  listbox.addEventListener("pointerdown", (event) => event.preventDefault())
  listbox.addEventListener("click", (event) => {
    const option = event.target.closest(".goose-tag-input__option")
    if (option) commit(option.textContent)
  })

  list.addEventListener("click", (event) => {
    const button = event.target.closest(".goose-tag-input__remove")
    if (button) remove(button.closest(".goose-tag-input__tag"))
  })

  control.addEventListener("click", (event) => {
    if (event.target === control) input.focus()
  })

  sync()
}
