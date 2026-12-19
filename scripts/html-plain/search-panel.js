// GooseUI Search Panel: opens the palette on Ctrl/Cmd+K, filters rows by title, description and
// keywords (">" keeps only commands), highlights matches, moves through rows with the arrows and
// runs the highlighted one on Enter; falls back for browsers without Invoker Commands or closedby.
for (const root of document.querySelectorAll(".goose-search-panel")) {
  const dialog = root.querySelector(".goose-search-panel__dialog")
  const input = dialog.querySelector(".goose-search-panel__input")
  const rows = [...dialog.querySelectorAll(".goose-search-panel__row")]
  const status = root.querySelector(".goose-search-panel__status")
  const titles = rows.map((row) => row.querySelector(".goose-search-panel__row-title"))
  const plain = titles.map((title) => title.textContent)
  let active = -1

  const visible = () => rows.filter((row) => !row.hidden)

  const setActive = (row) => {
    for (const r of rows) r.setAttribute("aria-selected", String(r === row))
    active = rows.indexOf(row)
    if (row) {
      input.setAttribute("aria-activedescendant", row.id)
      row.scrollIntoView({ block: "nearest" })
    } else {
      input.removeAttribute("aria-activedescendant")
    }
  }

  const filter = () => {
    let query = input.value.trim().toLowerCase()
    const commandsOnly = query.startsWith(">")
    if (commandsOnly) query = query.slice(1).trim()
    rows.forEach((row, i) => {
      const isCommand = row.closest("[data-commands]") !== null
      const haystack = `${plain[i]} ${row.querySelector(".goose-search-panel__row-desc").textContent} ${row.dataset.keywords}`.toLowerCase()
      row.hidden = (commandsOnly && !isCommand) || (query !== "" && !haystack.includes(query))
      // Highlight the match in the title
      const at = plain[i].toLowerCase().indexOf(query)
      if (query && at >= 0) {
        const mark = document.createElement("mark")
        mark.className = "goose-search-panel__mark"
        mark.textContent = plain[i].slice(at, at + query.length)
        titles[i].replaceChildren(plain[i].slice(0, at), mark, plain[i].slice(at + query.length))
      } else {
        titles[i].textContent = plain[i]
      }
    })
    setActive(visible()[0] ?? null)
  }

  const runRow = (row) => {
    if (row.dataset.command === "theme") {
      const dark = document.documentElement.classList.toggle("dark")
      status.textContent = `Theme switched to ${dark ? "dark" : "light"}`
      dialog.close()
      return
    }
    status.textContent = `Opening ${row.querySelector(".goose-search-panel__row-title").textContent}…`
    dialog.close()
  }

  const open = () => {
    if (dialog.open) return
    dialog.showModal()
    input.focus()
  }

  input.addEventListener("input", filter)
  input.addEventListener("keydown", (event) => {
    const list = visible()
    const index = list.indexOf(rows[active])
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault()
      if (!list.length) return
      const step = event.key === "ArrowDown" ? 1 : -1
      setActive(list[(index + step + list.length) % list.length])
    } else if (event.key === "Enter" && rows[active] && !rows[active].hidden) {
      event.preventDefault()
      rows[active].click()
    }
  })

  for (const row of rows) {
    row.addEventListener("pointermove", () => setActive(row))
    row.addEventListener("click", () => runRow(row))
  }

  dialog.addEventListener("close", () => {
    input.value = ""
    filter()
  })

  document.addEventListener("keydown", (event) => {
    if (event.key.toLowerCase() === "k" && (event.metaKey || event.ctrlKey)) {
      event.preventDefault()
      dialog.open ? dialog.close() : open()
    }
  })

  if (navigator.platform.toLowerCase().includes("mac") || /Mac/.test(navigator.userAgent)) {
    root.querySelector(".goose-search-panel__trigger .goose-search-panel__kbd").textContent = "⌘K"
  }

  if ("command" in HTMLButtonElement.prototype) {
    dialog.addEventListener("command", () => requestAnimationFrame(() => input.focus()))
  } else {
    root.querySelector(".goose-search-panel__trigger").addEventListener("click", open)
  }

  if (!("closedBy" in HTMLDialogElement.prototype)) {
    dialog.addEventListener("click", (event) => {
      if (event.target === dialog) dialog.close()
    })
  }

  filter()
}
