import { ArrowRight, ArrowUpRight } from "lucide-react"
import { HTML_SNIPPETS } from "@/components/docs/html-snippets.generated"
import { Link } from "@/i18n/navigation"
import { Button } from "@/registry/gooseui/ui/button"
import s from "./home.module.css"
import { Studio } from "./studio"

const photo = "/demo/carousel/boat.webp"
const src = "https://gooseui.pro" + photo

function example(ru: boolean, modules: boolean) {
  const slug = modules ? "compare-slider-css" : "compare-slider"
  const path = modules ? "compare-slider/compare-slider" : "compare-slider"
  return `// npx shadcn@latest add https://gooseui.pro/r/${slug}.json
import { CompareSlider } from "@/components/ui/${path}"

const src = "${src}"
const style = { width: "100%", height: "100%", objectFit: "cover" } as const

export default function Example() {
  return (
    <CompareSlider
      sliderLabel="${ru ? "Сравнить фотографии" : "Compare photos"}"
      before={<img src={src} alt="" style={{ ...style, filter: "grayscale(1)" }} />}
      after={<img src={src} alt="${ru ? "Лодка на горном озере" : "Boat on a mountain lake"}" style={style} />}
    />
  )
}`
}

function standalone(ru: boolean) {
  const snippet = HTML_SNIPPETS["compare-slider"]
  const label = ru ? "Сравнить фотографии" : "Compare photos"
  const alt = ru ? "Лодка на горном озере" : "Boat on a mountain lake"
  return `<!doctype html>
<html lang="${ru ? "ru" : "en"}">
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${label}</title>
<style>
${snippet.css}
.goose-compare-slider img { width: 100%; height: 100%; object-fit: cover }
.goose-compare-slider__layer--before img { filter: grayscale(1) }
</style>
<div class="goose-compare-slider" data-orientation="horizontal" style="--compare-slider-pos: 50%">
  <div class="goose-compare-slider__layer"><img src="${src}" alt="${alt}"></div>
  <div class="goose-compare-slider__layer goose-compare-slider__layer--before"><img src="${src}" alt=""></div>
  <div class="goose-compare-slider__divider" aria-hidden="true"></div>
  <div class="goose-compare-slider__handle" aria-hidden="true">↔</div>
  <input class="goose-compare-slider__input" type="range" min="0" max="100" step="any" value="50" data-step="5" aria-label="${label}">
</div>
<script>
${snippet.js}
</script>
</html>`
}

export function Hero({ ru }: { ru: boolean }) {
  return (
    <section className={s.hero}>
      <div className={s.intro}>
        <a
          className={s.directory}
          href="https://ui.shadcn.com/docs/directory?q=gooseui"
          target="_blank"
          rel="noreferrer"
        >
          <span aria-hidden="true" />
          {ru ? "В каталоге shadcn/ui" : "Listed on shadcn/ui"}
          <ArrowUpRight aria-hidden />
        </a>
        <h1>
          {ru ? "Готовые " : "Ready-to-use "}
          <span>{ru ? "UI-компоненты " : "UI components "}</span>
          <span>{ru ? "для React" : "for React"}</span>
        </h1>
        <p>
          {ru
            ? "Попробуйте компоненты и блоки в браузере. Скопируйте код для React с Tailwind или CSS Modules либо возьмите версию на HTML и CSS."
            : "Try components and page blocks in your browser. Copy the React code with Tailwind or CSS Modules, or use plain HTML and CSS."}
        </p>
        <div className={s.actions}>
          <Button asChild size="lg">
            <Link href="/docs/components">
              {ru ? "Выбрать компонент" : "Browse components"}
              <ArrowRight aria-hidden />
            </Link>
          </Button>
          <Button asChild size="lg" variant="outline">
            <Link href="/docs/installation">
              {ru ? "Установка" : "Installation"}
            </Link>
          </Button>
        </div>
      </div>
      <Studio
        ru={ru}
        photo={photo}
        samples={{
          tailwind: example(ru, false),
          modules: example(ru, true),
          html: standalone(ru),
        }}
      />
    </section>
  )
}
