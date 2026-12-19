// GooseUI Animated Timer: builds the 0-9 strips once, then only writes the current digit to
// each slot's data-v (CSS slides the strip and enlarges that digit) and the value to the hidden
// <time>. Clocks tick with the wall-clock second: data-seconds adds seconds, data-12h uses a
// 12-hour clock. data-stopwatch turns a timer into a stopwatch driven by its Start and Reset buttons.
const pad = (n) => String(n).padStart(2, "0")

function build(root, groups) {
  const face = root.querySelector(".goose-animated-timer__face")
  const fragment = document.createDocumentFragment()
  const slots = []
  for (let g = 0; g < groups; g++) {
    if (g > 0) {
      const colon = document.createElement("div")
      colon.className = "goose-animated-timer__colon"
      colon.textContent = ":"
      fragment.append(colon)
    }
    for (let i = 0; i < 2; i++) {
      const slot = document.createElement("div")
      slot.className = "goose-animated-timer__slot"
      slot.dataset.v = "0"
      const strip = document.createElement("div")
      strip.className = "goose-animated-timer__strip"
      for (let d = 0; d <= 9; d++) {
        const digit = document.createElement("div")
        digit.className = "goose-animated-timer__digit"
        digit.dataset.digit = d
        const span = document.createElement("span")
        span.textContent = d
        digit.append(span)
        strip.append(digit)
      }
      slot.append(strip)
      slots.push(slot)
      fragment.append(slot)
    }
  }
  // Slots go before the AM/PM label, if the face has one
  face.prepend(fragment)
  return slots
}

function show(slots, groups) {
  const digits = groups.join("")
  slots.forEach((slot, i) => {
    if (slot.dataset.v !== digits[i]) slot.dataset.v = digits[i]
  })
}

// Clocks
const clocks = [...document.querySelectorAll(".goose-animated-timer:not([data-stopwatch])")].map((root) => {
  const seconds = root.hasAttribute("data-seconds")
  const clock = {
    root,
    seconds,
    slots: build(root, seconds ? 3 : 2),
    text: root.querySelector(".goose-animated-timer__text"),
    period: root.querySelector(".goose-animated-timer__period"),
    format: new Intl.DateTimeFormat("en-US", {
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hourCycle: root.hasAttribute("data-12h") ? "h12" : "h23",
    }),
  }
  root.setAttribute("data-ready", "")
  return clock
})

function tick() {
  const now = new Date()
  for (const clock of clocks) {
    const parts = Object.fromEntries(clock.format.formatToParts(now).map((part) => [part.type, part.value]))
    const groups = [parts.hour, parts.minute, ...(clock.seconds ? [parts.second] : [])]
    const period = parts.dayPeriod ?? ""
    show(clock.slots, groups)
    if (clock.period) clock.period.textContent = period
    clock.text.textContent = groups.join(":") + (period ? ` ${period}` : "")
    clock.text.dateTime = `${pad(now.getHours())}:${pad(now.getMinutes())}${clock.seconds ? `:${pad(now.getSeconds())}` : ""}`
  }
  // Align ticks with the wall-clock second
  setTimeout(tick, 1000 - now.getMilliseconds())
}

if (clocks.length) tick()

// Stopwatches
for (const root of document.querySelectorAll(".goose-animated-timer[data-stopwatch]")) {
  const slots = build(root, 2)
  const text = root.querySelector(".goose-animated-timer__text")
  const scope = root.closest(".goose-animated-timer-demo__case") ?? document
  const toggle = scope.querySelector('[data-action="toggle"]')
  const reset = scope.querySelector('[data-action="reset"]')
  let elapsed = 0
  let startedAt = 0
  let timer = 0

  const render = () => {
    const total = Math.floor((elapsed + (timer ? performance.now() - startedAt : 0)) / 1000)
    const minutes = Math.floor(total / 60) % 100
    const seconds = total % 60
    const groups = [pad(minutes), pad(seconds)]
    show(slots, groups)
    text.textContent = groups.join(":")
    text.dateTime = `PT${minutes}M${seconds}S`
  }

  toggle?.addEventListener("click", () => {
    if (timer) {
      elapsed += performance.now() - startedAt
      clearInterval(timer)
      timer = 0
      toggle.textContent = "Resume"
    } else {
      startedAt = performance.now()
      timer = setInterval(render, 200)
      toggle.textContent = "Pause"
    }
    render()
  })

  reset?.addEventListener("click", () => {
    clearInterval(timer)
    timer = 0
    elapsed = 0
    if (toggle) toggle.textContent = "Start"
    render()
  })

  render()
  root.setAttribute("data-ready", "")
}
