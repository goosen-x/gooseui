// GooseUI Prompt Input: Enter sends (Shift+Enter adds a line, IME composition never sends),
// files come from the picker, paste or drop and show as removable chips, the counter turns red
// past the limit, and the submit button becomes a spinner, then Stop while the fake reply streams.
const REPLIES = [
  "Good question. For a sticky header that shrinks on scroll, start with position: sticky and a scroll-driven animation on the header height. Browsers without animation-timeline keep the full-size header, which is a fine fallback. If you need the shadow to appear only after scrolling, toggle a data attribute from a tiny IntersectionObserver on a sentinel element.",
  "Here is a quick plan: 1) move the price table into its own component, 2) read the currency from the user's locale with Intl.NumberFormat, 3) cache the exchange rates for an hour on the server. That keeps the client bundle small and avoids layout shift while rates load.",
  "I looked at the screenshot. The gap comes from the inline image baseline: set display: block on the image, or vertical-align: middle. The second issue is the border on the card, which pushes the grid off by one pixel at wide sizes.",
]
const SVG = "http://www.w3.org/2000/svg"

function formatSize(bytes) {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`
  return `${(bytes / 1024 / 1024).toFixed(1)} MB`
}

function icon(paths) {
  const svg = document.createElementNS(SVG, "svg")
  svg.setAttribute("viewBox", "0 0 24 24")
  svg.setAttribute("fill", "none")
  svg.setAttribute("stroke", "currentColor")
  svg.setAttribute("stroke-width", "2")
  svg.setAttribute("stroke-linecap", "round")
  svg.setAttribute("aria-hidden", "true")
  svg.setAttribute("class", "goose-prompt-input__icon")
  for (const d of paths) {
    const path = document.createElementNS(SVG, "path")
    path.setAttribute("d", d)
    svg.append(path)
  }
  return svg
}

for (const chat of document.querySelectorAll(".goose-prompt-input-chat")) {
  const log = chat.querySelector(".goose-prompt-input-chat__log")
  const form = chat.querySelector(".goose-prompt-input")
  const textarea = form.querySelector(".goose-prompt-input__textarea")
  const fileInput = form.querySelector(".goose-prompt-input__file")
  const list = form.querySelector(".goose-prompt-input__attachments")
  const counter = form.querySelector(".goose-prompt-input__counter")
  const count = form.querySelector(".goose-prompt-input__count")
  const submit = form.querySelector(".goose-prompt-input__submit")
  const searchToggle = form.querySelector(".goose-prompt-input__pill")
  const maxLength = Number(form.dataset.maxLength)
  const maxFiles = Number(form.dataset.maxFiles)
  let files = []
  let status = "idle"
  let timer = 0
  let replyIndex = 0
  let current = null

  const overLimit = () => textarea.value.length > maxLength
  const canSend = () => (textarea.value.trim() || files.length) && !overLimit()

  function sync() {
    const length = textarea.value.length
    count.textContent = String(length)
    counter.toggleAttribute("data-over", overLimit())
    if (overLimit()) textarea.setAttribute("aria-invalid", "true")
    else textarea.removeAttribute("aria-invalid")
    form.dataset.status = status
    form.setAttribute("aria-busy", String(status !== "idle"))
    if (status === "idle") {
      submit.type = "submit"
      submit.disabled = !canSend()
      submit.setAttribute("aria-label", "Send message")
    } else {
      submit.type = "button"
      submit.disabled = status === "submitting"
      submit.setAttribute("aria-label", status === "submitting" ? "Sending" : "Stop generating")
    }
    // Fallback for browsers without field-sizing: content
    if (!CSS.supports("field-sizing", "content")) {
      textarea.style.blockSize = "auto"
      textarea.style.blockSize = `${textarea.scrollHeight}px`
    }
  }

  function renderFiles() {
    list.hidden = files.length === 0
    list.replaceChildren(
      ...files.map((entry, index) => {
        const item = document.createElement("li")
        item.className = "goose-prompt-input__chip"
        if (entry.url) {
          const image = document.createElement("img")
          image.className = "goose-prompt-input__thumb"
          image.src = entry.url
          image.alt = ""
          item.append(image)
        } else {
          const box = document.createElement("span")
          box.className = "goose-prompt-input__file-icon"
          box.append(icon(["M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z", "M14 2v6h6"]))
          item.append(box)
        }
        const text = document.createElement("span")
        text.className = "goose-prompt-input__chip-text"
        const name = document.createElement("span")
        name.className = "goose-prompt-input__chip-name"
        name.textContent = entry.file.name
        const size = document.createElement("span")
        size.className = "goose-prompt-input__chip-size"
        size.textContent = formatSize(entry.file.size)
        text.append(name, size)
        const remove = document.createElement("button")
        remove.type = "button"
        remove.className = "goose-prompt-input__remove"
        remove.setAttribute("aria-label", `Remove ${entry.file.name}`)
        remove.append(icon(["M18 6 6 18", "m6 6 12 12"]))
        remove.addEventListener("click", () => {
          if (entry.url) URL.revokeObjectURL(entry.url)
          files.splice(index, 1)
          renderFiles()
          const next = list.querySelectorAll(".goose-prompt-input__remove")[Math.min(index, files.length - 1)]
          ;(next ?? textarea).focus()
        })
        item.append(text, remove)
        return item
      }),
    )
    sync()
  }

  function addFiles(incoming) {
    const added = [...incoming].map((file) => ({
      file,
      url: file.type.startsWith("image/") ? URL.createObjectURL(file) : "",
    }))
    if (!added.length) return
    files = [...files, ...added].slice(0, maxFiles)
    renderFiles()
  }

  function addMessage(role, text, fileNames = []) {
    const message = document.createElement("p")
    message.className = `goose-prompt-input-chat__message ${
      role === "user" ? "goose-prompt-input-chat__message--user" : "goose-prompt-input-chat__message--assistant"
    }`
    if (fileNames.length) {
      const attached = document.createElement("span")
      attached.className = "goose-prompt-input-chat__files"
      attached.textContent = `Attached: ${fileNames.join(", ")}`
      message.append(attached)
    }
    message.append(document.createTextNode(text))
    log.append(message)
    log.scrollTop = log.scrollHeight
    return message
  }

  function finish() {
    clearInterval(timer)
    clearTimeout(timer)
    timer = 0
    status = "idle"
    current = null
    sync()
  }

  function stop() {
    if (current) {
      const note = document.createElement("span")
      note.className = "goose-prompt-input-chat__stopped"
      note.textContent = "(stopped)"
      current.append(note)
    }
    finish()
    textarea.focus()
  }

  function send() {
    if (status !== "idle" || !canSend()) return
    const text = textarea.value.trim()
    addMessage("user", text, files.map((entry) => entry.file.name))
    for (const entry of files) if (entry.url) URL.revokeObjectURL(entry.url)
    files = []
    textarea.value = ""
    renderFiles()
    status = "submitting"
    sync()

    const tokens = REPLIES[replyIndex++ % REPLIES.length].match(/\S+\s*/g) ?? []
    timer = setTimeout(() => {
      current = addMessage("assistant", "")
      const body = document.createTextNode("")
      current.append(body)
      status = "streaming"
      sync()
      let index = 0
      timer = setInterval(() => {
        const token = tokens[index++]
        if (token === undefined) return finish()
        body.data += token
        log.scrollTop = log.scrollHeight
      }, 45)
    }, 600)
  }

  form.addEventListener("submit", (event) => {
    event.preventDefault()
    send()
  })

  submit.addEventListener("click", () => {
    if (status === "streaming") stop()
  })

  textarea.addEventListener("input", sync)

  textarea.addEventListener("keydown", (event) => {
    if (event.key !== "Enter" || event.shiftKey || event.isComposing || event.keyCode === 229) return
    event.preventDefault()
    send()
  })

  textarea.addEventListener("paste", (event) => {
    const pasted = event.clipboardData?.files
    if (pasted?.length) {
      event.preventDefault()
      addFiles(pasted)
    }
  })

  form.querySelector(".goose-prompt-input__attach").addEventListener("click", () => fileInput.click())
  fileInput.addEventListener("change", () => {
    addFiles(fileInput.files)
    fileInput.value = ""
    textarea.focus()
  })

  let depth = 0
  form.addEventListener("dragenter", (event) => {
    if (!event.dataTransfer?.types.includes("Files")) return
    depth += 1
    form.setAttribute("data-dragging", "")
  })
  form.addEventListener("dragover", (event) => {
    if (event.dataTransfer?.types.includes("Files")) event.preventDefault()
  })
  form.addEventListener("dragleave", () => {
    depth = Math.max(0, depth - 1)
    if (!depth) form.removeAttribute("data-dragging")
  })
  form.addEventListener("drop", (event) => {
    event.preventDefault()
    depth = 0
    form.removeAttribute("data-dragging")
    addFiles(event.dataTransfer?.files ?? [])
  })

  searchToggle.addEventListener("click", () => {
    searchToggle.setAttribute("aria-pressed", String(searchToggle.getAttribute("aria-pressed") !== "true"))
  })

  sync()
}
