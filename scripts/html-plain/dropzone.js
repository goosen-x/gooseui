// GooseUI Dropzone: the picker opens natively from the <label>. The script adds drag and
// drop, validates type / size / count against data-accept, data-max-size and data-max-files,
// shows the files (image previews) with Remove, and writes the list back into input.files with
// DataTransfer so a normal form submit sends exactly what is shown.
const SVG = "http://www.w3.org/2000/svg"

function formatBytes(bytes) {
  const units = ["B", "KB", "MB", "GB"]
  let size = bytes
  let unit = 0
  while (size >= 1024 && unit < units.length - 1) {
    size /= 1024
    unit += 1
  }
  return `${size >= 10 ? Math.round(size) : Number(size.toFixed(1))} ${units[unit]}`
}

function matchesAccept(file, accept) {
  if (!accept) return true
  return accept.split(",").some((raw) => {
    const rule = raw.trim().toLowerCase()
    if (rule.startsWith(".")) return file.name.toLowerCase().endsWith(rule)
    if (rule.endsWith("/*")) return file.type.startsWith(rule.slice(0, -1))
    return file.type === rule
  })
}

function svgIcon(d, className) {
  const svg = document.createElementNS(SVG, "svg")
  svg.setAttribute("viewBox", "0 0 24 24")
  svg.setAttribute("fill", "none")
  svg.setAttribute("stroke", "currentColor")
  svg.setAttribute("stroke-width", "2")
  svg.setAttribute("stroke-linecap", "round")
  svg.setAttribute("stroke-linejoin", "round")
  svg.setAttribute("aria-hidden", "true")
  svg.setAttribute("class", className)
  const path = document.createElementNS(SVG, "path")
  path.setAttribute("d", d)
  svg.append(path)
  return svg
}

