document.querySelectorAll(".goose-card-fan-deck").forEach((deck) => {
  const hand = deck.querySelector(".goose-card-fan-hand")
  const status = deck.querySelector(".goose-card-fan-status")
  const cards = [...hand.querySelectorAll("button")]
  const faces = cards.map((card) => card.querySelector(".goose-card-fan-face"))
  const labels = faces.map((face) => face.dataset.label)
  const count = hand.dataset.count === "1" ? 1 : 3
  const prompt = hand.getAttribute("aria-label")
  const replay = "Shuffle and draw again"
  hand.toggleAttribute("data-single", count === 1)

  function reset() {
    for (let i = labels.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1))
      ;[labels[i], labels[j]] = [labels[j], labels[i]]
    }
    hand.removeAttribute("data-dealt")
    hand.setAttribute("data-shuffled", "")
    hand.setAttribute("aria-label", prompt)
    status.textContent = ""
    cards.forEach((card, i) => {
      card.disabled = false
      card.removeAttribute("data-place")
      card.setAttribute("aria-label", "Card " + (i + 1))
      faces[i].textContent = ""
      faces[i].removeAttribute("data-rank")
      faces[i].removeAttribute("data-red")
    })
  }

  hand.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && hand.hasAttribute("data-dealt")) reset()
  })
  cards.forEach((button, picked) => {
    button.addEventListener("click", () => {
      if (hand.hasAttribute("data-dealt")) return reset()
      hand.setAttribute("data-dealt", "")
      hand.setAttribute("aria-label", replay)
      const result = []
      cards.forEach((card, i) => {
        const place = (i - picked + cards.length) % cards.length
        card.style.setProperty("--direction", Math.sign(i - picked))
        card.disabled = place >= count
        if (card.disabled) return
        card.dataset.place = place
        const rank = labels[i].match(/^([A-Z]|10|[0-9])/)?.[0] ?? ""
        faces[i].dataset.rank = rank
        faces[i].toggleAttribute("data-red", /[♥♦]/.test(labels[i]))
        faces[i].textContent = labels[i].slice(rank.length)
        card.setAttribute("aria-label", labels[i] + ". " + replay)
        result[place] = labels[i]
      })
      status.textContent = result.join(", ")
    })
  })
})
