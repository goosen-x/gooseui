// GooseUI Theme Customizer: applies the chosen mode to <html> (class "dark"), follows the system
// setting for "System", and remembers mode and accent in localStorage when it is available.
for (const root of document.querySelectorAll(".goose-theme-customizer")) {
  const form = root.querySelector(".goose-theme-customizer__pill")
  const system = matchMedia("(prefers-color-scheme: dark)")
  const read = (key) => { try { return localStorage.getItem(key) } catch { return null } }
  const write = (key, value) => { try { localStorage.setItem(key, value) } catch {} }

  const apply = () => {
    const mode = form.elements.mode.value
    const dark = mode === "dark" || (mode === "system" && system.matches)
    document.documentElement.classList.toggle("dark", dark)
    document.documentElement.dataset.themeColor = form.elements.color.value
  }

  for (const [name, key] of [["mode", "theme-mode"], ["color", "theme-color"]]) {
    const saved = read(key)
    const input = saved && form.querySelector(`input[name="${name}"][value="${saved}"]`)
    if (input) input.checked = true
  }

  form.addEventListener("change", (event) => {
    write(event.target.name === "mode" ? "theme-mode" : "theme-color", event.target.value)
    apply()
  })
  system.addEventListener("change", apply)
  // Only take over the page theme once the visitor picks something or a choice was saved
  if (read("theme-mode")) apply()
}