function createDropzone(root) {
  const surface = root.querySelector(".goose-dropzone__surface")
  const input = root.querySelector(".goose-dropzone__input")
  const errors = root.querySelector(".goose-dropzone__errors")
  const list = root.querySelector(".goose-dropzone__list")
  const title = root.querySelector(".goose-dropzone__title[data-idle]")
  const slotImage = root.querySelector(".goose-dropzone__slot-image")
  const slotRemove = root.querySelector(".goose-dropzone__slot-remove")
  const accept = root.dataset.accept
  const maxSize = Number(root.dataset.maxSize) || 0
  const maxFiles = Number(root.dataset.maxFiles) || Infinity
  const isSlot = maxFiles === 1 && Boolean(slotImage)
  let files = []
  const urls = new Map()

  const urlFor = (file) => {
    if (!file.type.startsWith("image/")) return ""
    if (!urls.has(file)) urls.set(file, URL.createObjectURL(file))
    return urls.get(file)
  }

  function syncInput() {
    const transfer = new DataTransfer()
    for (const file of files) transfer.items.add(file)
    input.files = transfer.files
  }

  function showErrors(messages) {
    errors.replaceChildren(
      ...messages.map((text) => {
        const item = document.createElement("li")
        item.className = "goose-dropzone__error"
        item.textContent = text
        return item
      }),
    )
    if (messages.length) {
      surface.removeAttribute("data-rejected")
      void surface.offsetWidth
      surface.setAttribute("data-rejected", "")
    }
  }

  function render() {
    for (const [file, url] of urls) {
      if (!files.includes(file)) {
        URL.revokeObjectURL(url)
        urls.delete(file)
      }
    }
    if (isSlot) {
      const file = files[0]
      slotImage.hidden = !file
      slotRemove.hidden = !file
      if (file) {
        slotImage.src = urlFor(file)
        slotImage.alt = file.name
      } else slotImage.removeAttribute("src")
      return
    }
    list.replaceChildren(
      ...files.map((file, index) => {
        const item = document.createElement("li")
        item.className = "goose-dropzone__file"
        const thumb = document.createElement("span")
        thumb.className = "goose-dropzone__thumb"
        const url = urlFor(file)
        if (url) {
          const image = document.createElement("img")
          image.className = "goose-dropzone__thumb-image"
          image.src = url
          image.alt = ""
          thumb.append(image)
        } else thumb.append(svgIcon("M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7ZM14 2v5h5", "goose-dropzone__icon goose-dropzone__icon--sm"))
        const text = document.createElement("span")
        text.className = "goose-dropzone__file-text"
        const name = document.createElement("span")
        name.className = "goose-dropzone__file-name"
        name.textContent = file.name
        const size = document.createElement("span")
        size.className = "goose-dropzone__file-size"
        size.textContent = formatBytes(file.size)
        text.append(name, size)
        const remove = document.createElement("button")
        remove.type = "button"
        remove.className = "goose-dropzone__remove"
        remove.setAttribute("aria-label", `Remove ${file.name}`)
        remove.append(svgIcon("M18 6 6 18M6 6l12 12", "goose-dropzone__icon goose-dropzone__icon--sm"))
        remove.addEventListener("click", () => {
          files.splice(index, 1)
          update()
          const buttons = list.querySelectorAll(".goose-dropzone__remove")
          ;(buttons[Math.min(index, buttons.length - 1)] ?? input).focus()
        })
        item.append(thumb, text, remove)
        return item
      }),
    )
  }

  function update() {
    syncInput()
    render()
  }

  function add(incoming) {
    const messages = []
    const valid = []
    for (const file of incoming) {
      if (!matchesAccept(file, accept)) messages.push(`${file.name}: this file type is not allowed`)
      else if (maxSize && file.size > maxSize) messages.push(`${file.name} is larger than ${formatBytes(maxSize)}`)
      else if (!files.some((f) => f.name === file.name && f.size === file.size && f.lastModified === file.lastModified)) valid.push(file)
    }
    if (isSlot) files = valid.slice(0, 1).length ? valid.slice(0, 1) : files
    else {
      const room = Math.max(0, maxFiles - files.length)
      if (valid.length > room) messages.push(maxFiles === 1 ? "Only one file is allowed" : `You can add up to ${maxFiles} files`)
      files = [...files, ...valid.slice(0, room)]
    }
    showErrors(messages)
    update()
  }

  root.addFiles = add

  input.addEventListener("change", () => {
    // input.files was replaced by the picker; merge the new pick into the kept list
    const picked = [...input.files]
    if (!isSlot) syncInput()
    add(picked)
  })

  let depth = 0
  surface.addEventListener("dragenter", (event) => {
    if (!event.dataTransfer?.types.includes("Files")) return
    depth += 1
    surface.setAttribute("data-dragging", "")
    if (title) title.textContent = title.dataset.dragging
  })
  surface.addEventListener("dragover", (event) => {
    if (event.dataTransfer?.types.includes("Files")) event.preventDefault()
  })
  const leave = () => {
    depth = 0
    surface.removeAttribute("data-dragging")
    if (title) title.textContent = title.dataset.idle
  }
  surface.addEventListener("dragleave", () => {
    depth = Math.max(0, depth - 1)
    if (!depth) leave()
  })
  surface.addEventListener("drop", (event) => {
    event.preventDefault()
    leave()
    add([...(event.dataTransfer?.files ?? [])])
  })

  slotRemove?.addEventListener("click", () => {
    files = []
    showErrors([])
    update()
    input.focus()
  })
}

for (const root of document.querySelectorAll(".goose-dropzone")) createDropzone(root)

// Demo: a generated sample image and a submit that lists what the form would send
for (const form of document.querySelectorAll("[data-dropzone-form]")) {
  const zone = form.querySelector(".goose-dropzone")
  const output = form.querySelector(".goose-dropzone-demo__output")
  let sample = 1

  form.querySelector("[data-dropzone-sample]").addEventListener("click", () => {
    const canvas = document.createElement("canvas")
    canvas.width = 320
    canvas.height = 200
    const ctx = canvas.getContext("2d")
    const gradient = ctx.createLinearGradient(0, 0, 320, 200)
    gradient.addColorStop(0, `hsl(${(sample * 67) % 360} 70% 55%)`)
    gradient.addColorStop(1, `hsl(${(sample * 67 + 90) % 360} 70% 45%)`)
    ctx.fillStyle = gradient
    ctx.fillRect(0, 0, 320, 200)
    const index = sample++
    canvas.toBlob((blob) => {
      if (blob) zone.addFiles([new File([blob], `sample-${index}.png`, { type: "image/png", lastModified: Date.now() })])
    }, "image/png")
  })

  form.addEventListener("submit", (event) => {
    event.preventDefault()
    const names = new FormData(form).getAll("images").filter((file) => file.name).map((file) => file.name)
    output.textContent = names.length ? `Files ready: ${names.join(", ")}` : "Add at least one image"
  })
}
