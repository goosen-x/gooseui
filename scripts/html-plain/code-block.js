// GooseUI Code Block: copy rebuilds the source from the text cells (no line numbers, no diff
// markers, removed lines skipped) and adds a trailing newline; Clipboard API with a textarea
// fallback. The scroller shows a fade and an arrow on each side that still has hidden code.
async function writeText(text) {
  if (window.isSecureContext && navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(text)
      return
    } catch {
      // fall through to the legacy path
    }
  }
  const active = document.activeElement
  const textarea = document.createElement("textarea")
  textarea.value = text
  textarea.setAttribute("readonly", "")
  textarea.style.position = "fixed"
  textarea.style.opacity = "0"
  document.body.append(textarea)
  textarea.select()
  let ok = false
  try {
    ok = document.execCommand("copy")
  } finally {
    textarea.remove()
    active?.focus({ preventScroll: true })
  }
  if (!ok) throw new Error("Copy is not supported")
}

const live = document.querySelector(".goose-code-block__live")

for (const block of document.querySelectorAll(".goose-code-block")) {
  const button = block.querySelector(".goose-code-block__copy")
  const labelText = button.querySelector(".goose-code-block__copy-text")
  const copyName = button.getAttribute("aria-label")
  let timer
  const source = () =>
    [...block.querySelectorAll(".goose-code-block__line:not([data-diff='removed']) .goose-code-block__text")].map((cell) => cell.textContent).join("\n") + "\n"
  const setState = (copied) => {
    button.toggleAttribute("data-copied", copied)
    if (labelText) labelText.textContent = copied ? "Code copied" : "Copy code"
    if (copyName) button.setAttribute("aria-label", copied ? button.dataset.copiedLabel : copyName)
  }
  button.addEventListener("click", async () => {
    try {
      await writeText(source())
    } catch {
      live.textContent = "Could not copy, select the code instead"
      return
    }
    setState(true)
    live.textContent = "Code copied"
    clearTimeout(timer)
    timer = setTimeout(() => {
      setState(false)
      live.textContent = ""
    }, 2000)
  })

  const scroll = block.querySelector(".goose-code-block__scroll")
  const pre = block.querySelector(".goose-code-block__pre")
  const update = () => {
    const max = pre.scrollWidth - pre.clientWidth
    scroll.toggleAttribute("data-more-left", pre.scrollLeft > 1)
    scroll.toggleAttribute("data-more-right", pre.scrollLeft < max - 1)
  }
  pre.addEventListener("scroll", update, { passive: true })
  new ResizeObserver(update).observe(pre)
  for (const arrow of block.querySelectorAll(".goose-code-block__arrow")) {
    arrow.addEventListener("click", () => {
      const smooth = !matchMedia("(prefers-reduced-motion: reduce)").matches
      pre.scrollBy({ left: Number(arrow.dataset.step) * pre.clientWidth * 0.6, behavior: smooth ? "smooth" : "auto" })
    })
  }
  update()
}
