// GooseUI Rotary Dial: an ARIA slider; pointer drag turns the ring and snaps to the nearest item, wheel and keys (arrows, PageUp/PageDown, Home/End) step through it.
for (const dial of document.querySelectorAll(".goose-rotary-dial__dial")) {
  const labels = [...dial.querySelectorAll(".goose-rotary-dial__label")]
  const names = dial.dataset.months.split(" ")
  const value = dial.querySelector(".goose-rotary-dial__value")
  const count = labels.length
  const step = 360 / count
  const pageStep = 3
  const mod = (n, m) => ((n % m) + m) % m
  let current = Number(dial.getAttribute("aria-valuenow"))
  let rotation = -current * step
  let drag = null
  let wheel = 0

  const setRotation = (deg) => {
    rotation = deg
    dial.style.setProperty("--rotation", `${Math.round(deg * 100) / 100}deg`)
  }
  // Same angle as target (mod 360) but closest to the current one, so the ring never spins the long way
  const nearestTurn = (target) => target + Math.round((rotation - target) / 360) * 360

  const select = (index, { turn = true } = {}) => {
    const next = mod(index, count)
    if (turn) setRotation(nearestTurn(-next * step))
    if (next === current) return
    labels[current].removeAttribute("data-active")
    labels[next].setAttribute("data-active", "")
    current = next
    dial.setAttribute("aria-valuenow", String(next))
    dial.setAttribute("aria-valuetext", names[next])
    value.textContent = names[next]
  }

  const angleOf = (event) => {
    const rect = dial.getBoundingClientRect()
    return (Math.atan2(event.clientY - rect.top - rect.height / 2, event.clientX - rect.left - rect.width / 2) * 180) / Math.PI
  }

  dial.addEventListener("pointerdown", (event) => {
    if (event.button !== 0) return
    dial.setPointerCapture(event.pointerId)
    drag = { id: event.pointerId, last: angleOf(event) }
    dial.dataset.dragging = ""
  })
  dial.addEventListener("pointermove", (event) => {
    if (!drag || drag.id !== event.pointerId) return
    // atan2 jumps at ±180°, so accumulate deltas instead of absolute angles
    const angle = angleOf(event)
    let delta = angle - drag.last
    if (delta > 180) delta -= 360
    if (delta < -180) delta += 360
    drag.last = angle
    setRotation(rotation + delta)
    select(Math.round(-rotation / step), { turn: false })
  })
  const end = (event) => {
    if (!drag || drag.id !== event.pointerId) return
    drag = null
    delete dial.dataset.dragging
    const snapped = Math.round(-rotation / step)
    setRotation(-snapped * step)
    select(snapped, { turn: false })
  }
  dial.addEventListener("pointerup", end)
  dial.addEventListener("pointercancel", end)

  dial.addEventListener("wheel", (event) => {
    event.preventDefault()
    wheel += Math.abs(event.deltaY) > Math.abs(event.deltaX) ? event.deltaY : event.deltaX
    const steps = Math.trunc(wheel / 40)
    if (steps) {
      wheel -= steps * 40
      select(current + steps)
    }
  }, { passive: false })

  dial.addEventListener("keydown", (event) => {
    const moves = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1, PageUp: pageStep, PageDown: -pageStep }
    let next = null
    if (event.key in moves) next = current + moves[event.key]
    else if (event.key === "Home") next = 0
    else if (event.key === "End") next = count - 1
    if (next === null) return
    event.preventDefault()
    select(next)
  })
}
