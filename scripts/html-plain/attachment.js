// GooseUI Attachment demo.
// 1) Comment: Remove hides the card (hidden + inert) and shows an undo row; focus moves to
//    "Restore file" and back, and the comment's height change is animated (FLIP).
// 2) Uploads: picked files become attachment cards (image preview via object URL) and go
//    through uploading (determinate progress) → processing (indeterminate) → done. Files over
//    5 MB fail with a size error; "Drop the connection" makes the next upload fail with Retry.
//    Nothing leaves the page.
const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)")
const LIMIT = 5 * 1024 * 1024
const ICONS = {
  file: '<svg class="goose-attachment__file-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z"/><path d="M14 2v4a2 2 0 0 0 2 2h4"/></svg>',
  remove: '<svg class="goose-attachment__icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18 6 6 18M6 6l12 12"/></svg>',
  retry: '<svg class="goose-attachment__icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/></svg>',
}

const formatSize = (bytes) => {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / 1024 / 1024).toFixed(1)} MB`
}
const extension = (name) => (name.includes(".") ? name.split(".").pop().toUpperCase() : "FILE")

// Animate an element's height from its current size to whatever change() produces.
function animateHeight(element, change) {
  const from = element.getBoundingClientRect().height
  change()
  const to = element.getBoundingClientRect().height
  if (reduceMotion.matches || Math.abs(to - from) < 1 || typeof element.animate !== "function") return
  const rem = Number.parseFloat(getComputedStyle(document.documentElement).fontSize)
  element.getAnimations().forEach((animation) => animation.cancel())
  element.animate({ blockSize: [`${from / rem}rem`, `${to / rem}rem`] }, { duration: 280, easing: "cubic-bezier(.22,1,.36,1)" })
}

/* 1) Comment with remove / restore */
for (const comment of document.querySelectorAll(".goose-attachment-demo__comment")) {
  const card = comment.querySelector(".goose-attachment")
  const removed = comment.querySelector(".goose-attachment-demo__removed")
  const remove = comment.querySelector(".goose-attachment-demo__remove")
  const restore = comment.querySelector(".goose-attachment-demo__restore")
  const setRemoved = (value) => {
    animateHeight(comment, () => {
      card.hidden = value
      card.inert = value
      removed.hidden = !value
    })
    ;(value ? restore : remove).focus({ preventScroll: true })
  }
  remove.addEventListener("click", () => setRemoved(true))
  restore.addEventListener("click", () => setRemoved(false))
}

/* 2) Uploads */
for (const uploader of document.querySelectorAll(".goose-attachment-demo__uploader")) {
  const input = uploader.querySelector(".goose-attachment-demo__input")
  const drop = uploader.querySelector(".goose-attachment-demo__drop")
  const list = uploader.querySelector(".goose-attachment-group")
  const live = uploader.querySelector(".goose-attachment-demo__live")
  const picker = uploader.querySelector(".goose-attachment-demo__picker")
  const announce = (text) => {
    live.textContent = ""
    requestAnimationFrame(() => {
      live.textContent = text
    })
  }

  function addFile(file) {
    const card = document.createElement("div")
    card.className = "goose-attachment"
    card.setAttribute("role", "listitem")
    const url = file.type.startsWith("image/") ? URL.createObjectURL(file) : ""
    const media = url
      ? `<img class="goose-attachment__preview" src="${url}" alt="">`
      : ICONS.file
    card.innerHTML = `<div class="goose-attachment__row">`
      + `<div class="goose-attachment__media${url ? "" : " goose-attachment__media--icon"}">${media}</div>`
      + `<div class="goose-attachment__content"><div class="goose-attachment__title"></div><p class="goose-attachment__description"></p></div>`
      + `<div class="goose-attachment__actions"></div></div>`
      + `<p class="goose-attachment__status"></p>`
      + `<progress class="goose-attachment__progress" max="100"></progress>`
      + `<p class="goose-attachment__error"></p>`
    const title = card.querySelector(".goose-attachment__title")
    title.textContent = file.name
    title.title = file.name
    card.querySelector(".goose-attachment__description").textContent = `${extension(file.name)} · ${formatSize(file.size)}`
    const status = card.querySelector(".goose-attachment__status")
    const progress = card.querySelector(".goose-attachment__progress")
    const error = card.querySelector(".goose-attachment__error")
    const actions = card.querySelector(".goose-attachment__actions")
    progress.setAttribute("aria-label", `Upload progress: ${file.name}`)

    const retry = document.createElement("button")
    retry.type = "button"
    retry.className = "goose-attachment__action"
    retry.innerHTML = `${ICONS.retry}Retry`
    retry.setAttribute("aria-label", `Retry ${file.name}`)
    const remove = document.createElement("button")
    remove.type = "button"
    remove.className = "goose-attachment__action goose-attachment__action--icon"
    remove.innerHTML = ICONS.remove
    actions.append(remove)

    let timer = 0
    const set = (state) => {
      card.dataset.status = state
      card.setAttribute("aria-busy", String(state === "uploading" || state === "processing"))
      progress.hidden = !(state === "uploading" || state === "processing")
      error.hidden = state !== "error"
      retry.hidden = state !== "error"
      remove.setAttribute("aria-label", `${state === "uploading" || state === "processing" ? "Cancel upload of" : "Remove"} ${file.name}`)
    }

    function upload() {
      clearInterval(timer)
      const failAt = file.size > LIMIT ? 35 : drop.checked ? 60 : Infinity
      const reason = file.size > LIMIT ? "File is larger than 5 MB." : "Connection lost. Check your network and retry."
      drop.checked = false
      let value = 0
      set("uploading")
      progress.value = 0
      status.textContent = "Uploading… 0%"
      timer = setInterval(() => {
        value = Math.min(100, value + 6 + Math.random() * 14)
        if (value >= failAt) {
          clearInterval(timer)
          set("error")
          status.textContent = `Stopped at ${Math.round(failAt)}%`
          error.textContent = reason
          announce(`${file.name}: upload failed. ${reason}`)
          if (file.size <= LIMIT && !retry.isConnected) actions.prepend(retry)
          return
        }
        progress.value = value
        status.textContent = `Uploading… ${Math.round(value)}%`
        if (value < 100) return
        clearInterval(timer)
        set("processing")
        progress.removeAttribute("value") // indeterminate
        status.textContent = "Processing…"
        timer = setTimeout(() => {
          set("done")
          status.textContent = "Uploaded"
          announce(`${file.name} uploaded`)
        }, 900)
      }, 220)
    }

    retry.addEventListener("click", () => {
      upload()
      remove.focus()
    })
    remove.addEventListener("click", () => {
      clearInterval(timer)
      clearTimeout(timer)
      const cards = [...list.children]
      const next = cards[cards.indexOf(card) + 1] ?? cards[cards.indexOf(card) - 1]
      if (url) URL.revokeObjectURL(url)
      card.remove()
      announce(`${file.name} removed`)
      const target = next?.querySelector(".goose-attachment__action--icon")
      if (target) target.focus()
      else picker.querySelector("input").focus()
    })

    list.append(card)
    upload()
  }

  input.addEventListener("change", () => {
    for (const file of input.files) addFile(file)
    input.value = "" // the same file can be picked again
  })
}
