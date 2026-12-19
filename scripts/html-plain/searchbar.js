// GooseUI Searchbar: debounces typing, runs a fake async search over European cities (with an
// optional simulated failure), renders the listbox with highlighted matches and handles the
// combobox keys: arrows, Home/End, Enter to pick, Escape to close or clear.
for (const root of document.querySelectorAll(".goose-searchbar")) {
  const input = root.querySelector(".goose-searchbar__input")
  const popup = root.querySelector(".goose-searchbar__popup")
  const list = root.querySelector(".goose-searchbar__list")
  const message = root.querySelector(".goose-searchbar__message")
  const fail = root.querySelector(".goose-searchbar__checkbox")
  const value = root.querySelector(".goose-searchbar__value")
  const live = root.querySelector('[role="status"]')
  const cities = [
    ["Amsterdam", "Netherlands", 921], ["Athens", "Greece", 643], ["Barcelona", "Spain", 1620],
    ["Berlin", "Germany", 3878], ["Bern", "Switzerland", 134], ["Bratislava", "Slovakia", 475],
    ["Brussels", "Belgium", 1222], ["Budapest", "Hungary", 1706], ["Copenhagen", "Denmark", 660],
    ["Dublin", "Ireland", 592], ["Helsinki", "Finland", 674], ["Lisbon", "Portugal", 545],
    ["Ljubljana", "Slovenia", 295], ["London", "United Kingdom", 8866], ["Madrid", "Spain", 3332],
    ["Milan", "Italy", 1371], ["Munich", "Germany", 1512], ["Oslo", "Norway", 709],
    ["Paris", "France", 2102], ["Porto", "Portugal", 232], ["Prague", "Czechia", 1357],
    ["Riga", "Latvia", 605], ["Rome", "Italy", 2749], ["Stockholm", "Sweden", 984],
    ["Tallinn", "Estonia", 457], ["Valencia", "Spain", 807], ["Vienna", "Austria", 2006],
    ["Vilnius", "Lithuania", 593], ["Warsaw", "Poland", 1863], ["Zurich", "Switzerland", 443],
  ]
  let debounce = 0
  let request = 0
  let active = -1

  // A pretend server: answers after 350 ms, or fails when the checkbox is on
  const search = (query) => new Promise((resolve, reject) => {
    setTimeout(() => {
      if (fail.checked) reject(new Error("offline"))
      const q = query.toLowerCase()
      resolve(cities.filter(([name, country]) => name.toLowerCase().includes(q) || country.toLowerCase().includes(q)).slice(0, 8))
    }, 350)
  })

  const setOpen = (open) => {
    popup.dataset.state = open ? "open" : "closed"
    input.setAttribute("aria-expanded", String(open && list.children.length > 0))
    if (!open) setActive(-1)
  }

  const setActive = (index) => {
    const items = [...list.children]
    active = items.length ? (index + items.length) % items.length : -1
    if (index < 0) active = -1
    items.forEach((item, i) => item.setAttribute("aria-selected", String(i === active)))
    if (active >= 0) {
      input.setAttribute("aria-activedescendant", items[active].id)
      items[active].scrollIntoView({ block: "nearest" })
    } else {
      input.removeAttribute("aria-activedescendant")
    }
  }

  const highlight = (text, query) => {
    const at = text.toLowerCase().indexOf(query.toLowerCase())
    const frag = document.createDocumentFragment()
    if (at < 0 || !query) {
      frag.append(text)
      return frag
    }
    const mark = document.createElement("mark")
    mark.className = "goose-searchbar__mark"
    mark.textContent = text.slice(at, at + query.length)
    frag.append(text.slice(0, at), mark, text.slice(at + query.length))
    return frag
  }

  const render = (results, query) => {
    list.replaceChildren(...results.map(([name, country, population], i) => {
      const item = document.createElement("li")
      item.className = "goose-searchbar__option"
      item.id = `searchbar-option-${i}`
      item.setAttribute("role", "option")
      item.setAttribute("aria-selected", "false")
      item.dataset.value = name
      item.style.setProperty("--i", String(i))
      const label = document.createElement("span")
      label.append(highlight(name, query))
      const meta = document.createElement("span")
      meta.className = "goose-searchbar__meta"
      meta.textContent = `${country} · ${population.toLocaleString("en-US")}k residents`
      item.append(label, meta)
      return item
    }))
    message.removeAttribute("data-error")
    message.textContent = results.length ? "" : "No cities match"
    live.textContent = results.length ? `${results.length} cities found` : "No cities match"
    setOpen(true)
    if (results.length) setActive(0)
  }

  const run = async () => {
    const query = input.value.trim()
    const id = ++request
    if (!query) {
      root.removeAttribute("data-loading")
      list.replaceChildren()
      message.textContent = ""
      setOpen(false)
      return
    }
    root.setAttribute("data-loading", "")
    try {
      const results = await search(query)
      if (id === request) render(results, query)
    } catch {
      if (id !== request) return
      list.replaceChildren()
      message.setAttribute("data-error", "")
      message.textContent = "Server did not respond"
      live.textContent = "Server did not respond"
      setOpen(true)
    } finally {
      if (id === request) root.removeAttribute("data-loading")
    }
  }

  const pick = (item) => {
    input.value = item.dataset.value
    value.textContent = item.dataset.value
    setOpen(false)
  }

  input.addEventListener("input", () => {
    clearTimeout(debounce)
    debounce = setTimeout(run, 250)
  })

  input.addEventListener("keydown", (event) => {
    const open = popup.dataset.state === "open" && list.children.length
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault()
      if (!open) {
        if (input.value.trim()) run()
        return
      }
      setActive(active + (event.key === "ArrowDown" ? 1 : -1))
    } else if ((event.key === "Home" || event.key === "End") && open && event.altKey === false && active >= 0) {
      event.preventDefault()
      setActive(event.key === "Home" ? 0 : list.children.length - 1)
    } else if (event.key === "Enter" && open && active >= 0) {
      event.preventDefault()
      pick(list.children[active])
    } else if (event.key === "Escape") {
      if (popup.dataset.state === "open") {
        event.preventDefault()
        setOpen(false)
      }
    }
  })

  input.addEventListener("focus", () => {
    if (list.children.length || message.textContent) setOpen(true)
  })
  input.addEventListener("blur", () => setTimeout(() => setOpen(false), 100))
  popup.addEventListener("pointerdown", (event) => event.preventDefault())
  list.addEventListener("click", (event) => {
    const item = event.target.closest(".goose-searchbar__option")
    if (item) pick(item)
  })
  fail.addEventListener("change", () => { if (input.value.trim()) run() })
}
