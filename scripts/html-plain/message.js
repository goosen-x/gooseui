// GooseUI Message: the Save action is a toggle button (aria-pressed). Its visible word stays
// at the start of the accessible name ("Save Anna's message" / "Saved Anna's message"), and a
// polite status confirms the bookmark.
for (const button of document.querySelectorAll("[data-message-save]")) {
  const label = button.querySelector(".goose-message__action-label")
  const status = button.closest(".goose-message__footer").querySelector('[role="status"]')
  button.addEventListener("click", () => {
    const saved = button.getAttribute("aria-pressed") !== "true"
    button.setAttribute("aria-pressed", String(saved))
    label.textContent = saved ? "Saved" : "Save"
    status.textContent = saved ? "Added to bookmarks" : "Removed from bookmarks"
  })
}
