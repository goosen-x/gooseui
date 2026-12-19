// GooseUI Select: the demo form prints its FormData on submit instead of leaving the page;
// the selects themselves need no script.
for (const form of document.querySelectorAll(".goose-select")) {
  const output = form.querySelector(".goose-select__output")
  form.addEventListener("submit", (event) => {
    event.preventDefault()
    output.textContent = JSON.stringify(Object.fromEntries(new FormData(form)))
  })
  form.addEventListener("reset", () => {
    output.textContent = "Submit to see the form data"
  })
}
