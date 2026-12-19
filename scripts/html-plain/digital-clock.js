// GooseUI Digital Clock: builds the digits once from the template, then every second writes
// the time into each digit's data-d (CSS lights the segments) and into the hidden <time>.
// data-seconds shows seconds, data-12h uses a 12-hour clock, data-zone an IANA time zone.
const template = document.querySelector(".goose-digital-clock__template")
const clocks = [...document.querySelectorAll(".goose-digital-clock")].map((root) => {
  const seconds = root.hasAttribute("data-seconds")
  const groups = seconds ? 3 : 2
  const digits = []
  const fragment = document.createDocumentFragment()
  for (let group = 0; group < groups; group++) {
    if (group > 0) fragment.append(template.content.querySelector(".goose-digital-clock__colon").cloneNode(true))
    for (let i = 0; i < 2; i++) {
      const digit = template.content.querySelector(".goose-digital-clock__digit").cloneNode(true)
      digits.push(digit)
      fragment.append(digit)
    }
  }
  const text = root.querySelector(".goose-digital-clock__text")
  text.after(fragment)
  root.setAttribute("data-ready", "")
  const format = new Intl.DateTimeFormat("en-GB", {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hourCycle: root.hasAttribute("data-12h") ? "h12" : "h23",
    timeZone: root.dataset.zone,
  })
  return { root, digits, text, seconds, format }
})

function tick() {
  const now = new Date()
  for (const clock of clocks) {
    const parts = Object.fromEntries(clock.format.formatToParts(now).map((part) => [part.type, part.value]))
    const groups = [parts.hour, parts.minute, ...(clock.seconds ? [parts.second] : [])]
    const value = groups.join("")
    clock.digits.forEach((digit, i) => {
      if (digit.dataset.d !== value[i]) digit.dataset.d = value[i]
    })
    clock.text.textContent = groups.join(":")
    clock.text.dateTime = `${parts.hour}:${parts.minute}${clock.seconds ? `:${parts.second}` : ""}`
  }
}

tick()
// Align ticks to the start of each second
setTimeout(() => {
  tick()
  setInterval(tick, 1000)
}, 1000 - (Date.now() % 1000))
