// GooseUI Theme Toggle: toggles class="dark" on <html>, inside a View Transition of the picked look
// (skipped without the API or with reduced motion), and keeps the button label in sync with the theme.
for (const root of document.querySelectorAll(".goose-theme-toggle")) {
  const html = document.documentElement
  const button = root.querySelector(".goose-theme-toggle__button")
  const reduce = matchMedia("(prefers-reduced-motion: reduce)")
  const sync = () => button.setAttribute("aria-label", html.classList.contains("dark") ? "Switch to light mode" : "Switch to dark mode")
  sync()
  // The theme may also change elsewhere on the page
  new MutationObserver(sync).observe(html, { attributes: true, attributeFilter: ["class"] })

  button.addEventListener("click", (event) => {
    const look = root.querySelector(".goose-theme-toggle__radio:checked")?.value ?? "none"
    const apply = () => html.classList.toggle("dark")
    if (look === "none" || typeof document.startViewTransition !== "function" || reduce.matches) {
      apply()
      return
    }
    // Click point, or the button centre for keyboard activation
    const box = button.getBoundingClientRect()
    const x = event.detail > 0 ? event.clientX : box.left + box.width / 2
    const y = event.detail > 0 ? event.clientY : box.top + box.height / 2
    const dx = Math.max(x, innerWidth - x)
    const dy = Math.max(y, innerHeight - y)
    const r = look === "diamond" ? dx + dy : Math.hypot(dx, dy)
    html.style.setProperty("--goose-tt-x", `${x}px`)
    html.style.setProperty("--goose-tt-y", `${y}px`)
    html.style.setProperty("--goose-tt-r", `${Math.ceil(r)}px`)
    html.dataset.gooseThemeTransition = look
    const transition = document.startViewTransition(apply)
    transition.finished.finally(() => {
      delete html.dataset.gooseThemeTransition
      for (const name of ["--goose-tt-x", "--goose-tt-y", "--goose-tt-r"]) html.style.removeProperty(name)
    })
  })
}
