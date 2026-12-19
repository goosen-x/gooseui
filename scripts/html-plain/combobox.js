// GooseUI Combobox (ARIA 1.2 combobox + listbox). Focus stays in the input; the active option
// is announced through aria-activedescendant. Keys: ArrowDown/ArrowUp open and move (disabled
// options are skipped), Home/End, Enter picks, Escape closes (or clears the single value when
// already closed), Backspace in an empty multiple field removes the last chip, Tab closes.
// Single mode filters only by what was typed (not by the current label) and on blur keeps an
// exact match or restores the label. Values go to hidden inputs named data-name.
const CHECK = '<path d="M20 6 9 17l-5-5"/>'

function setupCombobox(root, config = {}) {
  const multiple = root.dataset.mode === "multiple"
  const allowCustom = root.hasAttribute("data-allow-custom")
  const input = root.querySelector(".goose-combobox__input")
  const content = root.querySelector(".goose-combobox__content")
  const list = root.querySelector(".goose-combobox__list")
  const status = root.querySelector(".goose-combobox__status")
  const live = root.querySelector(".goose-combobox__live")
  const values = root.querySelector(".goose-combobox__values")
  const addRow = root.querySelector(".goose-combobox__option--add")
  const topLayer = CSS.supports("anchor-name: --a") && typeof content.showPopover === "function"
  const labels = new Map()
  let selected = (root.dataset.value || "").split(",").filter(Boolean)
  let open = false
  let active = null
  let dirty = false
  let loading = false

  const options = () => [...list.querySelectorAll(".goose-combobox__option:not(.goose-combobox__option--add)")]
  const rows = () => [...list.querySelectorAll(".goose-combobox__option")].filter((row) => !row.hidden)
  const enabledRows = () => rows().filter((row) => row.getAttribute("aria-disabled") !== "true")
  const optionOf = (value) => options().find((row) => row.dataset.value === value)
  const labelOf = (value) => labels.get(value) ?? value
  const query = () => (multiple || dirty ? input.value.trim() : "")
  const remember = () => {
    for (const row of options()) {
      row.dataset.label ??= row.querySelector(".goose-combobox__text").textContent
      labels.set(row.dataset.value, row.dataset.label)
    }
  }

  function setActive(row) {
    active?.removeAttribute("data-active")
    active = row
    if (row) {
      row.setAttribute("data-active", "")
      input.setAttribute("aria-activedescendant", row.id)
      row.scrollIntoView({ block: "nearest" })
    } else input.removeAttribute("aria-activedescendant")
  }

  function highlight(row, q) {
    const label = row.dataset.label
    const text = row.querySelector(".goose-combobox__text")
    const at = q ? label.toLowerCase().indexOf(q.toLowerCase()) : -1
    if (at < 0) {
      text.textContent = label
      return
    }
    const mark = document.createElement("mark")
    mark.className = "goose-combobox__mark"
    mark.textContent = label.slice(at, at + q.length)
    text.replaceChildren(label.slice(0, at), mark, label.slice(at + q.length))
  }

  function render() {
    remember()
    const q = query()
    for (const row of options()) {
      row.hidden = config.filter !== false && Boolean(q) && !row.dataset.label.toLowerCase().includes(q.toLowerCase())
      row.setAttribute("aria-selected", String(selected.includes(row.dataset.value)))
      highlight(row, q)
    }
    if (addRow) {
      const show = allowCustom && Boolean(q) && !loading && !options().some((row) => row.dataset.label.toLowerCase() === q.toLowerCase()) && !selected.includes(q)
      addRow.hidden = !show
      if (show) addRow.querySelector(".goose-combobox__add-text").textContent = q
    }
    const count = rows().length
    const message = loading ? config.loadingMessage : count === 0 ? (config.emptyMessage?.(input.value.trim()) ?? "No results") : ""
    status.hidden = !message
    status.replaceChildren()
    if (loading) status.insertAdjacentHTML("afterbegin", '<svg class="goose-combobox__spinner" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M21 12a9 9 0 1 1-6.22-8.56"/></svg>')
    status.append(message || "")
    live.textContent = open ? message || `${count} result${count === 1 ? "" : "s"}` : ""
    if (active && (active.hidden || !list.contains(active))) setActive(null)
    if (multiple) renderChips()
    values.replaceChildren(
      ...selected.map((value) => Object.assign(document.createElement("input"), { type: "hidden", name: root.dataset.name, value })),
    )
  }

  function renderChips() {
    for (const chip of root.querySelectorAll(".goose-combobox__chip")) chip.remove()
    for (const value of selected) {
      const chip = document.createElement("span")
      chip.className = "goose-combobox__chip"
      const text = document.createElement("span")
      text.className = "goose-combobox__chip-text"
      text.textContent = labelOf(value)
      const remove = document.createElement("button")
      remove.type = "button"
      remove.tabIndex = -1
      remove.className = "goose-combobox__chip-remove"
      remove.setAttribute("aria-label", `Remove ${labelOf(value)}`)
      remove.innerHTML = '<svg class="goose-combobox__chip-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M18 6 6 18M6 6l12 12"/></svg>'
      remove.addEventListener("mousedown", (event) => event.preventDefault())
      remove.addEventListener("click", () => {
        commit(selected.filter((v) => v !== value))
        input.focus()
      })
      chip.append(text, remove)
      input.before(chip)
    }
  }

  function commit(next) {
    selected = next
    render()
    root.dispatchEvent(new CustomEvent("goose-combobox-change", { bubbles: true, detail: multiple ? [...selected] : selected[0] ?? "" }))
  }

  function openList() {
    if (open) return
    open = true
    root.setAttribute("data-open", "")
    input.setAttribute("aria-expanded", "true")
    if (topLayer) content.showPopover()
    render()
    setActive(rows().find((row) => selected.includes(row.dataset.value)) ?? null)
  }

  function closeList() {
    if (!open) return
    open = false
    root.removeAttribute("data-open")
    input.setAttribute("aria-expanded", "false")
    if (topLayer && content.matches(":popover-open")) content.hidePopover()
    setActive(null)
    live.textContent = ""
  }

  function step(dir) {
    const list = enabledRows()
    if (!list.length) return
    const at = list.indexOf(active)
    setActive(list[at < 0 ? (dir > 0 ? 0 : list.length - 1) : (at + dir + list.length) % list.length])
  }

  function choose(row) {
    const value = row === addRow ? query() : row.dataset.value
    if (multiple) {
      const had = selected.includes(value)
      if (input.value) input.value = ""
      commit(had ? selected.filter((v) => v !== value) : [...selected, value])
      setActive(optionOf(value) ?? null)
      return
    }
    dirty = false
    input.value = labelOf(value)
    commit([value])
    closeList()
  }

  input.addEventListener("input", () => {
    dirty = true
    openList()
    config.onInput?.(input.value)
    render()
    if (query()) setActive(enabledRows()[0] ?? null)
  })

  input.addEventListener("keydown", (event) => {
    switch (event.key) {
      case "ArrowDown":
      case "ArrowUp":
        event.preventDefault()
        if (!open) {
          openList()
          if (!active && !event.altKey) step(event.key === "ArrowDown" ? 1 : -1)
        } else step(event.key === "ArrowDown" ? 1 : -1)
        break
      case "Home":
      case "End":
        if (!open || !enabledRows().length) return
        event.preventDefault()
        setActive(event.key === "Home" ? enabledRows()[0] : enabledRows().at(-1))
        break
      case "Enter":
        if (!open) return
        event.preventDefault()
        if (active) choose(active)
        else if (allowCustom && query()) choose(addRow)
        break
      case "Escape":
        if (open) {
          event.preventDefault()
          closeList()
        } else if (!multiple && input.value) {
          event.preventDefault()
          input.value = ""
          dirty = true
          commit([])
        }
        break
      case "Backspace":
        if (multiple && input.value === "" && selected.length) commit(selected.slice(0, -1))
        break
      case "Tab":
        closeList()
        break
    }
  })

  input.addEventListener("click", () => (open ? closeList() : openList()))

  input.addEventListener("blur", () => {
    closeList()
    if (multiple) {
      input.value = ""
      render()
      return
    }
    if (!dirty) return
    dirty = false
    const typed = input.value.trim()
    const match = options().find((row) => row.dataset.label.toLowerCase() === typed.toLowerCase() && row.getAttribute("aria-disabled") !== "true")
    if (!typed) {
      if (selected.length) commit([])
    } else if (match) {
      input.value = match.dataset.label
      if (selected[0] !== match.dataset.value) commit([match.dataset.value])
    } else input.value = selected[0] ? labelOf(selected[0]) : ""
    render()
  })

  // Clicks on the frame focus the input; clicks in the list never steal focus
  root.addEventListener("mousedown", (event) => {
    if (event.target !== root && !event.target.closest(".goose-combobox__chevron")) return
    event.preventDefault()
    input.focus()
    openList()
  })
  content.addEventListener("mousedown", (event) => event.preventDefault())
  list.addEventListener("click", (event) => {
    const row = event.target.closest(".goose-combobox__option")
    if (row && row.getAttribute("aria-disabled") !== "true") choose(row)
  })
  list.addEventListener("pointermove", (event) => {
    const row = event.target.closest(".goose-combobox__option")
    if (row && row !== active && row.getAttribute("aria-disabled") !== "true") setActive(row)
  })

  // Avatars fall back to initials when the photo fails
  for (const img of root.querySelectorAll(".goose-combobox__avatar-img")) {
    img.addEventListener("error", () => img.remove(), { once: true })
  }

  remember()
  if (!multiple && selected[0]) input.value = labelOf(selected[0])
  render()

  return {
    setOptions(items) {
      list.replaceChildren(
        ...items.map(({ value, label }, i) => {
          const row = document.createElement("div")
          row.className = "goose-combobox__option"
          row.id = `${list.id}-${i}`
          row.setAttribute("role", "option")
          row.dataset.value = value
          row.dataset.label = label
          row.innerHTML = `<span class="goose-combobox__option-text"><span class="goose-combobox__text"></span></span><svg class="goose-combobox__check" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${CHECK}</svg>`
          return row
        }),
      )
      render()
      if (open && enabledRows().length && input.value.trim()) setActive(enabledRows()[0])
    },
    setLoading(value) {
      loading = value
      render()
    },
  }
}

