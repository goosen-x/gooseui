// GooseUI Data Table controller. The rows are already in the markup: sorting moves the <tr>
// nodes (none → ascending → descending → none), search and paging only set data attributes,
// selection stays native checkboxes (form field "selected"). Select-all works on the rows of
// the current page and shows the mixed state. The wide table measures its pinned columns and
// shows edge fades and arrow buttons on the side that still has hidden columns.
const collator = new Intl.Collator(undefined, { numeric: true, sensitivity: "base" })
const money = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 })

for (const root of document.querySelectorAll(".goose-data-table")) {
  const table = root.querySelector(".goose-data-table__table")
  const body = root.querySelector(".goose-data-table__body")
  const noMatch = root.querySelector(".goose-data-table__nomatch")
  const rows = [...body.rows]
  rows.forEach((row, index) => (row.dataset.index = String(index)))
  const search = root.querySelector(".goose-data-table__search-input")
  const pageSelect = root.querySelector(".goose-data-table__page-select")
  const range = root.querySelector(".goose-data-table__range")
  const [prevPage, nextPage] = root.querySelectorAll(".goose-data-table__page-button")
  const selectAll = root.querySelector(".goose-data-table__check--all")
  const status = root.querySelector(".goose-data-table__status")
  const paged = Boolean(pageSelect)
  let pageSize = Number(root.dataset.pageSize || rows.length)
  let page = 0
  let query = ""

  const visibleRows = () => rows.filter((row) => !row.hasAttribute("data-filtered-out") && !row.hasAttribute("data-page-hidden"))
  const checkOf = (row) => row.querySelector(".goose-data-table__check")
  const selectedRows = () => rows.filter((row) => checkOf(row)?.checked)

  function syncSelection() {
    const onPage = visibleRows()
    const checked = onPage.filter((row) => checkOf(row).checked).length
    if (selectAll) {
      selectAll.checked = onPage.length > 0 && checked === onPage.length
      selectAll.indeterminate = checked > 0 && checked < onPage.length
    }
    const chosen = selectedRows()
    const count = root.querySelector(".goose-data-table__count-value")
    const total = root.querySelector(".goose-data-table__total")
    if (count) count.textContent = String(chosen.length)
    if (total) total.textContent = money.format(chosen.reduce((sum, row) => sum + Number(row.cells[row.cells.length - 1].dataset.value || 0), 0))
  }

  function update() {
    const matches = rows.filter((row) => {
      const hit = !query || row.textContent.toLowerCase().includes(query)
      row.toggleAttribute("data-filtered-out", !hit)
      return hit
    })
    // Rows in their current DOM order decide which page they land on
    const ordered = [...body.rows].filter((row) => matches.includes(row))
    const pages = Math.max(1, Math.ceil(ordered.length / pageSize))
    page = Math.min(page, pages - 1)
    ordered.forEach((row, i) => row.toggleAttribute("data-page-hidden", paged && Math.floor(i / pageSize) !== page))
    if (noMatch) noMatch.hidden = ordered.length > 0
    if (range) {
      const from = ordered.length ? page * pageSize + 1 : 0
      const to = Math.min(ordered.length, (page + 1) * pageSize)
      range.textContent = `${from}–${to} of ${ordered.length}`
    }
    if (prevPage) {
      prevPage.disabled = page === 0
      nextPage.disabled = page >= pages - 1
    }
    syncSelection()
  }

  // Sorting
  for (const button of root.querySelectorAll(".goose-data-table__sort")) {
    button.addEventListener("click", () => {
      const th = button.closest("th")
      const column = th.cellIndex
      const current = th.getAttribute("aria-sort")
      const next = current === "none" ? "ascending" : current === "ascending" ? "descending" : "none"
      for (const other of table.querySelectorAll("th[aria-sort]")) other.setAttribute("aria-sort", "none")
      th.setAttribute("aria-sort", next)
      const numeric = th.dataset.type === "number"
      const sign = next === "descending" ? -1 : 1
      const sorted = [...rows].sort((a, b) => {
        if (next === "none") return Number(a.dataset.index) - Number(b.dataset.index)
        const x = a.cells[column].dataset.value ?? a.cells[column].textContent
        const y = b.cells[column].dataset.value ?? b.cells[column].textContent
        return sign * (numeric ? Number(x) - Number(y) : collator.compare(x, y)) || Number(a.dataset.index) - Number(b.dataset.index)
      })
      body.append(...sorted)
      update()
    })
  }

  search?.addEventListener("input", () => {
    query = search.value.trim().toLowerCase()
    page = 0
    update()
  })

  pageSelect?.addEventListener("change", () => {
    pageSize = Number(pageSelect.value)
    page = 0
    update()
  })

  for (const button of [prevPage, nextPage].filter(Boolean)) {
    button.addEventListener("click", () => {
      page += Number(button.dataset.pageStep)
      update()
      // Keep focus on a usable button when the edge disables this one
      if (button.disabled) (button === prevPage ? nextPage : prevPage).focus()
      root.querySelector(".goose-data-table__scroll").scrollTop = 0
    })
  }

  // Selection
  body.addEventListener("change", syncSelection)
  selectAll?.addEventListener("change", () => {
    for (const row of visibleRows()) checkOf(row).checked = selectAll.checked
    syncSelection()
  })

  root.querySelector(".goose-data-table__bulk")?.addEventListener("click", (event) => {
    const action = event.target.closest("[data-action]")?.dataset.action
    if (!action) return
    const chosen = selectedRows()
    if (action === "clear") {
      for (const row of chosen) checkOf(row).checked = false
      syncSelection()
      status.textContent = "Selection cleared"
      ;(selectAll?.checkVisibility() ? selectAll : search)?.focus()
      return
    }
    if (action === "remind") {
      status.textContent = `Reminder queued for ${chosen.length} ${chosen.length === 1 ? "invoice" : "invoices"}`
      return
    }
    // Export CSV: a real file from the selected rows
    const quote = (text) => `"${text.replace(/"/g, '""')}"`
    const header = ["Invoice", "Client", "Email", "Status", "Due date", "Amount"]
    const lines = chosen.map((row) => {
      const [, number, client, state, due, amount] = row.cells
      return [number.dataset.value, client.dataset.value, client.querySelector(".goose-data-table__email").textContent, state.dataset.value, due.dataset.value, amount.dataset.value].map(quote).join(",")
    })
    const url = URL.createObjectURL(new Blob([[header.map(quote).join(","), ...lines].join("\n")], { type: "text/csv" }))
    const link = document.createElement("a")
    link.href = url
    link.download = "invoices.csv"
    link.click()
    setTimeout(() => URL.revokeObjectURL(url), 1000)
    status.textContent = `Exported ${chosen.length} ${chosen.length === 1 ? "row" : "rows"} to invoices.csv`
  })

  // Horizontal overflow: fades, arrows and pinned widths
  const scroller = root.querySelector(".goose-data-table__scroll")
  const pinStart = [...table.querySelectorAll("thead [data-pin='select'], thead [data-pin='first']")]
  const pinEnd = table.querySelector("thead [data-pin='last']")
  const rem = (px) => `${px / parseFloat(getComputedStyle(document.documentElement).fontSize)}rem`
  function measure() {
    const max = scroller.scrollWidth - scroller.clientWidth
    const x = Math.abs(scroller.scrollLeft) // negative in RTL
    root.toggleAttribute("data-overflow", max > 1)
    root.toggleAttribute("data-at-start", x <= 1)
    root.toggleAttribute("data-at-end", x >= max - 1)
    root.style.setProperty("--dt-pin-start", rem(pinStart.reduce((sum, cell) => sum + cell.offsetWidth, 0)))
    root.style.setProperty("--dt-pin-end", rem((pinEnd?.offsetWidth || 0) + scroller.offsetWidth - scroller.clientWidth))
    root.style.setProperty("--dt-hbar", rem(scroller.offsetHeight - scroller.clientHeight))
  }
  scroller.addEventListener("scroll", measure, { passive: true })
  new ResizeObserver(measure).observe(scroller)

  const step = () => Math.max(160, scroller.clientWidth * 0.6)
  const rtl = () => getComputedStyle(root).direction === "rtl"
  for (const arrow of root.querySelectorAll(".goose-data-table__arrow")) {
    arrow.addEventListener("click", () => {
      const smooth = !matchMedia("(prefers-reduced-motion: reduce)").matches
      scroller.scrollBy({ left: Number(arrow.dataset.scrollStep) * step() * (rtl() ? -1 : 1), behavior: smooth ? "smooth" : "auto" })
    })
  }

  root.setAttribute("data-ready", "")
  update()
  measure()
}
