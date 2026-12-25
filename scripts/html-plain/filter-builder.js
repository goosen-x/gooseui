// GooseUI Filter Builder: the chosen field decides which operators and which value control are
// offered. Conditions of a group are joined by "and", groups by "or". Every change sends a
// "filterchange" event with the whole filter and writes it in words under the form.
const operators = {
  text: { contains: "contains", is: "is", known: "is filled in", unknown: "is empty" },
  number: { gte: "is at least", lte: "is at most", is: "is", known: "is filled in", unknown: "is empty" },
  date: { gte: "is on or after", lte: "is on or before", known: "is filled in", unknown: "is empty" },
  select: { is: "is", is_not: "is not", known: "is filled in", unknown: "is empty" },
}
const withoutValue = new Set(["known", "unknown"])

for (const root of document.querySelectorAll(".goose-filter-builder")) {
  const groups = root.querySelector(".goose-filter-builder__groups")
  const result = root.querySelector(".goose-filter-builder__result")
  const blankGroup = groups.firstElementChild.cloneNode(true)
  const blankCondition = blankGroup.querySelector(".goose-filter-builder__condition").cloneNode(true)

  const part = (condition, name) => condition.querySelector(`.goose-filter-builder__${name}`)
  const chosen = (select) => select.selectedOptions[0]

  // Another field: its own operators and an empty value of the right kind
  const setField = (condition) => {
    const { type, options = "" } = chosen(part(condition, "field")).dataset
    part(condition, "operator").replaceChildren(...Object.entries(operators[type]).map(([value, text]) => new Option(text, value)))
    const control = document.createElement(type === "select" ? "select" : "input")
    control.className = "goose-filter-builder__control"
    control.setAttribute("aria-label", "Value")
    if (type === "select") control.append(...options.split("|").map((text) => new Option(text)))
    if (type === "number") control.inputMode = "decimal"
    if (type === "date") control.type = "date"
    part(condition, "value").replaceChildren(control)
  }

  const read = () =>
    [...groups.children].map((group) =>
      [...group.querySelectorAll(".goose-filter-builder__condition")].map((condition) => {
        const op = part(condition, "operator").value
        const value = part(condition, "value").firstElementChild.value
        return { field: part(condition, "field").value, op, ...(withoutValue.has(op) ? {} : { value }) }
      }),
    )

  const refresh = () => {
    for (const [index, group] of [...groups.children].entries()) {
      group.querySelector(".goose-filter-builder__legend").textContent = index ? "or" : "Where"
      for (const [at, condition] of [...group.querySelectorAll(".goose-filter-builder__condition")].entries()) {
        part(condition, "joint").textContent = at ? "and" : "Where"
        const name = chosen(part(condition, "field")).text
        part(condition, "remove").setAttribute("aria-label", `Remove condition: ${name}`)
        part(condition, "value").hidden = withoutValue.has(part(condition, "operator").value)
        part(condition, "value").firstElementChild.setAttribute("aria-label", `Value: ${name}`)
      }
    }
    const words = [...groups.children].map((group) =>
      [...group.querySelectorAll(".goose-filter-builder__condition")]
        .map((condition) => {
          const operator = part(condition, "operator")
          const value = withoutValue.has(operator.value) ? "" : ` “${part(condition, "value").firstElementChild.value}”`
          return `${chosen(part(condition, "field")).text} ${chosen(operator).text}${value}`
        })
        .join(" and "),
    )
    result.textContent = words.filter(Boolean).join(" or ") || "No conditions"
    root.dispatchEvent(new CustomEvent("filterchange", { bubbles: true, detail: read() }))
  }

  const newCondition = () => {
    const condition = blankCondition.cloneNode(true)
    part(condition, "field").selectedIndex = 0
    setField(condition)
    return condition
  }

  root.addEventListener("submit", (event) => event.preventDefault())
  root.addEventListener("input", refresh)
  root.addEventListener("change", (event) => {
    if (event.target.matches(".goose-filter-builder__field")) setField(event.target.closest(".goose-filter-builder__condition"))
    refresh()
  })
  root.addEventListener("click", (event) => {
    const button = event.target.closest("button")
    if (!button) return
    const group = button.closest(".goose-filter-builder__group")
    if (button.dataset.add) {
      const condition = newCondition()
      if (button.dataset.add === "group") {
        const next = blankGroup.cloneNode(true)
        next.querySelector(".goose-filter-builder__condition").replaceWith(condition)
        groups.append(next)
      } else button.before(condition)
      refresh()
      part(condition, "field").focus()
      return
    }
    button.closest(".goose-filter-builder__condition").remove()
    let near = group
    if (!group.querySelector(".goose-filter-builder__condition") && groups.children.length > 1) {
      near = group.previousElementSibling ?? group.nextElementSibling
      group.remove()
    }
    refresh()
    near.querySelector("[data-add]").focus()
  })

  for (const condition of groups.querySelectorAll(".goose-filter-builder__condition")) {
    const value = part(condition, "value").firstElementChild.value
    setField(condition)
    part(condition, "value").firstElementChild.value = value
  }
  refresh()
}
