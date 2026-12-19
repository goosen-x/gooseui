// GooseUI Bubble demo: each message gets a smiley button that opens a native popover with four
// reactions; picked reactions also show under the text. Both sets are the same toggles
// (aria-pressed, shared counts). Removing the last reaction from the row moves focus back to
// the smiley button so it is never lost. The bubble's width change is animated (FLIP). The
// composer appends outgoing messages to a connected run.
const REACTIONS = [
  ["👍", "Like"],
  ["❤️", "Love"],
  ["😂", "Funny"],
  ["🎉", "Celebrate"],
]
const SMILE =
  '<svg class="goose-bubble__icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M22 11v1a10 10 0 1 1-9-10"/><path d="M8 14s1.5 2 4 2 4-2 4-2"/><path d="M9 9h.01M15 9h.01M16 5h6M19 2v6"/></svg>'
const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)")
let uid = 0

function setupBubble(bubble, number) {
  const id = `goose-bubble-${++uid}`
  const likes = Number(bubble.dataset.likes || 0)
  const pressed = new Set()
  const content = bubble.querySelector(".goose-bubble__content")
  bubble.style.setProperty("--bubble-anchor", `--${id}`)

  const row = document.createElement("div")
  row.className = "goose-bubble__reactions"
  row.setAttribute("role", "group")
  row.setAttribute("aria-label", `Reactions to message ${number}`)
  content.after(row)

  const trigger = document.createElement("button")
  trigger.type = "button"
  trigger.className = "goose-bubble__picker-trigger"
  trigger.setAttribute("aria-label", `Add reaction to message ${number}`)
  trigger.setAttribute("popovertarget", `${id}-picker`)
  trigger.innerHTML = SMILE

  const picker = document.createElement("div")
  picker.className = "goose-bubble__picker"
  picker.id = `${id}-picker`
  picker.popover = "auto"
  picker.setAttribute("role", "group")
  picker.setAttribute("aria-label", `Add reaction to message ${number}`)
  const list = document.createElement("div")
  list.className = "goose-bubble__picker-list"
  picker.append(list)
  bubble.append(trigger, picker)
  picker.addEventListener("toggle", (event) => trigger.setAttribute("aria-expanded", String(event.newState === "open")))
  trigger.setAttribute("aria-expanded", "false")

  const make = (emoji, label) => {
    const button = document.createElement("button")
    button.type = "button"
    button.className = "goose-bubble__reaction"
    button.dataset.emoji = emoji
    button.innerHTML = `<span class="goose-bubble__emoji">${emoji}</span><span class="goose-bubble__sr">${label}</span> <span class="goose-bubble__count"></span>`
    return button
  }
  const rowButtons = REACTIONS.map(([emoji, label]) => make(emoji, label))
  const pickerButtons = REACTIONS.map(([emoji, label]) => make(emoji, label))
  row.append(...rowButtons)
  list.append(...pickerButtons)

  function render(changed) {
    REACTIONS.forEach(([emoji], i) => {
      const count = (i === 0 ? likes : 0) + Number(pressed.has(emoji))
      for (const button of [rowButtons[i], pickerButtons[i]]) {
        const counter = button.querySelector(".goose-bubble__count")
        const previous = Number(counter.textContent || count)
        button.setAttribute("aria-pressed", String(pressed.has(emoji)))
        counter.textContent = String(count)
        if (changed === emoji && previous !== count) {
          counter.removeAttribute("data-roll")
          void counter.offsetWidth // restart the animation
          counter.dataset.roll = count > previous ? "up" : "down"
        }
      }
      const shown = rowButtons[i]
      const wasHidden = shown.hidden
      shown.hidden = count === 0
      shown.toggleAttribute("data-enter", Boolean(changed) && wasHidden && !shown.hidden)
    })
    row.hidden = rowButtons.every((button) => button.hidden)
  }

  function toggle(button) {
    const emoji = button.dataset.emoji
    const from = bubble.getBoundingClientRect().width
    if (pressed.has(emoji)) pressed.delete(emoji)
    else pressed.add(emoji)
    button.dataset.pulse = button.dataset.pulse === "a" ? "b" : "a"
    render(emoji)
    if (button.hidden) trigger.focus()
    const to = bubble.getBoundingClientRect().width
    if (reduceMotion.matches || Math.abs(to - from) < 1 || typeof bubble.animate !== "function") return
    const rem = Number.parseFloat(getComputedStyle(document.documentElement).fontSize)
    bubble.getAnimations().forEach((animation) => animation.cancel())
    bubble.animate({ inlineSize: [`${from / rem}rem`, `${to / rem}rem`] }, { duration: 240, easing: "ease-out" })
  }

  bubble.addEventListener("click", (event) => {
    const button = event.target.closest(".goose-bubble__reaction")
    if (button) toggle(button)
  })
  render()
}

document.querySelectorAll(".goose-bubble-demo__card").forEach((card) => {
  const log = card.querySelector(".goose-bubble-demo__log")
  const form = card.querySelector(".goose-bubble-demo__composer")
  const input = form.querySelector(".goose-bubble-demo__input")
  const send = form.querySelector(".goose-bubble-demo__send")
  let count = 0
  log.querySelectorAll(".goose-bubble").forEach((bubble) => setupBubble(bubble, ++count))

  input.addEventListener("input", () => {
    send.disabled = !input.value.trim()
  })

  form.addEventListener("submit", (event) => {
    event.preventDefault()
    const text = input.value.trim()
    if (!text) return
    let run = log.querySelector(".goose-bubble-group--connected")
    if (!run) {
      run = document.createElement("div")
      run.className = "goose-bubble-group goose-bubble-group--connected"
      log.append(run)
    }
    const bubble = document.createElement("div")
    bubble.className = "goose-bubble"
    bubble.dataset.align = "end"
    bubble.dataset.variant = "default"
    bubble.dataset.new = ""
    const body = document.createElement("div")
    body.className = "goose-bubble__content"
    body.textContent = text
    bubble.append(body)
    run.append(bubble)
    setupBubble(bubble, ++count)
    input.value = ""
    send.disabled = true
    input.focus()
    bubble.scrollIntoView({ block: "nearest", behavior: reduceMotion.matches ? "auto" : "smooth" })
  })
})
