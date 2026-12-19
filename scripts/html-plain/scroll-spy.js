// GooseUI Scroll Spy: marks the link of the section crossing the middle of the scroll area with
// aria-current, and scrolls inside the area on click without changing the page URL.
for (const root of document.querySelectorAll(".goose-scroll-spy")) {
  const links = [...root.querySelectorAll(".goose-scroll-spy__link")]
  const sections = links.map((link) => root.querySelector(link.getAttribute("href")))
  let frame = 0

  const update = () => {
    frame = 0
    const box = root.getBoundingClientRect()
    const line = box.top + box.height / 2
    let index = 0
    sections.forEach((section, i) => {
      if (section.getBoundingClientRect().top <= line) index = i
    })
    if (root.scrollTop + root.clientHeight >= root.scrollHeight - 2) index = sections.length - 1
    links.forEach((link, i) => {
      if (i === index) link.setAttribute("aria-current", "true")
      else link.removeAttribute("aria-current")
    })
  }

  root.addEventListener("scroll", () => {
    if (!frame) frame = requestAnimationFrame(update)
  }, { passive: true })

  links.forEach((link, i) => {
    link.addEventListener("click", (event) => {
      event.preventDefault()
      sections[i].scrollIntoView({ block: "start" })
    })
  })
  update()
}
