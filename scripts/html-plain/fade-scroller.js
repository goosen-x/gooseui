// GooseUI Fade Scroller: fades and arrow visibility are CSS (scroll-driven). The script makes
// the arrows scroll by 80 % of the visible size (direction aware, smooth unless reduced motion),
// maps a vertical mouse wheel to a horizontal row, and toggles the demo chips.
for (const root of document.querySelectorAll(".goose-fade-scroller")) {
  const viewport = root.querySelector(".goose-fade-scroller__viewport")
  const vertical = root.dataset.orientation === "vertical"

  for (const arrow of root.querySelectorAll(".goose-fade-scroller__arrow")) {
    arrow.addEventListener("click", () => {
      const dir = arrow.dataset.arrow === "next" ? 1 : -1
      const behavior = matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth"
      if (vertical) viewport.scrollBy({ top: dir * viewport.clientHeight * 0.8, behavior })
      else {
        const rtl = getComputedStyle(viewport).direction === "rtl" ? -1 : 1
        viewport.scrollBy({ left: dir * rtl * viewport.clientWidth * 0.8, behavior })
      }
    })
  }

  if (!vertical) {
    viewport.addEventListener(
      "wheel",
      (event) => {
        // Only a plain vertical wheel, and only while the row can still move that way
        if (event.ctrlKey || Math.abs(event.deltaX) >= Math.abs(event.deltaY)) return
        const max = viewport.scrollWidth - viewport.clientWidth
        if (max <= 0) return
        const rtl = getComputedStyle(viewport).direction === "rtl" ? -1 : 1
        const position = Math.abs(viewport.scrollLeft)
        const forward = event.deltaY > 0
        if ((forward && position >= max - 1) || (!forward && position <= 0)) return
        event.preventDefault()
        viewport.scrollLeft += event.deltaY * rtl
      },
      { passive: false },
    )
  }
}

for (const chip of document.querySelectorAll(".goose-fade-scroller-demo__chip")) {
  chip.addEventListener("click", () => {
    chip.setAttribute("aria-pressed", String(chip.getAttribute("aria-pressed") !== "true"))
  })
}
