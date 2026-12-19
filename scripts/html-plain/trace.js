// GooseUI Trace: the demo step "Fetch source" retries on click: error -> running -> success,
// keeping the status text (announced via aria-live), the result and the button in sync.
for (const root of document.querySelectorAll(".goose-trace")) {
  const retry = root.querySelector(".goose-trace__retry")
  if (!retry) continue
  const item = retry.closest(".goose-trace__item")
  const description = item.querySelector(".goose-trace__description")
  const result = item.querySelector(".goose-trace__result")
  const states = {
    error: ["Error · request timed out", "The server did not respond within 30 seconds."],
    running: ["Running · retrying request", "Waiting for the server."],
    success: ["Success · source available", "Source loaded."],
  }

  const set = (status) => {
    item.dataset.status = status
    ;[description.textContent, result.textContent] = states[status]
    retry.disabled = status !== "error"
  }

  retry.addEventListener("click", () => {
    set("running")
    setTimeout(() => set("success"), 1200)
  })
}