// Echo the value next to single comboboxes
document.addEventListener("goose-combobox-change", (event) => {
  const echo = event.target.closest(".goose-combobox-demo__field")?.querySelector("[data-echo]")
  if (echo) echo.textContent = event.detail || "none"
})

const [framework, tags, city, notify] = document.querySelectorAll(".goose-combobox")
setupCombobox(framework)
setupCombobox(tags)
setupCombobox(notify)

const form = tags.closest("form")
form.addEventListener("submit", (event) => {
  event.preventDefault()
  form.querySelector(".goose-combobox-demo__output").textContent = JSON.stringify({ tags: new FormData(form).getAll("tags") })
})

// Async search: debounce 200 ms, then a fake 600 ms request; stale answers are dropped
const cities = ["Amsterdam", "Athens", "Auckland", "Austin", "Barcelona", "Berlin", "Bogotá", "Boston", "Brussels", "Buenos Aires", "Cairo", "Cape Town", "Chicago", "Copenhagen", "Dublin", "Edinburgh", "Helsinki", "Istanbul", "Lisbon", "London", "Los Angeles", "Madrid", "Melbourne", "Mexico City", "Montreal", "Mumbai", "Munich", "Nairobi", "New York", "Oslo", "Paris", "Prague", "Reykjavík", "Rome", "San Francisco", "São Paulo", "Seoul", "Singapore", "Stockholm", "Sydney", "Tokyo", "Toronto", "Vienna", "Warsaw", "Zürich"]
const searchCities = (q) =>
  new Promise((resolve) =>
    setTimeout(() => resolve(cities.filter((c) => c.toLowerCase().includes(q.toLowerCase())).slice(0, 8).map((c) => ({ value: c.toLowerCase(), label: c }))), 600),
  )
let request = 0
let debounce
const cityBox = setupCombobox(city, {
  filter: false,
  loadingMessage: "Searching cities…",
  emptyMessage: (text) => (text ? "No city found" : "Type to search"),
  onInput(text) {
    const q = text.trim()
    const id = ++request
    clearTimeout(debounce)
    if (!q) {
      cityBox.setLoading(false)
      cityBox.setOptions([])
      return
    }
    cityBox.setLoading(true)
    debounce = setTimeout(async () => {
      const found = await searchCities(q)
      if (id !== request) return
      cityBox.setLoading(false)
      cityBox.setOptions(found)
    }, 200)
  },
})
