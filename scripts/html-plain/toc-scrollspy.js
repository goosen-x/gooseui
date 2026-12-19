// GooseUI TOC Scrollspy: marks the outline link of the section being read with
// aria-current="location", measured against the scroll area (the last heading above its top line).
for (const root of document.querySelectorAll(".goose-toc-scrollspy")) {
  const links = [...root.querySelectorAll(".goose-toc-scrollspy__link")]
  const headings = links.map((link) => root.querySelector(link.getAttribute("href")))
  const nav = root.querySelector(".goose-toc-scrollspy__nav")
  let frame = 0

  const update = () => {
    frame = 0
    const top = root.getBoundingClientRect().top
    // On narrow screens the sticky outline sits above the text and covers part of it
    const covered = getComputedStyle(nav).order === "-1" ? nav.offsetHeight : 0
    const line = top + covered + 24
    let index = 0
    headings.forEach((heading, i) => {
      if (heading.getBoundingClientRect().top <= line) index = i
    })
    // At the very end, the last section wins even if its heading cannot reach the line
    if (root.scrollTop + root.clientHeight >= root.scrollHeight - 2) index = headings.length - 1
    links.forEach((link, i) => {
      if (i === index) link.setAttribute("aria-current", "location")
      else link.removeAttribute("aria-current")
    })
  }

  root.addEventListener("scroll", () => {
    if (!frame) frame = requestAnimationFrame(update)
  }, { passive: true })
  addEventListener("resize", update)

  // Keep the page URL as it is: scroll inside the area only
  for (const [i, link] of links.entries()) {
    link.addEventListener("click", (event) => {
      event.preventDefault()
      headings[i].scrollIntoView({ block: "start" })
      headings[i].setAttribute("tabindex", "-1")
      headings[i].focus({ preventScroll: true })
    })
  }
  update()
}
