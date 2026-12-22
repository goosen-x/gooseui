for (const hero of document.querySelectorAll(".goose-category-hero")) {
  const topics = [
    ["All tests", "Explore 34 tests on personality, emotions and everyday decisions.", "spiral", 4],
    ["Personality", "See how your temperament shapes your decisions.", "figures/trefoil", 2],
    ["Emotions", "Recognize signs of stress and learn how you recover.", "figures/wave", 3],
    ["Relationships", "See how you build trust and handle disagreements.", "figures/links", 5],
    ["Career", "Find what motivates you at work.", "figures/star", 4],
    ["Thinking", "Learn how you solve problems and remember ideas.", "figures/knot", 2],
    ["Habits", "Find your best hours for focused work.", "figures/infinity", 1],
    ["Finance", "Explore your saving and spending habits.", "figures/curl", 3],
  ]
  const copy = hero.querySelector("[aria-live]")
  let transition
  const buttons = hero.querySelectorAll("button")
  buttons.forEach((button, index) => {
    button.addEventListener("click", () => {
      if (button.getAttribute("aria-pressed") === "true") return
      const [title, description, shape, chart] = topics[index]
      const path = "https://skillquiz.ru/images/" + shape
      const update = () => {
        hero.querySelector("h2").textContent = title
        hero.querySelector("p").textContent = description
        hero.querySelector("source").srcset = path + "-still.webp"
        hero.querySelector("source + source").srcset = path + (index ? "-180" : "-216") + ".webp"
        hero.querySelector("img").src = path + (index ? "" : "-540") + ".webp"
        hero.style.backgroundColor = "color-mix(in oklab, var(--chart-" + chart + ") 35%, var(--background))"
        buttons.forEach(item => item.setAttribute("aria-pressed", String(item === button)))
      }
      if (matchMedia("(prefers-reduced-motion: reduce)").matches) return update()
      const render = () => {
        update()
        hero.querySelector("picture").animate([{ opacity: 0 }, { opacity: 1 }], 240)
      }
      transition?.skipTransition()
      if (copy.startViewTransition) transition = copy.startViewTransition(render)
      else {
        render()
        copy.animate([{ opacity: 0 }, { opacity: 1 }], 200)
      }
    })
  })
}
